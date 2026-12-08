"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, PerformanceMonitor, Sky } from "@react-three/drei";
import * as THREE from "three";
import { useBoot } from "@/lib/boot";
import { COURT } from "@/lib/court";
import { QUALITY, useQuality } from "@/lib/quality";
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

/** Sky, light and haze for the chosen location, plus the location itself. */
function World() {
  const scene = SCENES[useApp((s) => s.scene)];
  const quality = QUALITY[useQuality((s) => s.tier)];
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
      <Environment key={`env-${scene.id}-${quality.env}`} resolution={quality.env} frames={1} environmentIntensity={scene.env}>
        {dome()}
      </Environment>
      {scene.fill && <hemisphereLight args={[scene.fill.sky, scene.fill.ground, scene.fill.intensity]} />}
      <KeyLight
        key={`light-${scene.id}-${quality.shadow}`}
        direction={scene.sun}
        intensity={scene.light.intensity}
        color={scene.light.color}
        extent={scene.shadow}
        mapSize={quality.shadow}
      />
      <Court ground={scene.ground} theme={scene.court} />
      <Backdrop scene={scene.id} />
      {scene.bloom && quality.bloom && <Bloom {...scene.bloom} />}
    </>
  );
}

/** Tells the page the court is on screen once a few frames have been drawn (the first ones compile every shader). */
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
  const ready = useBoot((s) => s.ready);
  const [armed, setArmed] = useState<string | null>(null);
  useEffect(() => {
    if (!ready || tier === "low") return;
    const id = setTimeout(() => setArmed(tier), 3000);
    return () => clearTimeout(id);
  }, [ready, tier]);
  if (armed !== tier) return null;
  return <PerformanceMonitor key={tier} onDecline={() => useQuality.getState().lower()} />;
}

export default function Scene() {
  const dpr = QUALITY[useQuality((s) => s.tier)].dpr;
  // Antialiasing is fixed when the canvas is made, so it follows the starting level.
  const [gl] = useState(() => ({ antialias: QUALITY[useQuality.getState().initial].antialias, powerPreference: "high-performance" as const }));
  return (
    <Canvas
      shadows
      dpr={dpr}
      gl={gl}
      camera={{ position: OVERVIEW.position, fov: 38, near: 0.1, far: FAR }}
      onCreated={() => useBoot.setState({ canvas: true })}
    >
      <World />
      <Net />
      <Stage />
      <Dimensions />
      <CameraRig />
      <LabelProjector />
      <ReadySignal />
      <AutoQuality />
    </Canvas>
  );
}
