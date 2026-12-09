"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { QUALITY, useQuality } from "@/lib/quality";
import { rng } from "../textures";
import { tickWind, withWind } from "../materials/wind";

/** Blades in one tuft. Each instance is a tuft, so the blade count the quality tier asks for is drawn in a sixth as many instances. */
const BLADES = 6;
const SEGMENTS = 4;

/**
 * One tuft of grass: a few tapering, curving blades leaning out from a common root. Every
 * normal points straight up, so the blades take the same light as the lawn under them and read
 * as its texture standing up rather than as separate green strips.
 */
function tuftGeometry(seed: number, colors: [string, string]) {
  const rand = rng(seed);
  const root = new THREE.Color(colors[0]);
  const tip = new THREE.Color(colors[1]);
  const c = new THREE.Color();
  const blades: THREE.BufferGeometry[] = [];
  for (let b = 0; b < BLADES; b++) {
    const height = 0.09 + rand() * 0.16;
    const width = 0.016 + rand() * 0.01;
    const turn = rand() * Math.PI * 2;
    const lean = 0.03 + rand() * 0.07;
    const offset = [(rand() - 0.5) * 0.1, (rand() - 0.5) * 0.1];
    const tone = 0.85 + rand() * 0.3;
    const positions: number[] = [];
    const colours: number[] = [];
    const normals: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      // Leaning more the higher it goes, so the blade curves over.
      const out = lean * t * t;
      const half = (width / 2) * (1 - t * 0.92);
      const cx = offset[0] + Math.cos(turn) * out;
      const cz = offset[1] + Math.sin(turn) * out;
      // The blade's width runs across its lean.
      const sx = -Math.sin(turn) * half;
      const sz = Math.cos(turn) * half;
      positions.push(cx - sx, t * height, cz - sz, cx + sx, t * height, cz + sz);
      c.copy(root).lerp(tip, t).multiplyScalar(tone);
      colours.push(c.r, c.g, c.b, c.r, c.g, c.b);
      normals.push(0, 1, 0, 0, 1, 0);
      if (i < SEGMENTS) {
        const k = i * 2;
        index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    geo.setIndex(index);
    blades.push(geo);
  }
  return mergeGeometries(blades, false);
}

/**
 * Grass blades over a lawn, swaying in the wind. How many depends on the quality tier; on low
 * there are none and the lawn's own texture stands alone. Tufts are thickest near the court
 * and thin out toward the edge of `area`, where they are too small to see one by one.
 */
export function Meadow({
  seed,
  area,
  keep,
  colors = ["#4f8a35", "#8fc45a"],
  y = 0,
}: {
  seed: number;
  /** Where to scatter, in metres; the court sits at its middle. */
  area: { x: [number, number]; z: [number, number] };
  /** Whether a tuft may grow here: off paths, out of the water and off the court. */
  keep: (x: number, z: number) => boolean;
  /** Colour at the root and at the tip. */
  colors?: [string, string];
  y?: number;
}) {
  const blades = QUALITY[useQuality((s) => s.tier)].grass;
  const count = Math.floor(blades / BLADES);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const [rootColor, tipColor] = colors;
  const geo = useMemo(() => tuftGeometry(seed, [rootColor, tipColor]), [seed, rootColor, tipColor]);
  useEffect(() => () => geo.dispose(), [geo]);

  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
    return withWind(m, { bend: 0.035, height: 0.22, flutter: 0.006, speed: 1.8 }, "-grass");
  }, []);
  useEffect(() => () => material.dispose(), [material]);

  const placements = useMemo(() => {
    const rand = rng(seed + 1);
    const out: { x: number; z: number; s: number; r: number }[] = [];
    const reach = Math.max(-area.x[0], area.x[1], -area.z[0], area.z[1]);
    for (let tries = 0; out.length < count && tries < count * 20; tries++) {
      const x = area.x[0] + rand() * (area.x[1] - area.x[0]);
      const z = area.z[0] + rand() * (area.z[1] - area.z[0]);
      // Fewer tufts further out, where the camera rarely comes close.
      const far = Math.hypot(x, z) / reach;
      if (rand() > 1.15 - far * 0.85) continue;
      if (!keep(x, z)) continue;
      out.push({ x, z, s: 0.75 + rand() * 0.6, r: rand() * Math.PI * 2 });
    }
    return out;
    // `keep` and `area` are fixed per scene; the placements follow the seed and count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, count]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    placements.forEach((p, i) => {
      dummy.position.set(p.x, y, p.z);
      dummy.rotation.set(0, p.r, 0);
      dummy.scale.set(p.s, p.s * (0.8 + ((i * 7919) % 100) / 250), p.s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.count = placements.length;
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [placements, y]);

  useFrame(({ clock }) => tickWind(clock.elapsedTime));

  if (!count) return null;
  return <instancedMesh key={count} ref={mesh} args={[geo, undefined, count]} material={material} receiveShadow frustumCulled={false} />;
}
