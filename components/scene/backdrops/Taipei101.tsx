"use client";

const GLASS = "#4f8f8c";
const SEAM = "#2c5553";
const SQRT2 = Math.SQRT2;

/** A square block that tapers from `bottom` to `top` half-width, centred on its own height. */
function Block({ y, height, bottom, top, color = GLASS }: { y: number; height: number; bottom: number; top: number; color?: string }) {
  return (
    // A 4-sided cylinder is a square prism; its "radius" is the half-diagonal.
    <mesh position-y={y + height / 2} rotation-y={Math.PI / 4}>
      <cylinderGeometry args={[top * SQRT2, bottom * SQRT2, height, 4]} />
      <meshStandardMaterial color={color} roughness={0.28} metalness={0.55} flatShading />
    </mesh>
  );
}

const BASE_TOP = 100;
const MODULE = 37.3;
const MODULES = 8;
const CROWN = BASE_TOP + MODULE * MODULES;

/** Taipei 101 at full scale (508 m): a tapered base, eight flared modules, a crown and a spire. */
export function Taipei101({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation-y={0.35}>
      <Block y={0} height={BASE_TOP} bottom={27} top={19} />
      {Array.from({ length: MODULES }, (_, i) => (
        <group key={i}>
          {/* Each module leans outward as it rises, like a segment of bamboo. */}
          <Block y={BASE_TOP + i * MODULE} height={MODULE - 1.6} bottom={16.5} top={20.5} />
          <Block y={BASE_TOP + (i + 1) * MODULE - 1.6} height={1.6} bottom={17.5} top={17.5} color={SEAM} />
        </group>
      ))}
      <Block y={CROWN} height={26} bottom={13} top={10.5} />
      <Block y={CROWN + 26} height={14} bottom={7} top={5} />
      <mesh position-y={CROWN + 40 + (508 - CROWN - 40) / 2}>
        <cylinderGeometry args={[0.5, 2.2, 508 - CROWN - 40, 8]} />
        <meshStandardMaterial color="#9fb6b3" roughness={0.4} metalness={0.6} />
      </mesh>
    </group>
  );
}
