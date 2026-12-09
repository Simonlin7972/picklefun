"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { facadeTexture, rng } from "../textures";
import type { FacadeStyle } from "../props/furniture";
import { QUALITY, useQuality } from "@/lib/quality";
import { withInteriors } from "../materials/interiors";

/**
 * A generic skyline of box buildings scattered in a ring around the court, drawn in one call.
 * `keep` can reject spots, such as water or the landmark's footprint.
 */
export function City({
  seed,
  count,
  inner,
  outer,
  minHeight = 10,
  maxHeight,
  style,
  y = 0,
  keep,
}: {
  seed: number;
  count: number;
  inner: number;
  outer: number;
  minHeight?: number;
  maxHeight: number;
  style: FacadeStyle;
  /** Height of the ground the buildings stand on. */
  y?: number;
  keep?: (x: number, z: number) => boolean;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const tex = useMemo(
    () => facadeTexture({ wall: style.wall, glass: style.glass, lit: style.lit, litRatio: style.litRatio, cols: 12, rows: 28, seed }),
    [style, seed],
  );
  const interiors = QUALITY[useQuality((s) => s.tier)].interiors;
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: tex.map,
      emissiveMap: tex.lights,
      emissive: "#ffffff",
      emissiveIntensity: style.glow,
      roughness: style.roughness ?? 0.7,
      metalness: style.metalness ?? 0.1,
    });
    return interiors ? withInteriors(m, { cells: [12, 28], seed }) : m;
  }, [tex, style, interiors, seed]);
  useEffect(() => () => material.dispose(), [material]);
  // A unit box standing on the ground, so scaling y sets the building height.
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rand = rng(seed);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let placed = 0;
    // Bounded attempts, in case `keep` rejects many candidates.
    for (let tries = 0; placed < count && tries < count * 6; tries++) {
      const angle = rand() * Math.PI * 2;
      // Bias toward the inner edge so the nearby skyline is dense.
      const radius = inner + (outer - inner) * Math.pow(rand(), 1.4);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const width = 18 + rand() * 34;
      const depth = 18 + rand() * 34;
      // Nearby buildings stay lower, so the skyline never walls in the court or hides the landmark.
      const nearness = Math.min(Math.max(radius / 1300, 0.3), 1);
      const height = (minHeight + Math.pow(rand(), 2.2) * maxHeight) * nearness;
      const turn = rand() * Math.PI;
      const tint = 0.72 + rand() * 0.28;
      if (keep && !keep(x, z)) continue;
      dummy.position.set(x, y, z);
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
  }, [seed, count, inner, outer, minHeight, maxHeight, y, keep]);

  return (
    <instancedMesh ref={mesh} args={[box, undefined, count]} material={material} />
  );
}
