"use client";

import * as THREE from "three";

const TILE = "#f3efe4";
const PODIUM = "#b79f8a";
const PODIUM_H = 14;
const WATER_Y = -0.6;

/** How wide a slice of the sphere each shell takes, and how far it leans toward its open side. */
const SPREAD = 1.9;
const LEAN = 0.35;

/**
 * One roof shell. Like the real ones, it is a wedge cut from a sphere: the point
 * of the wedge is the tip of the sail, and the open side is the glass wall.
 */
function Sail({ r, x, z, facing }: { r: number; x: number; z: number; facing: 1 | -1 }) {
  return (
    <group position={[x, 0, z]} rotation-y={facing === 1 ? 0 : Math.PI}>
      <mesh rotation-x={LEAN} scale={[0.72, 1, 1]}>
        <sphereGeometry args={[r, 28, 20, 1.5 * Math.PI - SPREAD / 2, SPREAD, 0, Math.PI / 2 + LEAN]} />
        <meshStandardMaterial color={TILE} roughness={0.32} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** One hall: three shells stepping down toward the harbour and one facing the city. */
function Hall({ x, scale }: { x: number; scale: number }) {
  return (
    <group position-x={x} scale={scale}>
      <Sail r={58} x={0} z={18} facing={1} />
      <Sail r={46} x={0} z={48} facing={1} />
      <Sail r={33} x={0} z={72} facing={1} />
      <Sail r={42} x={0} z={-24} facing={-1} />
    </group>
  );
}

/** The Sydney Opera House at roughly full scale (about 185 m long, 67 m high) on its podium. */
export function OperaHouse({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, WATER_Y + (PODIUM_H - WATER_Y) / 2, 4]}>
        <boxGeometry args={[124, PODIUM_H - WATER_Y, 206]} />
        <meshStandardMaterial color={PODIUM} roughness={0.85} />
      </mesh>
      <group position-y={PODIUM_H}>
        <Hall x={-26} scale={1} />
        <Hall x={27} scale={0.84} />
        {/* The small restaurant shells at the city end */}
        <Sail r={18} x={-46} z={-74} facing={1} />
        <Sail r={14} x={-46} z={-88} facing={-1} />
      </group>
    </group>
  );
}

const STEEL = "#4d545c";
const ARCH_R = 305;
const ARCH_SWEEP = (110 * Math.PI) / 180;

/** The Harbour Bridge, simplified: one steel arch, the deck hung through it, and four stone pylons. */
export function HarbourBridge({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      {/* An arc of a circle 305 m in radius: about 500 m across and 130 m high. */}
      <mesh position-y={130 - ARCH_R} rotation-z={(Math.PI - ARCH_SWEEP) / 2}>
        {/* Heavier than the real steel, so the arch reads from over a kilometre away. */}
        <torusGeometry args={[ARCH_R, 8, 6, 48, ARCH_SWEEP]} />
        <meshStandardMaterial color={STEEL} roughness={0.7} metalness={0.4} />
      </mesh>
      <mesh position-y={50}>
        <boxGeometry args={[1150, 7, 30]} />
        <meshStandardMaterial color={STEEL} roughness={0.7} metalness={0.4} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 272, 44, sz * 20]}>
            <boxGeometry args={[22, 90, 16]} />
            <meshStandardMaterial color="#b3a894" roughness={0.9} />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Harbour water, the quay the court stands on, and the far shore that closes the horizon. */
export function Harbour() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={WATER_Y}>
        <circleGeometry args={[20000, 64]} />
        <meshStandardMaterial color="#1f5f86" roughness={0.16} metalness={0.25} />
      </mesh>
      <mesh position={[8, -1.02, 14]} receiveShadow>
        <boxGeometry args={[84, 2, 96]} />
        <meshStandardMaterial color="#9c9b95" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={1.5}>
        <ringGeometry args={[2600, 20000, 64]} />
        <meshStandardMaterial color="#55704f" roughness={1} />
      </mesh>
    </group>
  );
}
