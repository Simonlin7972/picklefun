"use client";

import { startTransition, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Sky } from "@react-three/drei";
import * as THREE from "three";
import { COVER_MS, useBoot } from "@/lib/boot";
import { isCapture } from "@/lib/capture";
import { COURT } from "@/lib/court";
import { QUALITY, useQuality } from "@/lib/quality";
import { SCENES, type SceneId } from "@/lib/scenes";
import { displayColor } from "@/lib/tonemap";
import { useApp } from "@/lib/store";
import { OVERVIEW } from "@/lib/zones";
import { Backdrop } from "./backdrops/Backdrop";
import { Ball } from "./Ball";
import { CameraRig } from "./CameraRig";
import { installCapture } from "./CaptureControl";
import { Court } from "./Court";
import { Dimensions } from "./Dimensions";
import { Effects } from "./effects/Effects";
import { usePostExposure } from "./effects/usePostExposure";
import { GradientSky } from "./GradientSky";
import { Dust } from "./Dust";
import { HitShake } from "./HitShake";
import { LabelProjector } from "./LabelProjector";
import { CourtContactShadows, SkyLight, SoftSunShadows, SpareLamps } from "./Lighting";
import { Net } from "./Net";
import { RallyStage } from "./RallyStage";
import { ScoreStage } from "./ScoreStage";
import { ServeAim } from "./ServeAim";
import { Zones } from "./Zones";
import { DisplayMaterial } from "./effects/DisplayMaterial";

/** Landmarks can be kilometres away, so the camera and the sky dome reach far. */
export const FAR = 60000;

/** A tint over both kitchens, for the chapter that is about them. */
function KitchenTint() {
  return [-1, 1].map((side) => (
    <mesh key={side} rotation-x={-Math.PI / 2} position={[0, 0.011, (side * COURT.nvz) / 2]}>
      <planeGeometry args={[COURT.width, COURT.nvz]} />
      <DisplayMaterial color="#ffd84a" transparent opacity={0.28} depthWrite={false} />
    </mesh>
  ));
}

/**
 * What is on the court depends on the chapter. A chapter's things are built in the background
 * (useDeferredValue) after the tap has painted, so building the players for the first time does
 * not hold up the panel's answer to the tap; they appear a moment later.
 */
function Stage() {
  const chapter = useDeferredValue(useApp((s) => s.chapter));
  const callingScore = useDeferredValue(useApp((s) => s.chapter === "quiz" && s.quizMode === "call"));
  // The tour shows the empty court, with its parts clickable.
  if (chapter === "tour") {
    return (
      <>
        <Ball position={[1.3, COURT.ballR, 4.1]} />
        <Zones />
      </>
    );
  }
  if (chapter === "score" || callingScore) return <ScoreStage />;
  return (
    <>
      <RallyStage />
      {chapter === "serve" && <ServeAim />}
      {chapter === "kitchen" && <KitchenTint />}
    </>
  );
}

/** The key light: the sun, or the floodlights. Its shadow covers `extent` metres either side of the court. */
function KeyLight({ direction, intensity, color, extent, mapSize }: { direction: [number, number, number]; intensity: number; color: string; extent: number; mapSize: number }) {
  const light = useRef<THREE.DirectionalLight>(null);
  // Far enough away that the whole shadow area fits in front of it.
  const distance = extent * 2.7;
  const position = useMemo(
    () => new THREE.Vector3(...direction).normalize().multiplyScalar(distance).toArray(),
    [direction, distance],
  );

  useLayoutEffect(() => {
    const cam = light.current?.shadow.camera;
    if (!cam) return;
    cam.left = cam.bottom = -extent;
    cam.right = cam.top = extent;
    cam.near = 1;
    cam.far = distance * 2;
    cam.updateProjectionMatrix();
  }, [extent, distance]);

  return (
    <directionalLight
      ref={light}
      position={position}
      intensity={intensity}
      color={color}
      castShadow
      shadow-mapSize={[mapSize, mapSize]}
      shadow-bias={-0.0002}
      shadow-normalBias={0.02}
    />
  );
}

/**
 * Sky, light and haze for a location, plus the location itself. The game draws its locations with it too.
 * Without `contact`, no contact shadows on the court: seen from the game's low camera right behind the
 * players, their coarse, whole-body footprint shows as a blocky second shadow under each one.
 */
export function World({ id, contact = true }: { id: SceneId; contact?: boolean }) {
  const scene = SCENES[id];
  const quality = QUALITY[useQuality((s) => s.tier)];
  const exposure = usePostExposure();
  // Fog fades distant things into the sky, so it gets the same treatment as the painted sky.
  const fogColor = useMemo(() => displayColor(scene.fog.color, exposure), [scene.fog.color, exposure]);
  const sky = scene.sky;
  // The visible dome keeps its painted colours through the finishing passes; the copy baked
  // into the lighting stays as authored, so the light it gives is unchanged.
  const dome =
    sky.kind === "physical" ? (
      (distance?: number) => <Sky distance={distance} sunPosition={scene.sun} {...sky} />
    ) : (
      (_distance?: number, visible?: boolean) => <GradientSky sky={sky} exposure={visible ? exposure : null} />
    );
  return (
    <>
      <fog attach="fog" args={[fogColor, scene.fog.near, scene.fog.far]} />
      {dome(FAR, true)}
      <SkyLight scene={scene} hdri={quality.hdri} dome={dome()} resolution={quality.env} />
      {quality.softShadows > 0 && <SoftSunShadows samples={quality.softShadows} />}
      {contact && quality.contactShadows > 0 && <CourtContactShadows resolution={quality.contactShadows} />}
      {/* Always there, dark where a location has no fill, so every location has the same lights (see SpareLamps). */}
      <hemisphereLight args={scene.fill ? [scene.fill.sky, scene.fill.ground, scene.fill.intensity] : [0, 0, 0]} />
      {quality.lamps && <SpareLamps />}
      <KeyLight
        key={`light-${quality.shadow}`}
        direction={scene.sun}
        intensity={scene.light.intensity}
        color={scene.light.color}
        extent={scene.shadow}
        mapSize={quality.shadow}
      />
      <Court ground={scene.ground} theme={scene.court} />
      <Backdrop scene={scene.id} />
      {quality.post && <Effects post={scene.post} quality={quality} />}
    </>
  );
}

/**
 * Resolves once the GPU has worked through everything sent to it so far. Asking whether a
 * shader has finished compiling waits on the GPU, and so freezes the page; a fence is
 * checked without waiting.
 */
function gpuDone(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  if (!("fenceSync" in gl)) return Promise.resolve();
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) return Promise.resolve();
  gl.flush();
  return new Promise<void>((resolve) => {
    const check = () => {
      if (gl.isContextLost() || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) {
        gl.deleteSync(sync);
        resolve();
      } else setTimeout(check, 16);
    };
    check();
  });
}

/**
 * Sends every texture in the scene to the GPU, one per task so the page keeps responding,
 * rather than all at once in the first frame that shows them.
 */
async function uploadTextures(gl: THREE.WebGLRenderer, scene: THREE.Scene, live: () => boolean) {
  const textures = new Set<THREE.Texture>();
  scene.traverse((o) => {
    const material = (o as THREE.Mesh).material;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      for (const value of [...Object.values(m), ...Object.values(m.userData)]) if ((value as THREE.Texture)?.isTexture) textures.add(value as THREE.Texture);
    }
  });
  for (const t of textures) {
    if (!live()) return;
    if (!(t as THREE.CubeTexture).isCubeTexture && !(t as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture) gl.initTexture(t);
    await new Promise((r) => setTimeout(r, 0));
  }
}

/**
 * Gets a location ready to draw without freezing the page: compiles its shaders, all at once and
 * side by side where the browser can (compileAsync), waits for the GPU to finish them, and uploads
 * its textures. Compiled one by one as the first frame meets them instead, the page waited on each
 * in turn. With the finishing passes on, the scene is drawn into an offscreen buffer, which takes
 * different shaders from drawing to the screen, so they are compiled against one.
 */
async function prepare(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, offscreen: THREE.WebGLRenderTarget | null, live: () => boolean) {
  const target = gl.getRenderTarget();
  gl.setRenderTarget(offscreen);
  const compiled = gl.compileAsync(scene, camera);
  gl.setRenderTarget(target);
  await compiled;
  await gpuDone(gl.getContext());
  await uploadTextures(gl, scene, live);
}

/**
 * Prepares what is in the scene when it mounts (see prepare), holding frames until then: for the
 * game's locations, which mount behind their own stand-in.
 */
export function PrepareOnMount() {
  const get = useThree((s) => s.get);
  const post = QUALITY[useQuality((s) => s.tier)].post;
  useLayoutEffect(() => {
    const { gl, scene, camera, internal, invalidate } = get();
    let live = true;
    const offscreen = post ? new THREE.WebGLRenderTarget(1, 1) : null;
    const resume = () => {
      internal.active = true;
      invalidate();
    };
    internal.active = false;
    prepare(gl, scene, camera, offscreen, () => live)
      .catch(() => {})
      .then(() => {
        offscreen?.dispose();
        if (live) resume();
      });
    return () => {
      live = false;
      resume();
    };
  }, [get, post]);
  return null;
}

/**
 * Shows the chosen location, moving to a new one without freezing the page. The cover fades in
 * first; the next location is then built in the background while the current one keeps running
 * (its panorama downloads, its textures are painted), swapped in at once when it is complete,
 * and nothing is drawn until its shaders and textures are on the GPU.
 */
function Locations() {
  const wanted = useApp((s) => s.scene);
  const [shown, setShown] = useState(wanted);
  const post = QUALITY[useQuality((s) => s.tier)].post;
  const get = useThree((s) => s.get);
  const compiling = useRef(false);
  const [offscreen] = useState(() => new THREE.WebGLRenderTarget(1, 1));
  useEffect(() => () => offscreen.dispose(), [offscreen]);

  useEffect(() => {
    if (wanted === shown) {
      // Picked the location already on screen before the move began: nothing to wait for.
      if (!compiling.current) useBoot.setState({ switching: null });
      return;
    }
    useBoot.setState({ switching: wanted });
    const id = setTimeout(() => startTransition(() => setShown(wanted)), COVER_MS);
    return () => clearTimeout(id);
  }, [wanted, shown]);

  // The first location is prepared the same way before its first frame, behind the loading screen.
  useLayoutEffect(() => {
    const { gl, scene, camera, internal, invalidate } = get();
    let live = true;
    // Nothing is drawn meanwhile. (Pausing the frame loop is not enough: the swap has already
    // asked for a frame, and pausing would restart the clock.) The loop stops while nothing is
    // active, so it is woken again after.
    const resume = () => {
      internal.active = true;
      invalidate();
    };
    compiling.current = true;
    internal.active = false;
    prepare(gl, scene, camera, post ? offscreen : null, () => live)
      .catch(() => {})
      .then(() => {
        if (!live) return;
        compiling.current = false;
        resume();
        // Two frames, so the new location is on screen before the cover lifts.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (live && useApp.getState().scene === shown) useBoot.setState({ switching: null });
          }),
        );
      });
    return () => {
      live = false;
      compiling.current = false;
      resume();
    };
    // The first location and each move to another are prepared; a change of tier rebuilds as it always has.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, get]);

  return <World id={shown} />;
}

/** Tells the page the court is on screen once a few frames have been drawn (they start once the location is prepared). */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) useBoot.setState({ ready: true });
  });
  return null;
}

/**
 * Watches the frame rate and steps the quality down when it stays low. It waits a few
 * seconds after start-up and after each change, so the stall of rebuilding is not counted.
 */
function AutoQuality() {
  const tier = useQuality((s) => s.tier);
  const forced = useQuality((s) => s.forced);
  const ready = useBoot((s) => s.ready);
  const [armed, setArmed] = useState<string | null>(null);
  useEffect(() => {
    if (!ready || forced || tier === "low") return;
    const id = setTimeout(() => setArmed(tier), 3000);
    return () => clearTimeout(id);
  }, [ready, forced, tier]);
  if (armed !== tier) return null;
  return <PerformanceMonitor key={tier} onDecline={() => useQuality.getState().lower()} />;
}

export default function Scene() {
  const dpr = QUALITY[useQuality((s) => s.tier)].dpr;
  // Edges are smoothed in the finishing passes, so the canvas itself needs no multisampling.
  const [gl] = useState(() => ({ antialias: false, powerPreference: "high-performance" as const }));
  const [capture] = useState(isCapture);
  return (
    <Canvas
      shadows
      dpr={dpr}
      gl={gl}
      // While recording, frames are drawn only when the script asks for them.
      frameloop={capture ? "never" : "always"}
      camera={{ position: OVERVIEW.position, fov: 38, near: 0.1, far: FAR }}
      onCreated={(state) => {
        useBoot.setState({ canvas: true });
        if (capture) installCapture(state);
      }}
    >
      <Locations />
      <Net />
      <Dust />
      <HitShake />
      <Stage />
      <Dimensions />
      <CameraRig />
      <LabelProjector />
      <ReadySignal />
      {!capture && <AutoQuality />}
    </Canvas>
  );
}
