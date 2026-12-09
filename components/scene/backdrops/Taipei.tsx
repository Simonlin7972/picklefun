"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COURT } from "@/lib/court";
import { Bench, Building, FloodLight, Glow, Lantern, LightPool, type FacadeStyle } from "../props/furniture";
import { Plants, type Placement } from "../props/plants";
import { OnBench, Person, toward } from "../props/people";
import { facadeTexture, mottledTexture, pavingTexture, rng } from "../textures";
import { City } from "./City";
import { Surface } from "../materials/Surface";
import { withInteriors } from "../materials/interiors";
import { QUALITY, useQuality } from "@/lib/quality";

const { surroundHalfW, surroundHalfL } = COURT;

// The court is on the roof of a twelve-storey block in Xinyi. Street level is far below.
const GROUND = -52;
const ROOF = { west: -16.5, east: 16.5, north: -23, south: 20.5 };

// Taipei 101 stands a few blocks away, straight ahead and a little to the left.
const TOWER: [number, number, number] = [-47, GROUND, -514];
const TOWER_TURN = 0.095;

type Tier = { w0: number; w1: number; y0: number; y1: number; v0?: number; v1?: number };

/**
 * Stacked blocks with a square plan and cut-off corners, each tapering from width `w0` at `y0`
 * to `w1` at `y1`. Every wall maps the texture once across its width and from `v0` to `v1` up it.
 */
function tierGeometry(tiers: Tier[], chamfer = 0.16) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const ring = (w: number, y: number) => {
    const a = w / 2;
    const b = a * (1 - chamfer * 2);
    return [
      [a, -b],
      [a, b],
      [b, a],
      [-b, a],
      [-a, b],
      [-a, -b],
      [-b, -a],
      [b, -a],
    ].map(([x, z]) => new THREE.Vector3(x, y, z));
  };
  const push = (p: THREE.Vector3, u: number, v: number) => {
    positions.push(p.x, p.y, p.z);
    uvs.push(u, v);
  };
  for (const t of tiers) {
    const lo = ring(t.w0, t.y0);
    const hi = ring(t.w1, t.y1);
    const v0 = t.v0 ?? 0;
    const v1 = t.v1 ?? 1;
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      // The four main walls carry the full width of the texture; the corner cuts a narrow strip of it.
      const [u0, u1] = i % 2 === 0 ? [0, 1] : [0.42, 0.58];
      push(lo[j], u0, v0);
      push(lo[i], u1, v0);
      push(hi[i], u1, v1);
      push(lo[j], u0, v0);
      push(hi[i], u1, v1);
      push(hi[j], u0, v1);
    }
    // Lid
    const centre = new THREE.Vector3(0, t.y1, 0);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      push(centre, 0, v0);
      push(hi[j], 0, v0);
      push(hi[i], 0, v0);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Thin strips up the eight corners of each tier, from its foot to its lid, as one mesh. */
function edgeGeometry(tiers: Tier[], chamfer = 0.16, thick = 0.55) {
  const corners = (w: number, y: number) => {
    const a = w / 2;
    const b = a * (1 - chamfer * 2);
    return [
      [a, -b],
      [a, b],
      [b, a],
      [-b, a],
      [-a, b],
      [-a, -b],
      [-b, -a],
      [b, -a],
    ].map(([x, z]) => new THREE.Vector3(x, y, z));
  };
  const parts: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  for (const t of tiers) {
    const lo = corners(t.w0, t.y0);
    const hi = corners(t.w1, t.y1);
    for (let i = 0; i < 8; i++) {
      // Stand just proud of the glass, so the strip is not buried in the wall.
      const out = lo[i].clone().setY(0).normalize().multiplyScalar(thick * 0.6);
      const a = lo[i].clone().add(out);
      const b = hi[i].clone().add(out);
      const strip = new THREE.BoxGeometry(thick, a.distanceTo(b), thick);
      m.lookAt(a, b, up.clone().set(1, 0, 0));
      strip.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2));
      strip.applyMatrix4(m.clone().setPosition(a.clone().add(b).multiplyScalar(0.5)));
      parts.push(strip);
    }
  }
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

const BASE_TOP = 112;
const MODULE = 33.6;
const MODULES = 8;
const SHAFT_TOP = BASE_TOP + MODULE * MODULES;

/** The tower's parts, by material: glass walls, the dark recesses between modules, and the lit eaves. */
function buildTower() {
  const glass: Tier[] = [{ w0: 64, w1: 51, y0: 0, y1: BASE_TOP - 3, v0: 0, v1: 0.26 }];
  const dark: Tier[] = [{ w0: 46, w1: 46, y0: BASE_TOP - 3, y1: BASE_TOP }];
  const eaves: Tier[] = [{ w0: 53, w1: 53.6, y0: BASE_TOP - 4.2, y1: BASE_TOP - 3 }];
  // Eight identical modules, each flaring outward as it rises, like the joints of a bamboo stalk.
  for (let i = 0; i < MODULES; i++) {
    const y = BASE_TOP + i * MODULE;
    const v = 0.26 + (i * 0.74) / MODULES;
    glass.push({ w0: 45, w1: 55, y0: y, y1: y + MODULE - 3, v0: v, v1: v + 0.74 / MODULES });
    dark.push({ w0: 43, w1: 43, y0: y + MODULE - 3, y1: y + MODULE });
    eaves.push({ w0: 55.6, w1: 56.4, y0: y + MODULE - 4.4, y1: y + MODULE - 3 });
  }
  // The stepped crown under the spire.
  glass.push({ w0: 40, w1: 36, y0: SHAFT_TOP, y1: SHAFT_TOP + 26, v0: 0.3, v1: 0.36 });
  glass.push({ w0: 28, w1: 25, y0: SHAFT_TOP + 26, y1: SHAFT_TOP + 46, v0: 0.4, v1: 0.45 });
  glass.push({ w0: 17, w1: 14, y0: SHAFT_TOP + 46, y1: SHAFT_TOP + 62, v0: 0.5, v1: 0.54 });
  eaves.push({ w0: 37, w1: 37.4, y0: SHAFT_TOP + 24.8, y1: SHAFT_TOP + 26 });
  eaves.push({ w0: 26, w1: 26.4, y0: SHAFT_TOP + 45, y1: SHAFT_TOP + 46 });
  // Light strips run up the corners of the base and of every module, but not the crown.
  const edges = edgeGeometry(glass.slice(0, 1 + MODULES));
  return { glass: tierGeometry(glass), dark: tierGeometry(dark), eaves: tierGeometry(eaves), edges };
}

/** Taipei 101 at full scale: 508 m to the tip of the spire, lit for the evening. */
function Taipei101() {
  const geo = useMemo(() => buildTower(), []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const skin = useMemo(
    () =>
      facadeTexture({
        wall: "#1f4a48",
        glass: "#2f6f6b",
        lit: ["#ffe2ae", "#fff3d2", "#d2f0ea", "#ffd08a"],
        litRatio: 0.34,
        cols: 18,
        rows: 96,
        seed: 101,
        frame: 2,
      }),
    [],
  );
  useEffect(
    () => () => {
      skin.map.dispose();
      skin.lights.dispose();
    },
    [skin],
  );
  const interiors = QUALITY[useQuality((s) => s.tier)].interiors;
  const glass = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: skin.map,
      emissiveMap: skin.lights,
      emissive: "#ffffff",
      emissiveIntensity: 1.15,
      roughness: 0.3,
      metalness: 0.45,
    });
    return interiors ? withInteriors(m, { cells: [18, 96], seed: 101 }) : m;
  }, [skin, interiors]);
  useEffect(() => () => glass.dispose(), [glass]);
  const spireTop = 508;
  const crownTop = SHAFT_TOP + 62;
  return (
    <group position={TOWER} rotation-y={TOWER_TURN}>
      <mesh geometry={geo.glass} material={glass} />
      <mesh geometry={geo.dark}>
        <meshStandardMaterial color="#12201f" roughness={0.6} metalness={0.3} />
      </mesh>
      {/* Lines of light up the corners of each module. */}
      <mesh geometry={geo.edges}>
        <meshBasicMaterial color={[1.15, 0.98, 0.72]} toneMapped={false} />
      </mesh>
      {/* The eaves of each module are lit in a warm band, the tower's signature at night. */}
      <mesh geometry={geo.eaves}>
        <meshBasicMaterial color={[2.2, 1.55, 0.8]} toneMapped={false} />
      </mesh>
      {/* The coin medallions on each face, just under the first module. */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation-y={(i * Math.PI) / 2}>
          <mesh position={[0, BASE_TOP - 16, 26.6]} rotation-x={-0.055}>
            <torusGeometry args={[4.6, 0.8, 8, 28]} />
            <meshBasicMaterial color={[2.0, 1.5, 0.6]} toneMapped={false} />
          </mesh>
          <mesh position={[0, BASE_TOP - 16, 26.5]} rotation-x={-0.055}>
            <circleGeometry args={[4.4, 24]} />
            <meshStandardMaterial color="#8d949a" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Spire */}
      <mesh position-y={(crownTop + spireTop) / 2}>
        <cylinderGeometry args={[0.9, 3.4, spireTop - crownTop, 10]} />
        <meshStandardMaterial color="#c9d2d6" roughness={0.35} metalness={0.7} emissive="#ffe6b8" emissiveIntensity={0.35} />
      </mesh>
      {[0.25, 0.5, 0.72].map((t) => (
        <mesh key={t} position-y={crownTop + (spireTop - crownTop) * t}>
          <cylinderGeometry args={[3.6 - t * 2.4, 3.6 - t * 2.4, 1.2, 10]} />
          <meshBasicMaterial color={[2.0, 1.6, 1.0]} toneMapped={false} />
        </mesh>
      ))}
      <mesh position-y={spireTop}>
        <sphereGeometry args={[1.3, 10, 8]} />
        <meshBasicMaterial color={[3, 0.5, 0.4]} toneMapped={false} />
      </mesh>
      {/* The shopping podium at its foot. */}
      <mesh position={[58, 18, -6]}>
        <boxGeometry args={[70, 36, 96]} />
        <meshStandardMaterial color="#39484d" roughness={0.6} metalness={0.3} emissive="#ffcf8a" emissiveIntensity={0.08} />
      </mesh>
      <Glow position={[0, BASE_TOP + 130, 0]} size={420} color="#ffb060" opacity={0.1} />
    </group>
  );
}

const DUSK_OFFICE: FacadeStyle = {
  wall: "#2a3442",
  glass: "#3c5068",
  lit: ["#ffd9a0", "#fff0c8", "#cfe6ff", "#ffc47a"],
  litRatio: 0.24,
  glow: 0.9,
  roughness: 0.35,
  metalness: 0.4,
};

const DUSK_CITY: FacadeStyle = {
  wall: "#3a3742",
  glass: "#2c3340",
  lit: ["#ffd29a", "#ffe8be", "#ffbf78", "#dfeaff"],
  litRatio: 0.22,
  glow: 1.0,
  roughness: 0.7,
  metalness: 0.1,
};

/** The towers of the Xinyi district around Taipei 101, as offsets from it. */
const NEIGHBOURS: { at: [number, number]; size: [number, number, number]; turn?: number }[] = [
  { at: [150, 30], size: [46, 272, 46], turn: 0.3 },
  { at: [-150, 70], size: [44, 208, 40] },
  { at: [-250, -40], size: [52, 150, 44], turn: 0.2 },
  { at: [260, -90], size: [50, 180, 46] },
  { at: [-120, 210], size: [40, 132, 36], turn: -0.2 },
  { at: [130, 230], size: [38, 150, 42] },
  { at: [330, 150], size: [44, 128, 40], turn: 0.5 },
  { at: [-340, 170], size: [48, 116, 40] },
  { at: [-420, -160], size: [56, 124, 48], turn: 0.3 },
  { at: [70, -240], size: [50, 140, 50] },
];

function clearOfTowers(x: number, z: number) {
  const dx = x - TOWER[0];
  const dz = z - TOWER[2];
  if (Math.abs(dx) < 100 && Math.abs(dz) < 90) return false;
  return NEIGHBOURS.every((n) => Math.abs(dx - n.at[0]) > 44 || Math.abs(dz - n.at[1]) > 44);
}

/** The dark ridges that ring the Taipei basin, as one lumpy silhouette. */
function Hills() {
  const geo = useMemo(() => {
    const rand = rng(77);
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 46; i++) {
      const near = i < 16;
      // The near ridge, Elephant Mountain, rises just behind the tower; the rest ring the basin.
      const angle = near ? -Math.PI / 2 + (rand() - 0.5) * 1.9 : rand() * Math.PI * 2;
      const radius = near ? 1500 + rand() * 700 : 3200 + rand() * 2600;
      const r = (near ? 420 : 900) * (0.7 + rand() * 0.9);
      const h = (near ? 330 : 700) * (0.6 + rand() * 0.8);
      const lump = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      lump.scale(r, h, r * (0.8 + rand() * 0.5));
      lump.rotateY(rand() * Math.PI);
      lump.translate(Math.cos(angle) * radius, GROUND, Math.sin(angle) * radius);
      parts.push(lump);
    }
    return mergeGeometries(parts);
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#27304a" roughness={1} />
    </mesh>
  );
}

const STEEL = <meshStandardMaterial color="#c4c9ce" roughness={0.28} metalness={0.92} />;

/** A stainless rooftop water tank on its steel stand, as on every roof in Taipei. */
function WaterTank({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {[-0.7, 0.7].flatMap((x) =>
        [-0.7, 0.7].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.55, z]} castShadow>
            <boxGeometry args={[0.08, 1.1, 0.08]} />
            <meshStandardMaterial color="#6d7378" roughness={0.5} metalness={0.7} />
          </mesh>
        )),
      )}
      <mesh position-y={1.12} castShadow>
        <boxGeometry args={[1.7, 0.08, 1.7]} />
        <meshStandardMaterial color="#6d7378" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position-y={2.25} castShadow>
        <cylinderGeometry args={[1.0, 1.0, 2.2, 28]} />
        {STEEL}
      </mesh>
      {[1.7, 2.25, 2.8].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[1.02, 1.02, 0.05, 28]} />
          <meshStandardMaterial color="#9aa0a6" roughness={0.35} metalness={0.9} />
        </mesh>
      ))}
      <mesh position-y={3.55} castShadow>
        <coneGeometry args={[1.0, 0.4, 28]} />
        {STEEL}
      </mesh>
      <mesh position-y={3.8}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 14]} />
        {STEEL}
      </mesh>
    </group>
  );
}

/** An air-conditioning condenser with a fan grille on top. */
function AirCon({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={0.12}>
        <boxGeometry args={[1.5, 0.24, 0.5]} />
        <meshStandardMaterial color="#5b5f64" roughness={0.8} />
      </mesh>
      <mesh position-y={0.78} castShadow>
        <boxGeometry args={[1.35, 1.1, 1.0]} />
        <meshStandardMaterial color="#d3d6d8" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh position-y={1.34} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.42, 20]} />
        <meshStandardMaterial color="#22262a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.78, 0.505]}>
        <planeGeometry args={[1.2, 0.9]} />
        <meshStandardMaterial color="#9a9fa4" roughness={0.7} metalness={0.3} />
      </mesh>
    </group>
  );
}

/** A long concrete planter. */
function Planter({ position, length, rotationY = 0 }: { position: [number, number, number]; length: number; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={0.28} castShadow receiveShadow>
        <boxGeometry args={[length, 0.56, 0.72]} />
        <meshStandardMaterial color="#9b9c9a" roughness={0.9} />
      </mesh>
      <mesh position-y={0.565} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[length - 0.16, 0.56]} />
        <meshStandardMaterial color="#2c2620" roughness={1} />
      </mesh>
    </group>
  );
}

/** A strip of warm LED light, lying along x before `rotationY`. */
function LedStrip({ position, length, rotationY = 0 }: { position: [number, number, number]; length: number; rotationY?: number }) {
  return (
    <mesh position={position} rotation-y={rotationY}>
      <boxGeometry args={[length, 0.035, 0.035]} />
      <meshBasicMaterial color={[2.0, 1.3, 0.6]} toneMapped={false} />
    </mesh>
  );
}

const RED = <meshStandardMaterial color="#b3281f" roughness={0.5} metalness={0.4} />;

/** A red steel frame over a seating corner: four posts carrying I-beams. */
function SteelFrame({ position }: { position: [number, number, number] }) {
  const w = 5.6;
  const d = 7.4;
  const h = 3.1;
  return (
    <group position={position}>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[(sx * w) / 2, h / 2, (sz * d) / 2]} castShadow>
            <boxGeometry args={[0.2, h, 0.2]} />
            {RED}
          </mesh>
        )),
      )}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[(sx * w) / 2, h, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.07, 0.34, d + 0.9]} />
            {RED}
          </mesh>
          {[-0.17, 0.17].map((y) => (
            <mesh key={y} position-y={y} castShadow>
              <boxGeometry args={[0.24, 0.04, d + 0.9]} />
              {RED}
            </mesh>
          ))}
        </group>
      ))}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((z) => (
        <mesh key={z} position={[0, h + 0.27, z]} castShadow>
          <boxGeometry args={[w + 1, 0.2, 0.1]} />
          {RED}
        </mesh>
      ))}
      <LedStrip position={[-w / 2 + 0.14, h - 0.2, 0]} length={d} rotationY={Math.PI / 2} />
      <LedStrip position={[w / 2 - 0.14, h - 0.2, 0]} length={d} rotationY={Math.PI / 2} />
      <LightPool position={[0, 0.03, 0]} size={9} color="#ffb86a" opacity={0.3} />
      <Bench position={[-1.5, 0, 0]} rotationY={Math.PI / 2} wood="#7a5a3c" />
      <mesh position={[0.9, 0.36, 0]} castShadow>
        <boxGeometry args={[0.9, 0.72, 1.6]} />
        <meshStandardMaterial color="#3a3d42" roughness={0.6} metalness={0.4} />
      </mesh>
    </group>
  );
}

/** The stair head: a small concrete room with a steel door and a lamp over it. Its door faces +x. */
function StairHead({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position-y={1.6} castShadow receiveShadow>
        <boxGeometry args={[3.4, 3.2, 4.2]} />
        <meshStandardMaterial color="#8d8e8c" roughness={0.9} />
      </mesh>
      <mesh position-y={3.27} castShadow>
        <boxGeometry args={[3.8, 0.14, 4.6]} />
        <meshStandardMaterial color="#6f706e" roughness={0.9} />
      </mesh>
      <mesh position={[1.705, 1.05, 0.6]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.0, 2.1]} />
        <meshStandardMaterial color="#3f5a60" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[1.705, 1.75, -1.0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.1, 0.8]} />
        <meshBasicMaterial color={[1.8, 1.35, 0.8]} toneMapped={false} />
      </mesh>
      <mesh position={[1.78, 2.45, 0.6]}>
        <boxGeometry args={[0.14, 0.12, 0.36]} />
        <meshBasicMaterial color={[2.6, 2.1, 1.3]} toneMapped={false} />
      </mesh>
      <Glow position={[2.0, 2.4, 0.6]} size={2.6} color="#ffd9a0" opacity={0.5} />
      <LightPool position={[3.0, 0.03, 0.6]} size={5} color="#ffd9a0" opacity={0.35} />
    </group>
  );
}

/** A rooftop in Xinyi at dusk: water tanks, condensers and planters around the court, with Taipei 101 over it. */
export function TaipeiScene() {
  const { west, east, north, south } = ROOF;
  const deck = useMemo(() => pavingTexture("#6a6d72", "#4c4f54", 14, 18, 5), []);
  const streets = useMemo(() => mottledTexture("#2b2a33", "#3a3640", "#1f1e27", 260, 8), []);
  const w = east - west;
  const d = south - north;
  const cx = (west + east) / 2;
  const cz = (north + south) / 2;
  const sw = surroundHalfW;
  const sl = surroundHalfL;

  const palms: Placement[] = [
    { x: -sw - 1.05, z: -7.4, y: 0.5, s: 1.0, r: 0.3 },
    { x: -sw - 1.05, z: 6.6, y: 0.5, s: 0.9, r: 2.1 },
    { x: sw + 1.05, z: -5.8, y: 0.5, s: 0.95, r: 1.2 },
    { x: -3.6, z: -sl - 1.05, y: 0.5, s: 0.85, r: 4.0 },
    { x: 4.4, z: -sl - 1.05, y: 0.5, s: 1.0, r: 5.2 },
    { x: sw + 1.05, z: 5.4, y: 0.5, s: 0.9, r: 0.8 },
  ];
  const leaves: Placement[] = [
    { x: -sw - 1.05, z: -5.6, y: 0.5, s: 1.0, r: 0.5 },
    { x: -sw - 1.05, z: -1.2, y: 0.5, s: 0.9, r: 1.9 },
    { x: -sw - 1.05, z: 3.6, y: 0.5, s: 1.05, r: 3.3 },
    { x: sw + 1.05, z: -3.4, y: 0.5, s: 0.95, r: 2.4 },
    { x: sw + 1.05, z: 2.6, y: 0.5, s: 1.0, r: 4.4 },
    { x: -1.2, z: -sl - 1.05, y: 0.5, s: 1.0, r: 0.9 },
    { x: 1.8, z: -sl - 1.05, y: 0.5, s: 0.9, r: 2.8 },
    { x: sw + 1.05, z: 7.6, y: 0.5, s: 0.9, r: 1.1 },
  ];
  const canes: Placement[] = [
    { x: -sw - 1.05, z: 1.2, y: 0.5, s: 0.85, r: 0.2 },
    { x: -5.6, z: -sl - 1.05, y: 0.5, s: 0.9, r: 1.4 },
    { x: 6.4, z: -sl - 1.05, y: 0.5, s: 0.85, r: 2.9 },
    { x: sw + 1.05, z: -0.4, y: 0.5, s: 0.8, r: 3.6 },
    { x: west + 1.4, z: 2.2, y: 0.5, s: 1.0, r: 0.6 },
    { x: west + 1.4, z: -1.6, y: 0.5, s: 0.95, r: 2.2 },
  ];

  return (
    <group>
      {/* The block the court stands on, and its roof deck. */}
      <Building position={[cx, GROUND, cz]} size={[w, -GROUND - 0.3, d]} style={DUSK_CITY} seed={5} />
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.02, cz]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <Surface surface="concrete" metres={[w, d]} detail={0.5} map={deck} roughness={0.85} />
      </mesh>
      {/* Parapet, with a line of light under its coping. */}
      {(
        [
          [cx, north, w, 0],
          [cx, south, w, 0],
          [west, cz, d, Math.PI / 2],
          [east, cz, d, Math.PI / 2],
        ] as const
      ).map(([x, z, len, turn], i) => (
        <group key={i} position={[x, 0, z]} rotation-y={turn}>
          <mesh position-y={0.55} castShadow receiveShadow>
            <boxGeometry args={[len + 0.3, 1.1, 0.3]} />
            <meshStandardMaterial color="#8b8c8a" roughness={0.9} />
          </mesh>
          <mesh position-y={1.13}>
            <boxGeometry args={[len + 0.5, 0.08, 0.46]} />
            <meshStandardMaterial color="#75767a" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <LedStrip position={[cx, 1.05, north + 0.2]} length={w - 0.6} />
      <LedStrip position={[west + 0.2, 1.05, cz]} length={d - 0.6} rotationY={Math.PI / 2} />
      <LedStrip position={[east - 0.2, 1.05, cz]} length={d - 0.6} rotationY={Math.PI / 2} />

      {/* A warm line of light around the foot of the court's fence. */}
      <LedStrip position={[0, 0.04, -sl + 0.06]} length={sw * 2} />
      <LedStrip position={[0, 0.04, sl - 0.06]} length={sw * 2} />
      <LedStrip position={[-sw + 0.06, 0.04, 0]} length={sl * 2} rotationY={Math.PI / 2} />
      <LedStrip position={[sw - 0.06, 0.04, 0]} length={sl * 2} rotationY={Math.PI / 2} />
      <LightPool position={[-sw, 0.02, 0]} size={7} color="#ffb060" opacity={0.16} />
      <LightPool position={[sw, 0.02, 0]} size={7} color="#ffb060" opacity={0.16} />
      <LightPool position={[0, 0.02, -sl]} size={9} color="#ffb060" opacity={0.18} />

      {/* Floodlights at the far corners only, so nothing stands between the court and the view. */}
      {[-1, 1].map((sx) => (
        <FloodLight key={sx} position={[sx * (sw + 0.35), 0, -sl - 0.35]} aim={[0, 0, 0]} height={6.5} color="#fff0d8" beam={40} />
      ))}

      {/* Planters outside the fence, with palms, bamboo and big-leaved plants. */}
      <Planter position={[-sw - 1.05, 0, -4.2]} length={8.4} rotationY={Math.PI / 2} />
      <Planter position={[-sw - 1.05, 0, 4.6]} length={5.6} rotationY={Math.PI / 2} />
      <Planter position={[sw + 1.05, 0, -2.8]} length={7.6} rotationY={Math.PI / 2} />
      <Planter position={[sw + 1.05, 0, 6.2]} length={4.6} rotationY={Math.PI / 2} />
      <Planter position={[-3.4, 0, -sl - 1.05]} length={5.6} />
      <Planter position={[4.2, 0, -sl - 1.05]} length={5.8} />
      <Planter position={[west + 1.4, 0, 0.3]} length={5.4} rotationY={Math.PI / 2} />
      <Plants kind="palm" items={palms} glow={{ color: "#3a2c14", intensity: 0.5 }} />
      <Plants kind="broadleaf" items={leaves} glow={{ color: "#3a2c14", intensity: 0.5 }} />
      <Plants kind="bamboo" items={canes} glow={{ color: "#3a2c14", intensity: 0.5 }} />

      {/* Far left corner: water tanks. */}
      <WaterTank position={[west + 2.6, 0, north + 2.8]} />
      <WaterTank position={[west + 5.3, 0, north + 2.6]} scale={0.92} />
      <WaterTank position={[west + 2.7, 0, north + 5.7]} scale={0.8} />
      {/* A pipe run along the back parapet. */}
      <mesh position={[cx - 2, 0.42, north + 0.75]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.09, 0.09, w - 12, 10]} />
        <meshStandardMaterial color="#aab0b5" roughness={0.35} metalness={0.85} />
      </mesh>
      <mesh position={[cx - 2, 0.2, north + 0.95]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.06, 0.06, w - 12, 10]} />
        <meshStandardMaterial color="#b3552c" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Far right corner: the stair head and a row of condensers. */}
      <StairHead position={[east - 3.2, 0, north + 4.2]} />
      {[0, 1, 2, 3].map((i) => (
        <AirCon key={i} position={[east - 8.4 - i * 1.9, 0, north + 1.6]} />
      ))}
      <AirCon position={[east - 1.4, 0, -6]} rotationY={-Math.PI / 2} />
      <AirCon position={[east - 1.4, 0, -3.8]} rotationY={-Math.PI / 2} />

      {/* Left side: a red steel frame over a seat. */}
      <SteelFrame position={[west + 5.4, 0, -2.2]} />
      <Lantern position={[west + 1.2, 0, 8.6]} />
      <Lantern position={[-sw - 2.2, 0, -sl - 2.2]} />
      <Lantern position={[sw + 2.6, 0, -sl - 2.6]} />
      <Lantern position={[east - 1.2, 0, 9.4]} />

      {/* A few people up for the sunset: a photo of the tower, two friends on the bench, one at the parapet. */}
      <OnBench
        position={[west + 3.9, 0, -2.2]}
        rotationY={Math.PI / 2}
        people={[
          { look: { shirt: "#e7dccb", legs: "#3a4150", skin: "#e2b48c", longHair: true }, x: -0.45 },
          { look: { shirt: "#3c6e71", legs: "#c8bba3", skin: "#d9a884", bag: "#2d2f33", screen: 1.2 }, x: 0.4, activity: "phone" },
        ]}
      />
      <Person position={[-3.5, 0, north + 1.3]} facing={toward([-3.5, north + 1.3], TOWER)} look={{ shirt: "#f2f0ea", legs: "#4b5a73", skin: "#e6bd98", longHair: true, bag: "#b9a07a", screen: 1.2 }} activity="photo" seed={3} />
      <Person position={[-2.6, 0, north + 1.7]} facing={toward([-2.6, north + 1.7], TOWER) + 0.4} look={{ shirt: "#24303f", legs: "#7b6d5a", skin: "#d9a884" }} activity="chat" seed={7} />
      <Person position={[east - 1.1, 0, -12.5]} facing={Math.PI / 2 - 0.3} look={{ shirt: "#b8483b", legs: "#2d3138", skin: "#d9a884", hat: "#1f2228" }} activity="stand" seed={9} />

      {/* The city below, and the ridges around the basin. */}
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND}>
        <circleGeometry args={[20000, 64]} />
        <meshStandardMaterial map={streets} roughness={1} />
      </mesh>
      <Taipei101 />
      {NEIGHBOURS.map((n, i) => (
        <Building
          key={i}
          position={[TOWER[0] + n.at[0], GROUND, TOWER[2] + n.at[1]]}
          size={n.size}
          rotationY={n.turn ?? 0}
          style={DUSK_OFFICE}
          seed={40 + i}
          floor={3.6}
          bay={2.3}
        />
      ))}
      <City seed={31} count={900} inner={48} outer={2800} minHeight={16} maxHeight={105} style={DUSK_CITY} y={GROUND} keep={clearOfTowers} />
      <Hills />
    </group>
  );
}
