"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Sky } from "@react-three/drei";
import * as THREE from "three";
import { COURT } from "@/lib/court";
import { SCENES } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import { OVERVIEW } from "@/lib/zones";
import { Backdrop } from "./backdrops/Backdrop";
import { Ball } from "./Ball";
import { Bloom } from "./Bloom";
import { CameraRig } from "./CameraRig";
import { Court } from "./Court";
import { Dimensions } from "./Dimensions";
import { GradientSky } from "./GradientSky";
import { LabelProjector } from "./LabelProjector";
import { Net } from "./Net";
import { RallyStage } from "./RallyStage";
import { ScoreStage } from "./ScoreStage";
import { ServeAim } from "./ServeAim";
import { Zones } from "./Zones";

/** Landmarks can be kilometres away, so the camera and the sky dome reach far. */
const FAR = 60000;

/** A tint over both kitchens, for the chapter that is about them. */
function KitchenTint() {
  return [-1, 1].map((side) => (
    <mesh key={side} rotation-x={-Math.PI / 2} position={[0, 0.011, (side * COURT.nvz) / 2]}>
      <planeGeometry args={[COURT.width, COURT.nvz]} />
      <meshBasicMaterial color="#ffd84a" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
    </mesh>
  ));
}

/** What is on the court depends on the chapter. */
function Stage() {
  const chapter = useApp((s) => s.chapter);
  // The tour and the glossary show the empty court, with its parts clickable.
  if (chapter === "tour" || chapter === "glossary") {
    return (
      <>
        <Ball position={[1.3, COURT.ballR, 4.1]} />
        <Zones />
      </>
    );
  }
  if (chapter === "score") return <ScoreStage />;
  return (
    <>
      <RallyStage />
      {chapter === "serve" && <ServeAim />}
      {chapter === "kitchen" && <KitchenTint />}
    </>
  );
}

/** The key light: the sun, or the floodlights. Its shadow covers `extent` metres either side of the court. */
function KeyLight({ direction, intensity, color, extent }: { direction: [number, number, number]; intensity: number; color: string; extent: number }) {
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
      shadow-mapSize={[4096, 4096]}
      shadow-bias={-0.0002}
      shadow-normalBias={0.02}
    />
  );
}

/** Sky, light and haze for the chosen location, plus the location itself. */
function World() {
  const scene = SCENES[useApp((s) => s.scene)];
  const sky = scene.sky;
  const dome =
    sky.kind === "physical" ? (
      (distance?: number) => <Sky distance={distance} sunPosition={scene.sun} {...sky} />
    ) : (
      () => <GradientSky sky={sky} />
    );
  return (
    <>
      <fog attach="fog" args={[scene.fog.color, scene.fog.near, scene.fog.far]} />
      {dome(FAR)}
      {/* The same sky lights the scene. It is baked once, so it is rebuilt when the location changes. */}
      <Environment key={`env-${scene.id}`} resolution={256} frames={1} environmentIntensity={scene.env}>
        {dome()}
      </Environment>
      {scene.fill && <hemisphereLight args={[scene.fill.sky, scene.fill.ground, scene.fill.intensity]} />}
      <KeyLight key={`light-${scene.id}`} direction={scene.sun} intensity={scene.light.intensity} color={scene.light.color} extent={scene.shadow} />
      <Court ground={scene.ground} theme={scene.court} />
      <Backdrop scene={scene.id} />
      {scene.bloom && <Bloom {...scene.bloom} />}
    </>
  );
}

export default function Scene() {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: OVERVIEW.position, fov: 38, near: 0.1, far: FAR }}>
      <World />
      <Net />
      <Stage />
      <Dimensions />
      <CameraRig />
      <LabelProjector />
    </Canvas>
  );
}
