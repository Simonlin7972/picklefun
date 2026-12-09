"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { QUALITY, useQuality } from "@/lib/quality";
import { rng } from "../textures";
import type { Placement } from "./plants";

type V3 = [number, number, number];

/** The way the breeze blows, matching the sway of the trees and grass. */
const WIND_DIR = new THREE.Vector2(0.8, 0.6).normalize();

/** Whether this tier draws the small things that only make a place feel alive. */
const useAmbient = () => QUALITY[useQuality((s) => s.tier)].ambient;

// ---- petals ----

type Petal = {
  x: number;
  y: number;
  z: number;
  fall: number;
  spin: THREE.Vector3;
  phase: number;
  sway: number;
};

/**
 * Cherry petals coming loose from the crowns of `trees` and drifting down on the breeze,
 * tumbling as they go. Each petal that reaches the ground starts again from a crown.
 */
export function Petals({
  trees,
  count = 420,
  color = "#f6c8d6",
  crown = [3.4, 5.6],
}: {
  trees: Placement[];
  count?: number;
  color?: string;
  crown?: [number, number];
}) {
  const on = useAmbient();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const petals = useRef<Petal[]>([]);

  const geo = useMemo(() => {
    // A petal: a small rounded blade, a little cupped.
    const g = new THREE.CircleGeometry(0.028, 7);
    g.scale(1, 1.4, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getX(i) ** 2 * 12);
    g.computeVertexNormals();
    return g;
  }, []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.7,
        side: THREE.DoubleSide,
        emissive: color,
        emissiveIntensity: 0.15,
      }),
    [color],
  );
  useEffect(
    () => () => {
      geo.dispose();
      material.dispose();
    },
    [geo, material],
  );

  const spawn = (p: Petal, anywhere: boolean) => {
    const tree = trees[Math.floor(Math.random() * trees.length)];
    const s = tree.s ?? 1;
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 3 * s;
    p.x = tree.x + Math.cos(a) * r;
    p.z = tree.z + Math.sin(a) * r;
    p.y = (crown[0] + Math.random() * (crown[1] - crown[0])) * s * (anywhere ? Math.random() : 1);
    p.fall = 0.35 + Math.random() * 0.35;
    p.spin = new THREE.Vector3(Math.random() * 3 + 1, Math.random() * 2 + 0.5, Math.random() * 2);
    p.phase = Math.random() * 100;
    p.sway = 0.2 + Math.random() * 0.4;
  };

  useEffect(() => {
    petals.current = Array.from({ length: count }, () => {
      const p: Petal = {
        x: 0,
        y: 0,
        z: 0,
        fall: 0,
        spin: new THREE.Vector3(),
        phase: 0,
        sway: 0,
      };
      spawn(p, true);
      return p;
    });
    // `spawn` only reads the trees, which are fixed for a scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, trees]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }, delta) => {
    const m = mesh.current;
    if (!m) return;
    const dt = Math.min(delta, 0.1);
    const t = clock.elapsedTime;
    const gust = 0.35 + 0.25 * Math.sin(t * 0.7);
    petals.current.forEach((p, i) => {
      const flutter = Math.sin(t * 2.3 + p.phase) * p.sway;
      p.x += (WIND_DIR.x * gust + flutter * WIND_DIR.y) * dt;
      p.z += (WIND_DIR.y * gust - flutter * WIND_DIR.x) * dt;
      // Falling slower while flat to the air, faster when edge-on.
      p.y -= p.fall * (0.7 + 0.5 * Math.abs(Math.sin(t * p.spin.x + p.phase))) * dt;
      if (p.y < 0.01) spawn(p, false);
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(t * p.spin.x + p.phase, t * p.spin.y, t * p.spin.z);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  if (!on || !trees.length) return null;
  return <instancedMesh ref={mesh} args={[geo, undefined, count]} material={material} frustumCulled={false} />;
}

// ---- ripples ----

type Ripple = {
  x: number;
  z: number;
  born: number;
  life: number;
  size: number;
};

/**
 * Now and then a ring spreads and fades on still water, where a fish rose or an insect touched
 * down. `spot` picks somewhere on the water for each one.
 */
export function Ripples({ y, spot, count = 10 }: { y: number; spot: () => [number, number]; count?: number }) {
  const on = useAmbient();
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const state = useRef<Ripple[]>(
    Array.from({ length: count }, () => ({
      x: 0,
      z: 0,
      born: -99,
      life: 1,
      size: 1,
    })),
  );
  const next = useRef(0);
  const geo = useMemo(() => new THREE.RingGeometry(0.94, 1, 64).rotateX(-Math.PI / 2), []);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t >= next.current) {
      const r = state.current.find((s) => t - s.born > s.life);
      if (r) {
        [r.x, r.z] = spot();
        r.born = t;
        r.life = 3 + Math.random() * 2;
        r.size = 1.2 + Math.random() * 1.6;
      }
      next.current = t + 0.4 + Math.random() * 1.4;
    }
    state.current.forEach((r, i) => {
      const mesh = rings.current[i];
      if (!mesh) return;
      const u = (t - r.born) / r.life;
      mesh.visible = u >= 0 && u < 1;
      if (!mesh.visible) return;
      // Fast at first, slowing as it spreads.
      const grow = 1 - (1 - u) * (1 - u);
      mesh.position.set(r.x, y + 0.02, r.z);
      mesh.scale.setScalar(0.05 + grow * r.size);
      (mesh.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - u);
    });
  });

  if (!on) return null;
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            rings.current[i] = m;
          }}
          geometry={geo}
          visible={false}
        >
          <meshBasicMaterial color="#e8f2fa" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// ---- insects at lamps ----

/**
 * A few moths looping around each light at night: specks a couple of pixels across that catch
 * the light, wheeling in tight, uneven circles and darting in and out.
 */
export function LampBugs({ lights, each = 6, reach = 0.9, color = "#fff1c8" }: { lights: V3[]; each?: number; reach?: number; color?: string }) {
  const on = useAmbient();
  const points = useRef<THREE.Points>(null);
  const count = lights.length * each;
  const seeds = useMemo(() => {
    const rand = rng(lights.length * 13 + each);
    return Array.from({ length: count }, (_, i) => ({
      light: lights[Math.floor(i / each)],
      radius: reach * (0.35 + rand() * 0.65),
      speed: (2 + rand() * 3) * (rand() < 0.5 ? -1 : 1),
      tilt: rand() * Math.PI,
      phase: rand() * Math.PI * 2,
      wobble: 3 + rand() * 4,
    }));
  }, [lights, each, reach, count]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(({ clock }) => {
    const p = points.current;
    if (!p) return;
    const t = clock.elapsedTime;
    const pos = p.geometry.attributes.position;
    seeds.forEach((s, i) => {
      const a = t * s.speed + s.phase;
      // An orbit that breathes in and out and tips about, so no two moths circle alike.
      const r = s.radius * (0.75 + 0.35 * Math.sin(t * s.wobble + s.phase));
      const x = Math.cos(a) * r;
      const h = Math.sin(a) * r;
      pos.setXYZ(i, s.light[0] + x, s.light[1] + h * Math.cos(s.tilt) * 0.6 + 0.15 * Math.sin(t * 7 + s.phase), s.light[2] + h * Math.sin(s.tilt));
    });
    pos.needsUpdate = true;
  });

  if (!on || !count) return null;
  return (
    <points ref={points} geometry={geo} frustumCulled={false}>
      <pointsMaterial
        color={color}
        size={2.2}
        sizeAttenuation={false}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
