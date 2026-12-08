"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rng, windowTextures } from "../textures";

type Avoid = { x: number; z: number; r: number };

/**
 * A generic skyline of box buildings scattered in a ring around the court.
 * `dusk` lights some of the windows.
 */
export function City({
  seed,
  count,
  inner,
  outer,
  maxHeight,
  dusk = false,
  avoid = [],
}: {
  seed: number;
  count: number;
  inner: number;
  outer: number;
  maxHeight: number;
  dusk?: boolean;
  /** Circles to keep clear, such as the landmark's footprint. */
  avoid?: Avoid[];
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const tex = useMemo(() => windowTextures(dusk), [dusk]);
  // A unit box standing on the ground, so scaling y sets the building height.
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rand = rng(seed);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let placed = 0;
    // Bounded attempts, in case the keep-clear circles reject many candidates.
    for (let tries = 0; placed < count && tries < count * 4; tries++) {
      const angle = rand() * Math.PI * 2;
      // Bias toward the inner edge so the nearby skyline is dense.
      const radius = inner + (outer - inner) * Math.pow(rand(), 1.4);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const width = 18 + rand() * 34;
      const depth = 18 + rand() * 34;
      // Nearby buildings stay low, so the skyline never walls in the court or hides the landmark.
      const nearness = Math.min(Math.max(radius / 1300, 0.22), 1);
      const height = (10 + Math.pow(rand(), 2.2) * maxHeight) * nearness;
      const turn = rand() * Math.PI;
      const tint = 0.72 + rand() * 0.28;
      if (avoid.some((a) => Math.hypot(x - a.x, z - a.z) < a.r)) continue;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, turn, 0);
      dummy.scale.set(width, height, depth);
      dummy.updateMatrix();
      m.setMatrixAt(placed, dummy.matrix);
      m.setColorAt(placed, color.setRGB(tint, tint, tint * (0.96 + rand() * 0.08)));
      placed++;
    }
    m.count = placed;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [seed, count, inner, outer, maxHeight, avoid]);

  return (
    <instancedMesh ref={mesh} args={[box, undefined, count]}>
      <meshStandardMaterial
        map={tex.map}
        emissiveMap={tex.lights}
        emissive={dusk ? "#ffffff" : "#000000"}
        emissiveIntensity={dusk ? 0.7 : 0}
        roughness={0.7}
        metalness={0.1}
      />
    </instancedMesh>
  );
}
