"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rng } from "../textures";

const HEIGHT = 1350;
const RADIUS = 3000;
const CRATER = 150;

const SNOW = new THREE.Color("#f4f7fb");
const ROCK = new THREE.Color("#4c5f7d");
const FOREST = new THREE.Color("#3d5648");

/** Where the snow ends, as a fraction of the height. It wanders with direction, like real gullies. */
function snowLine(angle: number) {
  return 0.5 + 0.06 * Math.sin(angle * 7) + 0.04 * Math.sin(angle * 17 + 1) + 0.03 * Math.sin(angle * 31 + 2);
}

function buildCone() {
  // A concave slope: gentle at the foot, steep near the summit.
  const profile = [new THREE.Vector2(0, HEIGHT * 0.985)];
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    profile.push(new THREE.Vector2(CRATER + (RADIUS - CRATER) * t, HEIGHT * Math.pow(1 - t, 2.4)));
  }
  const geo = new THREE.LatheGeometry(profile, 160);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i) / HEIGHT;
    const line = snowLine(Math.atan2(pos.getZ(i), pos.getX(i)));
    const snow = THREE.MathUtils.smoothstep(h, line - 0.03, line + 0.03);
    c.copy(FOREST).lerp(ROCK, THREE.MathUtils.smoothstep(h, 0.02, 0.3)).lerp(SNOW, snow);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Mount Fuji, scaled down and moved closer so it fills the same part of the
 * view as it does from the lakes at its foot.
 */
export function Fuji({ position }: { position: [number, number, number] }) {
  const geo = useMemo(() => buildCone(), []);
  return (
    <mesh geometry={geo} position={position}>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
}

/** Low wooded hills that hide the mountain's foot. */
export function Foothills({ hills }: { hills: { position: [number, number, number]; r: number; h: number }[] }) {
  return (
    <group>
      {hills.map((hill, i) => (
        <mesh key={i} position={[hill.position[0], hill.h / 2 - 4, hill.position[2]]}>
          <coneGeometry args={[hill.r, hill.h, 28]} />
          <meshStandardMaterial color="#3e5a50" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

export function Lake({ position, radius }: { position: [number, number, number]; radius: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[position[0], 0.15, position[2]]} scale={[1.6, 1, 1]}>
      <circleGeometry args={[radius, 48]} />
      <meshStandardMaterial color="#3f6f95" roughness={0.15} metalness={0.25} />
    </mesh>
  );
}

const TREES = 26;
const PUFFS = 4;

/** Cherry trees in bloom, scattered around the outside of the fence. */
export function CherryTrees() {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const blossom = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const t = trunks.current;
    const b = blossom.current;
    if (!t || !b) return;
    const rand = rng(41);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let placed = 0;
    for (let tries = 0; placed < TREES && tries < TREES * 8; tries++) {
      const x = (rand() - 0.5) * 80;
      const z = (rand() - 0.5) * 90;
      const size = 0.8 + rand() * 0.5;
      const offsets = Array.from({ length: PUFFS }, () => [rand() - 0.5, rand(), rand() - 0.5, 0.75 + rand() * 0.45]);
      const pink = 0.72 + rand() * 0.14;
      // Keep the court, its fence and the camera's standing room clear.
      if (Math.abs(x) < 8.5 && Math.abs(z) < 13) continue;
      if (x > 2 && x < 16 && z > 8 && z < 34) continue;
      const trunkH = 2.6 * size;
      dummy.position.set(x, trunkH / 2, z);
      dummy.scale.set(size, trunkH, size);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      t.setMatrixAt(placed, dummy.matrix);
      offsets.forEach(([ox, oy, oz, s], k) => {
        dummy.position.set(x + ox * 2.6 * size, trunkH + 0.6 + oy * 1.8 * size, z + oz * 2.6 * size);
        dummy.scale.setScalar(1.9 * size * s);
        dummy.updateMatrix();
        b.setMatrixAt(placed * PUFFS + k, dummy.matrix);
        b.setColorAt(placed * PUFFS + k, color.setHSL(0.94, 0.75, pink + k * 0.02));
      });
      placed++;
    }
    t.count = placed;
    b.count = placed * PUFFS;
    t.instanceMatrix.needsUpdate = true;
    b.instanceMatrix.needsUpdate = true;
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
    t.computeBoundingSphere();
    b.computeBoundingSphere();
  }, []);

  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, TREES]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 1, 8]} />
        <meshStandardMaterial color="#4a3a30" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={blossom} args={[undefined, undefined, TREES * PUFFS]} castShadow>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
    </group>
  );
}
