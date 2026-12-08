"use client";

import { useMemo } from "react";
import { COURT } from "@/lib/court";
import { chainLinkTexture, grainTexture, wearTexture } from "./textures";

const { halfW, halfL, nvz, line, width, length, surroundHalfW, surroundHalfL } = COURT;

const COLORS = {
  surround: "#2f6a4c",
  court: "#2b62a6",
  kitchen: "#3d8f72",
  line: "#f1f1ec",
  fence: "#1c3a2c",
};

/** Grain repeats roughly every 0.6 m so it reads as sand in the acrylic paint. */
const GRAIN = 0.6;

function Slab({
  w,
  d,
  y,
  color,
  seed,
}: {
  w: number;
  d: number;
  y: number;
  color: string;
  seed: number;
}) {
  const bump = useMemo(() => grainTexture(w / GRAIN, d / GRAIN), [w, d]);
  const wear = useMemo(() => wearTexture(seed), [seed]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial
        color={color}
        map={wear}
        bumpMap={bump}
        bumpScale={0.6}
        roughness={0.88}
        metalness={0}
      />
    </mesh>
  );
}

type Rect = { x: number; z: number; w: number; d: number };

const LINES: Rect[] = [
  // Baselines
  { x: 0, z: halfL - line / 2, w: width, d: line },
  { x: 0, z: -(halfL - line / 2), w: width, d: line },
  // Sidelines
  { x: halfW - line / 2, z: 0, w: line, d: length },
  { x: -(halfW - line / 2), z: 0, w: line, d: length },
  // Non-volley (kitchen) lines
  { x: 0, z: nvz - line / 2, w: width, d: line },
  { x: 0, z: -(nvz - line / 2), w: width, d: line },
  // Centerlines
  { x: 0, z: (halfL + nvz) / 2, w: line, d: halfL - nvz },
  { x: 0, z: -(halfL + nvz) / 2, w: line, d: halfL - nvz },
];

function Lines() {
  return (
    <group position-y={0.006}>
      {LINES.map((r, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[r.x, 0, r.z]} receiveShadow>
          <planeGeometry args={[r.w, r.d]} />
          <meshStandardMaterial color={COLORS.line} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

const FENCE_H = 3;
const SCREEN_H = 1.8;

/**
 * One fence run. Every part is a single-sided plane facing the court, so a fence
 * between the camera and the court disappears instead of blocking the view.
 */
function FenceSide({ w, position, rotationY }: { w: number; position: [number, number, number]; rotationY: number }) {
  const link = useMemo(() => chainLinkTexture(w / 0.06, FENCE_H / 0.06), [w]);
  const wear = useMemo(() => wearTexture(31), []);
  const posts = useMemo(() => {
    const n = Math.round(w / 3);
    return Array.from({ length: n + 1 }, (_, i) => -w / 2 + (i * w) / n);
  }, [w]);
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, 0.1 + SCREEN_H / 2, -0.02]}>
        <planeGeometry args={[w, SCREEN_H]} />
        <meshStandardMaterial color={COLORS.fence} map={wear} roughness={0.95} />
      </mesh>
      <mesh position-y={FENCE_H / 2}>
        <planeGeometry args={[w, FENCE_H]} />
        <meshStandardMaterial map={link} transparent depthWrite={false} roughness={0.6} metalness={0.3} />
      </mesh>
      {posts.map((x) => (
        <mesh key={x} position={[x, FENCE_H / 2, 0.01]}>
          <planeGeometry args={[0.07, FENCE_H]} />
          <meshStandardMaterial color="#22302a" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, FENCE_H, 0.01]}>
        <planeGeometry args={[w, 0.06]} />
        <meshStandardMaterial color="#22302a" roughness={0.5} metalness={0.6} />
      </mesh>
    </group>
  );
}

function Fence() {
  const w = surroundHalfW * 2;
  const l = surroundHalfL * 2;
  return (
    <group>
      <FenceSide w={w} position={[0, 0, -surroundHalfL]} rotationY={0} />
      <FenceSide w={w} position={[0, 0, surroundHalfL]} rotationY={Math.PI} />
      <FenceSide w={l} position={[surroundHalfW, 0, 0]} rotationY={-Math.PI / 2} />
      <FenceSide w={l} position={[-surroundHalfW, 0, 0]} rotationY={Math.PI / 2} />
    </group>
  );
}

export function Court({ ground }: { ground: string | null }) {
  return (
    <group>
      {/* The land beyond the fence, out to the horizon. Scenes with their own ground pass null. */}
      {ground && (
        <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow>
          <circleGeometry args={[20000, 64]} />
          <meshStandardMaterial color={ground} roughness={1} />
        </mesh>
      )}
      <Slab w={surroundHalfW * 2} d={surroundHalfL * 2} y={0} color={COLORS.surround} seed={11} />
      <Slab w={width} d={length} y={0.002} color={COLORS.court} seed={23} />
      <Slab w={width} d={nvz * 2} y={0.004} color={COLORS.kitchen} seed={37} />
      <Lines />
      <Fence />
    </group>
  );
}
