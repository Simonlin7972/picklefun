"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COURT, netHeight } from "@/lib/court";
import { onImpact } from "./impacts";
import { netTexture } from "./textures";

const SPAN = COURT.postX * 2;
const TAPE = 0.05;
const BOTTOM = 0.04;
const CELL = 0.045;

/** The cloth is a grid of points this many cells across and up. */
const COLS = 48;
const ROWS = 8;
const STEP = 1 / 120;
/** How hard each point is pulled back to the flat net (per second squared, per metre). */
const SPRING = 55;
/** How much of its speed a point keeps each step: the net's mesh soaks up a swing in about a second. */
const KEEP = 0.986;
/** How strongly each point is drawn toward its neighbours each step: the net's tension. */
const TENSION = 0.25;
/** How much of the ball's speed the net takes up where it is struck. */
const GIVE = 0.55;
/** Spread of the dent the ball makes, in metres. */
const DENT = 0.16;

/** A vertical strip across the net whose top and bottom edges follow a curve, `rows` cells high. */
function curvedStrip(bottom: (x: number) => number, top: (x: number) => number, rows = 1) {
  const geo = new THREE.PlaneGeometry(SPAN, 1, COLS, rows);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const u = pos.getY(i) + 0.5;
    pos.setY(i, bottom(x) + (top(x) - bottom(x)) * u);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * How free each point of the cloth is to move, from 0 (held) to 1. Points run in the
 * geometry's order: row 0 along the top, row ROWS along the bottom. The posts hold the ends,
 * the cable in the top tape keeps the top nearly still, and the centre strap ties the middle down.
 */
function freedom() {
  const free = new Float32Array((COLS + 1) * (ROWS + 1));
  for (let r = 0; r <= ROWS; r++) {
    for (let c = 0; c <= COLS; c++) {
      const edge = Math.min(c, COLS - c) / 3;
      let f = Math.min(edge, 1);
      if (r === 0) f *= 0.18;
      if (Math.abs(c - COLS / 2) <= 0.5 && r === ROWS) f *= 0.15;
      free[r * (COLS + 1) + c] = f;
    }
  }
  return free;
}

/**
 * The net, as cloth: when the ball strikes it, it dents where it was hit, swings, and settles.
 * Between strikes it is still and costs nothing.
 */
export function Net() {
  const meshGeo = useMemo(() => curvedStrip(() => BOTTOM, (x) => netHeight(x) - TAPE, ROWS), []);
  const tapeGeo = useMemo(() => curvedStrip((x) => netHeight(x) - TAPE, netHeight), []);
  const tex = useMemo(() => netTexture(SPAN / CELL, COURT.netSide / CELL), []);
  useEffect(
    () => () => {
      meshGeo.dispose();
      tapeGeo.dispose();
      tex.dispose();
    },
    [meshGeo, tapeGeo, tex],
  );
  const postH = netHeight(COURT.postX) + 0.03;

  const cloth = useRef<THREE.Mesh>(null);
  const tape = useRef<THREE.Mesh>(null);
  const strap = useRef<THREE.Mesh>(null);
  const sim = useRef({
    z: new Float32Array((COLS + 1) * (ROWS + 1)),
    before: new Float32Array((COLS + 1) * (ROWS + 1)),
    free: freedom(),
    awake: false,
    spare: 0,
  });

  // Where the ball meets the net, the points around it start moving the way the ball was going.
  useEffect(
    () =>
      onImpact(({ kind, pos, vel }) => {
        if (kind !== "net") return;
        const s = sim.current;
        const push = THREE.MathUtils.clamp(vel[2], -12, 12) * GIVE * STEP;
        for (let r = 0; r <= ROWS; r++) {
          for (let c = 0; c <= COLS; c++) {
            const x = -SPAN / 2 + (SPAN * c) / COLS;
            const y = netHeight(x) - TAPE - ((netHeight(x) - TAPE - BOTTOM) * r) / ROWS;
            const d2 = (x - pos[0]) ** 2 + (y - pos[1]) ** 2;
            const i = r * (COLS + 1) + c;
            s.before[i] -= push * Math.exp(-d2 / (2 * DENT * DENT)) * s.free[i];
          }
        }
        s.awake = true;
      }),
    [],
  );

  useFrame((_, dt) => {
    const s = sim.current;
    if (!s.awake) return;
    const { z, before, free } = s;
    const n = z.length;
    s.spare = Math.min(s.spare + dt, STEP * 8);
    let energy = 0;
    while (s.spare >= STEP) {
      s.spare -= STEP;
      for (let i = 0; i < n; i++) {
        const v = (z[i] - before[i]) * KEEP;
        before[i] = z[i];
        z[i] += v - SPRING * z[i] * STEP * STEP;
      }
      // Tension: each point is drawn toward the average of its neighbours.
      for (let r = 0; r <= ROWS; r++) {
        for (let c = 0; c <= COLS; c++) {
          const i = r * (COLS + 1) + c;
          const left = c > 0 ? z[i - 1] : 0;
          const right = c < COLS ? z[i + 1] : 0;
          const above = r > 0 ? z[i - COLS - 1] : z[i];
          const below = r < ROWS ? z[i + COLS + 1] : z[i];
          z[i] += ((left + right + above + below) / 4 - z[i]) * TENSION;
          z[i] *= free[i];
          before[i] = before[i] * free[i] + z[i] * (1 - free[i]);
        }
      }
    }
    for (let i = 0; i < n; i++) energy = Math.max(energy, Math.abs(z[i]) + Math.abs(z[i] - before[i]) * 40);

    const clothPos = cloth.current?.geometry.attributes.position;
    const tapePos = tape.current?.geometry.attributes.position;
    if (clothPos) {
      for (let i = 0; i < n; i++) clothPos.setZ(i, z[i]);
      clothPos.needsUpdate = true;
    }
    // The tape is the top of the cloth: both its edges follow the top row.
    if (tapePos) {
      for (let c = 0; c <= COLS; c++) {
        const top = z[c];
        tapePos.setZ(c, top);
        tapePos.setZ(c + COLS + 1, top);
      }
      tapePos.needsUpdate = true;
    }
    if (strap.current) strap.current.position.z = 0.004 + z[(ROWS / 2) * (COLS + 1) + COLS / 2];

    if (energy < 2e-4) {
      z.fill(0);
      before.fill(0);
      s.awake = false;
    }
  });

  return (
    <group>
      <mesh ref={cloth} geometry={meshGeo}>
        <meshStandardMaterial map={tex} transparent depthWrite={false} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <mesh ref={tape} geometry={tapeGeo} castShadow>
        <meshStandardMaterial color="#f4f4f0" side={THREE.DoubleSide} roughness={0.7} />
      </mesh>
      {/* Centre strap that pulls the net down to 34 in */}
      <mesh ref={strap} position={[0, COURT.netCenter / 2, 0.004]}>
        <planeGeometry args={[0.05, COURT.netCenter]} />
        <meshStandardMaterial color="#f4f4f0" side={THREE.DoubleSide} roughness={0.7} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * COURT.postX}>
          <mesh position-y={postH / 2} castShadow>
            <cylinderGeometry args={[0.04, 0.04, postH, 20]} />
            <meshStandardMaterial color="#1d2126" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position-y={0.01} castShadow>
            <cylinderGeometry args={[0.11, 0.12, 0.02, 24]} />
            <meshStandardMaterial color="#1d2126" roughness={0.4} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
