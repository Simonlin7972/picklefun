"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Sky } from "@react-three/drei";
import * as THREE from "three";
import { COURT } from "@/lib/court";
import { SCENES } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import { OVERVIEW } from "@/lib/zones";
import { Backdrop } from "./backdrops/Backdrop";
import { Ball } from "./Ball";
import { CameraRig } from "./CameraRig";
import { Court } from "./Court";
import { Dimensions } from "./Dimensions";
import { LabelProjector } from "./LabelProjector";
import { Net } from "./Net";
import { RallyStage } from "./RallyStage";
import { ScoreStage } from "./ScoreStage";
import { ServeAim } from "./ServeAim";
import { Zones } from "./Zones";

/** Landmarks can be kilometres away, so the camera and the sky dome reach far. */
const FAR = 60000;

/** The sun light sits this far from the court, close enough for its shadow camera to cover it. */
const SUN_DISTANCE = 35;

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

/** Sky, sun and haze for the chosen location, plus the location itself. */
function World() {
  const scene = SCENES[useApp((s) => s.scene)];
  const sunLight = useMemo(
    () => new THREE.Vector3(...scene.sun).normalize().multiplyScalar(SUN_DISTANCE).toArray(),
    [scene],
  );
  const skySun = scene.skySun ?? scene.sun;
  return (
    <>
      <fog attach="fog" args={[scene.fog.color, scene.fog.near, scene.fog.far]} />
      <Sky distance={FAR} sunPosition={skySun} {...scene.sky} />
      {/* The same sky lights the scene. It is baked once, so it is rebuilt when the location changes. */}
      <Environment key={scene.id} resolution={256} frames={1} environmentIntensity={scene.env}>
        <Sky sunPosition={skySun} {...scene.sky} />
      </Environment>
      <directionalLight
        position={sunLight}
        intensity={scene.light.intensity}
        color={scene.light.color}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <Court ground={scene.ground} />
      <Backdrop scene={scene.id} />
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
