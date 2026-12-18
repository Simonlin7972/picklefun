"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { contactFor, type Stroke, type Wing } from "@/lib/athlete";
import { createMotion, stepMotion, type Motion } from "@/lib/motion";
import type { PlayerKey } from "@/lib/rally";
import type { V3 } from "@/lib/trajectory";
import { Athlete, type AthleteFrame } from "@/components/scene/Athlete";
import { LOOKS } from "@/components/scene/Player";
import { SkinnedRig } from "./SkinnedRig";

/*
 * A side-by-side test of the Blender body against the current one: both run the
 * same motion (lib/motion.ts), so only the body differs.
 */

type PoseId = "idle" | Stroke;
const HEIGHT: Record<Stroke, number> = { serve: 0.55, drive: 0.85, dink: 0.3, volley: 1.15, smash: 2.25 };
const LOOP = 2.4;
const HIT_AT = 1.3;
const FACING = -1 as const;

function keysFor(stand: V3, pose: PoseId, wing: Wing): PlayerKey[] | null {
  if (pose === "idle") return null;
  const contact = contactFor(FACING, stand, pose, wing, HEIGHT[pose]);
  return [
    { t: 0, stand },
    { t: HIT_AT, stand, contact, stroke: pose, wing },
  ];
}

/** Every body reads the same clock, so they swing together; `freeze` holds them at the moment of contact. */
function useLoop(stand: V3, pose: PoseId, wing: Wing, freeze: boolean) {
  const keys = keysFor(stand, pose, wing);
  return (): AthleteFrame => {
    const t = freeze ? HIT_AT : (performance.now() / 1000) % LOOP;
    return { pos: stand, keys, t, ball: keys ? (keys[1].contact ?? null) : null };
  };
}

function Block({ x, pose, wing, freeze }: { x: number; pose: PoseId; wing: Wing; freeze: boolean }) {
  const frame = useLoop([x, 0, 0], pose, wing, freeze);
  return <Athlete key={`${pose}-${wing}`} look={LOOKS.A} facing={FACING} frame={frame} />;
}

function Skinned({ x, pose, wing, freeze }: { x: number; pose: PoseId; wing: Wing; freeze: boolean }) {
  const frame = useLoop([x, 0, 0], pose, wing, freeze);
  const motion = useRef<Motion | null>(null);
  const source = (dt: number) => {
    const f = frame();
    motion.current ??= createMotion(0.37);
    return stepMotion(motion.current, { ...f, facing: FACING, dt });
  };
  return <SkinnedRig key={`${pose}-${wing}`} look={LOOKS.A} source={source} />;
}

function Ball({ pose, wing, x }: { pose: PoseId; wing: Wing; x: number }) {
  const keys = keysFor([x, 0, 0], pose, wing);
  const c = keys?.[1].contact;
  if (!c) return null;
  return (
    <mesh position={c}>
      <sphereGeometry args={[0.037, 16, 12]} />
      <meshStandardMaterial color="#e8ff3a" roughness={0.5} />
    </mesh>
  );
}

function Fps({ out }: { out: (fps: number) => void }) {
  const acc = useRef({ t: 0, n: 0 });
  useFrame((_, dt) => {
    acc.current.t += dt;
    acc.current.n++;
    if (acc.current.t >= 1) {
      out(Math.round(acc.current.n / acc.current.t));
      acc.current = { t: 0, n: 0 };
    }
  });
  return null;
}

const POSES: PoseId[] = ["idle", "serve", "drive", "dink", "volley", "smash"];

export default function AthleteLab() {
  const [pose, setPose] = useState<PoseId>("drive");
  const [wing, setWing] = useState<Wing>("fore");
  const [crowd, setCrowd] = useState(false);
  const [freeze, setFreeze] = useState(false);
  const [fps, setFps] = useState(0);
  const btn = (on: boolean) => `px-3 py-1.5 rounded-full text-sm ${on ? "bg-white text-black" : "bg-white/10 text-white"}`;
  return (
    <div className="fixed inset-0 bg-[#0b1222] text-white">
      <Canvas shadows camera={{ position: [0, 1.5, -4.6], fov: 38 }} dpr={[1, 2]}>
        <color attach="background" args={["#0b1222"]} />
        <hemisphereLight args={["#cfe3f4", "#2f3a4a", 0.6]} />
        <directionalLight position={[-3, 6, -4]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
        <Environment files="/assets/park/env.hdr" environmentIntensity={0.6} />
        <Block x={0.9} pose={pose} wing={wing} freeze={freeze} />
        <Ball x={0.9} pose={pose} wing={wing} />
        <Suspense fallback={null}>
          <Skinned x={-0.9} pose={pose} wing={wing} freeze={freeze} />
          {crowd && [-2.4, -3.6, 2.4].map((x) => <Skinned key={x} x={x} pose={pose} wing={wing} freeze={freeze} />)}
        </Suspense>
        <Ball x={-0.9} pose={pose} wing={wing} />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[6, 64]} />
          <meshStandardMaterial color="#2358c2" roughness={0.9} />
        </mesh>
        <ContactShadows position={[0, 0.002, 0]} opacity={0.4} scale={10} blur={2.4} far={2} />
        <OrbitControls target={[0, 1, 0]} enablePan={false} minDistance={1.2} maxDistance={10} maxPolarAngle={Math.PI / 2 - 0.05} />
        <Fps out={setFps} />
      </Canvas>
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2">
        {POSES.map((p) => (
          <button key={p} className={btn(pose === p)} onClick={() => setPose(p)}>
            {p}
          </button>
        ))}
        <span className="w-3" />
        {(["fore", "back"] as const).map((w) => (
          <button key={w} className={btn(wing === w)} onClick={() => setWing(w)}>
            {w}
          </button>
        ))}
        <span className="w-3" />
        <button className={btn(freeze)} onClick={() => setFreeze(!freeze)}>
          at contact
        </button>
        <button className={btn(crowd)} onClick={() => setCrowd(!crowd)}>
          4 players
        </button>
        <span className="ml-auto text-sm tabular-nums opacity-70">{fps} fps</span>
      </div>
      <div className="absolute bottom-3 left-3 text-xs opacity-60">Left: current BlockRig · Right: Blender body (athlete.glb) · same motion</div>
    </div>
  );
}
