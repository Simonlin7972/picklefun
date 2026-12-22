"use client";

import { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { contactFor, type Stroke, type Wing } from "@/lib/athlete";
import { COURT } from "@/lib/court";
import type { PlayerKey } from "@/lib/rally";
import type { V3 } from "@/lib/trajectory";
import { Athlete, type AthleteFrame } from "@/components/scene/Athlete";
import { Net } from "@/components/scene/Net";
import { LOOKS } from "@/components/scene/Player";
import { courtPaintTexture } from "@/components/scene/textures";

/*
 * One small outdoor court, built only from standard materials so that both renderers
 * draw exactly the same thing. It holds what the screen-space passes are about:
 * a wet patch and a glass facade to reflect, a bright wall to bounce colour, and
 * players and posts for contact shading.
 */

const { halfW, halfL, nvz, line, width, length, surroundHalfW, surroundHalfL } = COURT;
const HEIGHT: Record<Stroke, number> = { serve: 0.55, drive: 0.85, dink: 0.3, volley: 1.15, smash: 2.25 };
const LOOP = 2.4;
const HIT_AT = 1.3;

type Spot = { look: keyof typeof LOOKS; stand: V3; facing: 1 | -1; stroke: Stroke; wing: Wing; offset: number };
const SPOTS: Spot[] = [
  { look: "A", stand: [1.4, 0, halfL - 1.2], facing: -1, stroke: "drive", wing: "fore", offset: 0 },
  { look: "B", stand: [-1.6, 0, nvz + 0.4], facing: -1, stroke: "volley", wing: "back", offset: 0.6 },
  { look: "C", stand: [-1.2, 0, -(halfL - 1.2)], facing: 1, stroke: "drive", wing: "back", offset: 1.2 },
  { look: "D", stand: [1.5, 0, -(nvz + 0.4)], facing: 1, stroke: "dink", wing: "fore", offset: 1.8 },
];

function Player({ spot }: { spot: Spot }) {
  const keys: PlayerKey[] = useMemo(
    () => [
      { t: 0, stand: spot.stand },
      {
        t: HIT_AT,
        stand: spot.stand,
        contact: contactFor(spot.facing, spot.stand, spot.stroke, spot.wing, HEIGHT[spot.stroke]),
        stroke: spot.stroke,
        wing: spot.wing,
      },
    ],
    [spot],
  );
  const frame = (): AthleteFrame => {
    const t = (performance.now() / 1000 + spot.offset) % LOOP;
    return { pos: spot.stand, keys, t, ball: keys[1].contact ?? null };
  };
  return <Athlete look={LOOKS[spot.look] ?? LOOKS.A} facing={spot.facing} frame={frame} />;
}

/** The white lines: sidelines, baselines, kitchen lines and the centre lines. */
function Lines() {
  const strips: [number, number, number, number][] = [
    [-halfW + line / 2, 0, line, length],
    [halfW - line / 2, 0, line, length],
    [0, -halfL + line / 2, width, line],
    [0, halfL - line / 2, width, line],
    [0, -nvz, width, line],
    [0, nvz, width, line],
    [0, (halfL + nvz) / 2, line, halfL - nvz],
    [0, -(halfL + nvz) / 2, line, halfL - nvz],
  ];
  return strips.map(([x, z, w, d], i) => (
    <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.006, z]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color="#f4f4ee" roughness={0.7} />
    </mesh>
  ));
}

function Ground() {
  const paint = useMemo(
    () =>
      courtPaintTexture(
        { w: surroundHalfW * 2, d: surroundHalfL * 2, courtW: width, courtD: length, kitchenD: nvz * 2 },
        { surround: "#2f6b4f", court: "#2a5fae", kitchen: "#3d7bd0" },
      ),
    [],
  );
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004} receiveShadow>
        <planeGeometry args={[surroundHalfW * 2, surroundHalfL * 2]} />
        <meshStandardMaterial map={paint} roughness={0.72} />
      </mesh>
      {/* Concrete beyond the surround. */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#8d8a84" roughness={0.9} />
      </mesh>
      {/* Puddles after rain, as dark mirrors (still water at a low angle reflects most of
          what is behind it): the plainest test of reflections. */}
      {[
        [-1.8, 3.9, 1.2],
        [3.9, -5.5, 1.1],
        [-4.6, -9.2, 1.3],
      ].map(([x, z, r], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.008, z]} receiveShadow>
          <circleGeometry args={[r, 48]} />
          <meshStandardMaterial color="#56606b" metalness={1} roughness={0.04} />
        </mesh>
      ))}
    </>
  );
}

/** Things beside the court: a glass block, a warm wall, posts and a bench. */
function Surroundings() {
  return (
    <>
      {/* Glass facade: dark and glossy, reflects the court and sky. */}
      <mesh position={[0, 4.5, -surroundHalfL - 12]} castShadow receiveShadow>
        <boxGeometry args={[26, 9, 1]} />
        <meshStandardMaterial color="#1b2633" metalness={0.9} roughness={0.08} />
      </mesh>
      {/* A sunlit orange wall: its colour should bleed onto the ground beside it. */}
      <mesh position={[surroundHalfW + 0.3, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 3.2, 18]} />
        <meshStandardMaterial color="#e2642c" roughness={0.85} />
      </mesh>
      <mesh position={[-surroundHalfW - 0.3, 1.2, 4]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 2.4, 10]} />
        <meshStandardMaterial color="#efece4" roughness={0.9} />
      </mesh>
      {/* Steel light poles. */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (surroundHalfW - 0.6), 4, sz * (halfL + 2)]} castShadow>
            <cylinderGeometry args={[0.08, 0.11, 8, 16]} />
            <meshStandardMaterial color="#b9c0c7" metalness={1} roughness={0.28} />
          </mesh>
        )),
      )}
      {/* Bench. */}
      <group position={[-surroundHalfW + 1.4, 0, -2]}>
        <mesh position-y={0.45} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.06, 2.4]} />
          <meshStandardMaterial color="#8a5a35" roughness={0.6} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, 0.22, s * 1]} castShadow>
            <boxGeometry args={[0.4, 0.44, 0.06]} />
            <meshStandardMaterial color="#2b2f36" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </>
  );
}

/** Sun and sky light. The HDR is decoded on the CPU, so both renderers can use it. */
function Light() {
  const loaded = useLoader(HDRLoader, "/assets/park/env.hdr");
  const hdr = useMemo(() => {
    const t = loaded.clone();
    t.mapping = THREE.EquirectangularReflectionMapping;
    return t;
  }, [loaded]);
  return (
    <>
      <primitive attach="background" object={hdr} />
      <primitive attach="environment" object={hdr} />
      <directionalLight
        position={[-14, 22, 10]}
        intensity={3.2}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-far={80}
      />
    </>
  );
}

export function LabCourt() {
  return (
    <>
      <Light />
      <Ground />
      <Lines />
      <Net />
      <Surroundings />
      {SPOTS.map((s) => (
        <Player key={s.look} spot={s} />
      ))}
    </>
  );
}

/** Where both views start, low behind the near baseline like a broadcast camera. */
export const START = { position: [1.2, 1.5, halfL + 5.5] as V3, target: [-1.5, 0.9, 0] as V3 };
