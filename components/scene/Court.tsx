"use client";

import { useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { COURT } from "@/lib/court";
import { LAYER, layerOffset } from "./layers";
import type { CourtTheme } from "@/lib/scenes";
import { chainLinkTexture, courtPaintTexture, grainTexture, plankTexture, wearTexture } from "./textures";
import { Surface } from "./materials/Surface";

const { halfW, halfL, nvz, line, width, length, surroundHalfW, surroundHalfL } = COURT;

/** Grain repeats roughly every 0.6 m so it reads as sand in the acrylic paint. */
const GRAIN = 0.6;

function Slab({
  w,
  d,
  y,
  layer,
  color,
  seed,
  roughness,
}: {
  w: number;
  d: number;
  y: number;
  layer: number;
  color: string;
  seed: number;
  roughness: number;
}) {
  const bump = useMemo(() => grainTexture(w / GRAIN, d / GRAIN), [w, d]);
  const wear = useMemo(() => wearTexture(seed), [seed]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <planeGeometry args={[w, d]} />
      {/* Acrylic court paint: a matt pigment under a thin satin coat that catches the sun and lamps. */}
      <meshPhysicalMaterial
        color={color}
        map={wear}
        bumpMap={bump}
        bumpScale={0.6}
        roughness={roughness}
        metalness={0}
        clearcoat={0.35}
        clearcoatRoughness={0.42}
        {...layerOffset(layer)}
      />
    </mesh>
  );
}

/** The playing surface as one rain-wet sheet that mirrors the lights and the landmark above it. */
function WetSurface({ theme }: { theme: CourtTheme }) {
  const paint = useMemo(
    () =>
      courtPaintTexture(
        { w: surroundHalfW * 2, d: surroundHalfL * 2, courtW: width, courtD: length, kitchenD: nvz * 2 },
        theme,
      ),
    [theme],
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.004} receiveShadow>
      <planeGeometry args={[surroundHalfW * 2, surroundHalfL * 2]} />
      <MeshReflectorMaterial
        map={paint}
        resolution={1024}
        blur={[320, 90]}
        mixBlur={0.85}
        mixStrength={1.6}
        mixContrast={1}
        mirror={0.55}
        depthScale={0}
        roughness={theme.roughness}
        metalness={0}
        {...layerOffset(LAYER.surround)}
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

function Lines({ color }: { color: string }) {
  return (
    <group position-y={0.006}>
      {LINES.map((r, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[r.x, 0, r.z]} receiveShadow>
          <planeGeometry args={[r.w, r.d]} />
          <meshStandardMaterial color={color} roughness={0.75} {...layerOffset(LAYER.lines)} />
        </mesh>
      ))}
    </group>
  );
}

const FENCE_H = 3;
const SCREEN_H = 1.8;

/**
 * One run of wire fence. Every part is a single-sided plane facing the court, so a fence
 * between the camera and the court disappears instead of blocking the view.
 */
function WireSide({
  w,
  position,
  rotationY,
  theme,
}: {
  w: number;
  position: [number, number, number];
  rotationY: number;
  theme: CourtTheme;
}) {
  // Steel mesh panels have a tighter, squarer weave and heavier framing than chain-link.
  const panel = theme.fence === "mesh";
  const cell = panel ? 0.05 : 0.06;
  const height = theme.fenceHeight ?? FENCE_H;
  const link = useMemo(() => chainLinkTexture(w / cell, height / cell, theme.fenceColor), [w, cell, height, theme.fenceColor]);
  const wear = useMemo(() => wearTexture(31), []);
  const posts = useMemo(() => {
    const n = Math.round(w / (panel ? 2.4 : 3));
    return Array.from({ length: n + 1 }, (_, i) => -w / 2 + (i * w) / n);
  }, [w, panel]);
  const frame = <meshStandardMaterial color={theme.fenceColor} roughness={0.5} metalness={0.6} />;
  const postW = panel ? 0.09 : 0.07;
  return (
    <group position={position} rotation-y={rotationY}>
      {theme.screen && (
        <mesh position={[0, 0.1 + SCREEN_H / 2, -0.02]}>
          <planeGeometry args={[w, SCREEN_H]} />
          <meshStandardMaterial color={theme.fenceColor} map={wear} roughness={0.95} />
        </mesh>
      )}
      <mesh position-y={height / 2}>
        <planeGeometry args={[w, height]} />
        <meshStandardMaterial map={link} transparent depthWrite={false} roughness={0.6} metalness={0.3} />
      </mesh>
      {posts.map((x) => (
        <mesh key={x} position={[x, height / 2, 0.01]}>
          <planeGeometry args={[postW, height]} />
          {frame}
        </mesh>
      ))}
      {(panel ? [height, height / 2, 0.05] : [height]).map((y) => (
        <mesh key={y} position={[0, y, 0.01]}>
          <planeGeometry args={[w, panel ? 0.08 : 0.06]} />
          {frame}
        </mesh>
      ))}
    </group>
  );
}

const RAIL_H = 1.05;

/** One run of low timber post-and-rail fence, with a gap of `gap` metres in the middle for a gate. */
function WoodSide({
  w,
  position,
  rotationY,
  color,
  gap = 0,
}: {
  w: number;
  position: [number, number, number];
  rotationY: number;
  color: string;
  gap?: number;
}) {
  const wood = useMemo(() => plankTexture(color, 4, 0.4, 21), [color]);
  const posts = useMemo(() => {
    const n = Math.round(w / 1.9);
    return Array.from({ length: n + 1 }, (_, i) => -w / 2 + (i * w) / n).filter((x) => Math.abs(x) >= gap / 2);
  }, [w, gap]);
  const runs = gap > 0 ? [-1, 1].map((s) => ({ x: (s * (w / 2 + gap / 2)) / 2, len: w / 2 - gap / 2 })) : [{ x: 0, len: w }];
  return (
    <group position={position} rotation-y={rotationY}>
      {posts.map((x) => (
        <mesh key={x} position={[x, RAIL_H / 2 + 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.13, RAIL_H + 0.1, 0.13]} />
          <Surface surface="wood" metres={[0.13, RAIL_H + 0.1]} color={color} map={wood} roughness={0.95} />
        </mesh>
      ))}
      {runs.flatMap((run) =>
        [RAIL_H - 0.08, RAIL_H * 0.5].map((y) => (
          <mesh key={`${run.x}-${y}`} position={[run.x, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[run.len, 0.1, 0.06]} />
            <Surface surface="wood" metres={[run.len, 0.1]} turned color={color} map={wood} roughness={0.95} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Fence({ theme }: { theme: CourtTheme }) {
  const w = surroundHalfW * 2;
  const l = surroundHalfL * 2;
  if (theme.fence === "none") return null;
  const sides: { w: number; position: [number, number, number]; rotationY: number }[] = [
    { w, position: [0, 0, -surroundHalfL], rotationY: 0 },
    { w, position: [0, 0, surroundHalfL], rotationY: Math.PI },
    { w: l, position: [surroundHalfW, 0, 0], rotationY: -Math.PI / 2 },
    { w: l, position: [-surroundHalfW, 0, 0], rotationY: Math.PI / 2 },
  ];
  if (theme.fence === "wood") {
    return (
      <group>
        {sides.map((side, i) => (
          // The gate is in the long side nearest the usual camera position.
          <WoodSide key={i} {...side} color={theme.fenceColor} gap={i === 2 ? 1.6 : 0} />
        ))}
      </group>
    );
  }
  return (
    <group>
      {sides.map((side, i) => (
        <WireSide key={i} {...side} theme={theme} />
      ))}
    </group>
  );
}

export function Court({ ground, theme }: { ground: string | null; theme: CourtTheme }) {
  return (
    <group>
      {/* The land beyond the fence, out to the horizon. Scenes with their own ground pass null. */}
      {ground && (
        <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow>
          <circleGeometry args={[20000, 64]} />
          <meshStandardMaterial color={ground} roughness={1} />
        </mesh>
      )}
      {theme.wet ? (
        <WetSurface theme={theme} />
      ) : (
        <>
          <Slab w={surroundHalfW * 2} d={surroundHalfL * 2} y={0} layer={LAYER.surround} color={theme.surround} seed={11} roughness={theme.roughness} />
          <Slab w={width} d={length} y={0.002} layer={LAYER.court} color={theme.court} seed={23} roughness={theme.roughness} />
          <Slab w={width} d={nvz * 2} y={0.004} layer={LAYER.kitchen} color={theme.kitchen} seed={37} roughness={theme.roughness} />
        </>
      )}
      <Lines color={theme.line} />
      <Fence theme={theme} />
    </group>
  );
}
