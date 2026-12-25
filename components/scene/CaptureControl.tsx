import type { RootState } from "@react-three/fiber";
import * as THREE from "three";
import { useBoot } from "@/lib/boot";
import { useApp } from "@/lib/store";
import type { ZoneId } from "@/lib/zones";
import { isChapter, openDemo } from "../useAppState";

/**
 * Hands the clock to the recording script, as soon as the canvas exists. The canvas
 * draws nothing on its own in recording mode; the script calls window.__capture.advance
 * for each frame it wants. It is installed from onCreated rather than from inside the
 * scene, because the scene waits on its textures and shaders, and those need frames.
 */
export function installCapture(state: RootState) {
  // The camera frames the whole court when no panel sits beside it.
  useApp.setState({ panelOpen: false });
  window.__capture = {
    ready: () => {
      const boot = useBoot.getState();
      return boot.ready && boot.switching === null;
    },
    advance: (seconds) => state.advance(seconds),
    restart: () => {
      const app = useApp.getState();
      // The scoring game has its own rallies; a chapter with nothing to play has none.
      if (app.chapter === "score") app.startRally();
      else app.restart();
    },
    duration: () => {
      const { chapter, matchRally, rally } = useApp.getState();
      return (chapter === "score" ? matchRally : rally)?.duration ?? 0;
    },
    open: ({ chapter, demo, scene, serveSide, skip = 0 }) => {
      const app = useApp.getState();
      if (scene && scene !== app.scene) app.setScene(scene as typeof app.scene);
      if (!isChapter(chapter)) throw new Error(`No chapter ${chapter}`);
      if (chapter !== app.chapter) app.setChapter(chapter);
      if (chapter === "serve") app.setServeSide(serveSide ?? "right");
      if (demo) openDemo(chapter, demo);
      if (chapter === "score") {
        // Settle the rallies before the one wanted, then wait with everyone in place.
        for (let i = 0; i < skip; i++) {
          app.startRally();
          app.finishRally();
        }
        useApp.setState({ playing: false });
      }
    },
    highlight: (zone) => useApp.getState().hover(zone as ZoneId | null),
    view: (position, target, fov) => {
      const { camera, controls } = state.get();
      camera.position.set(...position);
      if (fov && camera instanceof THREE.PerspectiveCamera) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      const orbit = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
      if (orbit) {
        orbit.target.set(...target);
        orbit.update();
      } else camera.lookAt(...target);
    },
    status: () => {
      const { canvas, ready, switching } = useBoot.getState();
      return { canvas, ready, switching, time: state.clock.elapsedTime, chapter: useApp.getState().chapter };
    },
  };
}
