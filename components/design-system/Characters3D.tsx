"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { contactFor, type Stroke, type Wing } from "@/lib/athlete";
import type { PlayerKey } from "@/lib/rally";
import type { V3 } from "@/lib/trajectory";
import { Athlete, type AthleteFrame } from "@/components/scene/Athlete";
import { LOOKS } from "@/components/scene/Player";

/** What the viewer shows: standing about, or one stroke on a loop. */
export type PoseId = "idle" | Stroke;

/** How high each stroke meets the ball, in metres. */
const HEIGHT: Record<Stroke, number> = { serve: 0.55, drive: 0.85, dink: 0.3, volley: 1.15, smash: 2.25 };
/** One swing every this many seconds. */
const LOOP = 2.4;
const HIT_AT = 1.3;

/** The near team faces -z, so the camera stands on that side to see their faces. */
const FACING = -1 as const;

function keysFor(stand: V3, pose: PoseId, wing: Wing): PlayerKey[] | null {
  if (pose === "idle") return null;
  const contact = contactFor(FACING, stand, pose, wing, HEIGHT[pose]);
  return [
    { t: 0, stand },
    { t: HIT_AT, stand, contact, stroke: pose, wing },
  ];
}

function Figure({ id, x, pose, wing }: { id: keyof typeof LOOKS; x: number; pose: PoseId; wing: Wing }) {
  const stand: V3 = [x, 0, 0];
  const keys = keysFor(stand, pose, wing);
  const clock = useRef(0);
  const frame = (dt: number): AthleteFrame => {
    clock.current = (clock.current + dt) % LOOP;
    return { pos: stand, keys, t: clock.current, ball: keys ? (keys[1].contact ?? null) : null };
  };
  // A new key forces a fresh motion, so a changed pose starts its loop from the top.
  return <Athlete key={`${pose}-${wing}`} look={LOOKS[id]} facing={FACING} frame={frame} />;
}

/** The four players of the lessons, lit simply and turnable with a drag. */
export default function Characters3D({ pose, wing }: { pose: PoseId; wing: Wing }) {
  const ids = ["A", "B", "C", "D"] as const;
  return (
    <Canvas shadows camera={{ position: [0, 1.5, -5.2], fov: 38 }} dpr={[1, 2]}>
      <color attach="background" args={["#0b1222"]} />
      <hemisphereLight args={["#cfe3f4", "#2f3a4a", 1.1]} />
      <directionalLight position={[-3, 6, -4]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} />
      {ids.map((id, i) => (
        <Figure key={id} id={id} x={(1.5 - i) * 1.25} pose={pose} wing={wing} />
      ))}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[4.2, 48]} />
        <meshStandardMaterial color="#2358c2" roughness={0.9} />
      </mesh>
      <OrbitControls target={[0, 0.95, 0]} enablePan={false} minDistance={2.5} maxDistance={9} maxPolarAngle={Math.PI / 2 - 0.05} />
    </Canvas>
  );
}
