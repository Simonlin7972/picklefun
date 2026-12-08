"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { SCENES } from "@/lib/scenes";
import { useApp, type ChapterId } from "@/lib/store";
import { OVERVIEW, ZONE_BY_ID, type CameraView } from "@/lib/zones";

const OVERVIEW_PORTRAIT: CameraView = { position: [2.5, 11, 17], target: [0, 0, 0] };

/** Fixed starting views for the chapters that play a rally. */
const RALLY_VIEW: Record<Exclude<ChapterId, "tour">, CameraView> = {
  // From behind the server, looking down the court at the landing area.
  serve: { position: [3.4, 4.8, 13.6], target: [0, 0.4, -1.5] },
  // High and off to one side: both players stay clear of the panel and the bounces read as arcs.
  bounce: { position: [7.5, 6.5, 13.5], target: [0, 0.3, 0.5] },
};

/**
 * Fits the picture to the screen and moves it out from under the HUD panel:
 * right on wide screens (panel on the left), up on narrow ones (panel at the bottom).
 * Portrait screens get a wider lens, because the court has to fit a narrow frame.
 */
function applyLens(camera: THREE.PerspectiveCamera, w: number, h: number) {
  camera.fov = w < h ? 55 : 38;
  if (w >= 768) camera.setViewOffset(w, h, -170, 0, w, h);
  else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
  camera.updateProjectionMatrix();
}

/** Orbit camera that glides to a preset view whenever the selected zone changes. */
export function CameraRig() {
  const selected = useApp((s) => s.selected);
  const chapter = useApp((s) => s.chapter);
  const scene = useApp((s) => s.scene);
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const flight = useRef({
    active: false,
    position: new THREE.Vector3(),
    target: new THREE.Vector3(),
  });

  useEffect(() => {
    const portrait = aspect < 1;
    // A location with a landmark opens on a low shot that frames it behind the court.
    const scenic = SCENES[scene];
    const overview = portrait ? (scenic.viewPortrait ?? OVERVIEW_PORTRAIT) : (scenic.view ?? OVERVIEW);
    const view =
      chapter !== "tour" ? (portrait ? OVERVIEW_PORTRAIT : RALLY_VIEW[chapter]) : selected ? ZONE_BY_ID[selected].view : overview;
    const f = flight.current;
    // Portrait screens see less width, so zone close-ups pull back to stay in frame.
    const pullBack = selected && portrait ? 1 + (1 - aspect) * 1.2 : 1;
    f.target.set(...view.target);
    f.position.set(...view.position).sub(f.target).multiplyScalar(pullBack).add(f.target);
    f.active = true;
  }, [selected, chapter, scene, aspect]);

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    applyLens(camera, size.width, size.height);
    return () => camera.clearViewOffset();
  }, [camera, size]);

  useFrame((_, dt) => {
    const f = flight.current;
    const ctl = controls.current;
    if (!f.active || !ctl) return;
    const t = 1 - Math.exp(-dt * 3.5);
    camera.position.lerp(f.position, t);
    ctl.target.lerp(f.target, t);
    ctl.update();
    if (camera.position.distanceTo(f.position) < 0.01) f.active = false;
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      minDistance={2.5}
      maxDistance={34}
      maxPolarAngle={Math.PI / 2 - 0.05}
      // Hand control back the moment the user grabs the camera.
      onStart={() => {
        flight.current.active = false;
      }}
    />
  );
}
