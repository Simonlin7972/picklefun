"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const HEIGHT = 333;
const ORANGE = "#e8501e";
const WHITE = "#f1eee8";

/** Half-width of the tower's square frame at height h: wide feet sweeping in to a slim top. */
const halfWidth = (h: number) => 1.6 + 38.4 * Math.exp(-h / 72);

/** Levels where the lattice gets a horizontal ring, from the ground to the top deck. */
const LEVELS = [0, 16, 33, 50, 68, 86, 104, 122, 150, 170, 190, 210, 230, 250];

type Beam = { a: THREE.Vector3; b: THREE.Vector3; thick: number; color: string };

function corners(h: number): THREE.Vector3[] {
  const w = halfWidth(h);
  return [
    new THREE.Vector3(w, h, w),
    new THREE.Vector3(-w, h, w),
    new THREE.Vector3(-w, h, -w),
    new THREE.Vector3(w, h, -w),
  ];
}

function buildBeams(): Beam[] {
  const beams: Beam[] = [];
  for (let i = 0; i < LEVELS.length - 1; i++) {
    const lo = corners(LEVELS[i]);
    const hi = corners(LEVELS[i + 1]);
    // The real tower is painted in alternating bands of international orange and white.
    const color = Math.floor(LEVELS[i] / 48) % 2 === 0 ? ORANGE : WHITE;
    // Thicker than the real steel, so the lattice still reads from over a kilometre away.
    const thick = 4.2 - (LEVELS[i] / 250) * 2.4;
    for (let c = 0; c < 4; c++) {
      const n = (c + 1) % 4;
      beams.push({ a: lo[c], b: hi[c], thick, color }); // corner leg
      beams.push({ a: hi[c], b: hi[n], thick: thick * 0.7, color }); // ring
      beams.push({ a: lo[c], b: hi[n], thick: thick * 0.45, color }); // cross-bracing
      beams.push({ a: lo[n], b: hi[c], thick: thick * 0.45, color });
    }
  }
  return beams;
}

/** Tokyo Tower at full scale (333 m), as an orange-and-white lattice with its two decks. */
export function TokyoTower({ position, glow = 0 }: { position: [number, number, number]; glow?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const beams = useMemo(() => buildBeams(), []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    beams.forEach((beam, i) => {
      dummy.position.copy(beam.a).add(beam.b).multiplyScalar(0.5);
      dummy.lookAt(beam.b);
      dummy.scale.set(beam.thick, beam.thick, beam.a.distanceTo(beam.b));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, color.set(beam.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [beams]);

  const lit = { emissive: "#ff5a1e", emissiveIntensity: glow };
  return (
    <group position={position} rotation-y={0.5}>
      <instancedMesh ref={mesh} args={[undefined, undefined, beams.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.6} {...lit} />
      </instancedMesh>
      {/* Main deck */}
      <mesh position-y={136}>
        <boxGeometry args={[34, 16, 34]} />
        <meshStandardMaterial color={WHITE} roughness={0.5} {...lit} emissiveIntensity={glow * 0.6} />
      </mesh>
      {/* Top deck */}
      <mesh position-y={250}>
        <cylinderGeometry args={[8, 7, 9, 12]} />
        <meshStandardMaterial color={WHITE} roughness={0.5} {...lit} emissiveIntensity={glow * 0.6} />
      </mesh>
      {/* Antenna mast */}
      <mesh position-y={(250 + HEIGHT) / 2}>
        <cylinderGeometry args={[1.2, 3.4, HEIGHT - 250, 8]} />
        <meshStandardMaterial color={ORANGE} roughness={0.6} {...lit} />
      </mesh>
    </group>
  );
}
