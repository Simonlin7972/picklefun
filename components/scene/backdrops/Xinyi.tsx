"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { FacadeStyle } from "../props/furniture";
import { facadeTexture, rng } from "../textures";
import { withInteriors } from "../materials/interiors";
import { QUALITY, useQuality } from "@/lib/quality";
import { GRID_TURN, GROUND, TOWER, at } from "./xinyiMap";

type Rgb = [number, number, number];

const DARK_GLASS: FacadeStyle = {
  wall: "#1d2838",
  glass: "#2a3a52",
  lit: ["#ffe2b0", "#dfeaff", "#fff3d8"],
  litRatio: 0.2,
  glow: 0.9,
  roughness: 0.25,
  metalness: 0.55,
};
const GREEN_GLASS: FacadeStyle = {
  wall: "#24382f",
  glass: "#355246",
  lit: ["#ffe7bc", "#e8f4ea", "#ffd9a0"],
  litRatio: 0.16,
  glow: 0.9,
  roughness: 0.25,
  metalness: 0.55,
};
const STONE: FacadeStyle = {
  wall: "#6c6670",
  glass: "#2f3644",
  lit: ["#ffd9a0", "#fff0c8", "#ffc47a"],
  litRatio: 0.3,
  glow: 1.0,
  roughness: 0.6,
  metalness: 0.15,
};
const PALE_GLASS: FacadeStyle = {
  wall: "#8b929c",
  glass: "#3e4c5e",
  lit: ["#fff0d0", "#e6f0ff", "#ffe0a8"],
  litRatio: 0.28,
  glow: 1.0,
  roughness: 0.35,
  metalness: 0.4,
};
const OFFICE: FacadeStyle = {
  wall: "#3a3f4a",
  glass: "#2e3746",
  lit: ["#ffd9a0", "#fff0c8", "#cfe6ff"],
  litRatio: 0.3,
  glow: 1.0,
  roughness: 0.4,
  metalness: 0.35,
};
const MALL: FacadeStyle = {
  wall: "#4a4650",
  glass: "#34303c",
  lit: ["#ffd28a", "#ffe6b8", "#ffb870"],
  litRatio: 0.45,
  glow: 1.2,
  roughness: 0.6,
  metalness: 0.2,
};
const SITE: FacadeStyle = { wall: "#7d7a74", glass: "#4a4844", lit: ["#ffe8c0"], litRatio: 0.04, glow: 0.8, roughness: 0.9, metalness: 0.05 };

type Landmark = {
  name: string;
  lat: number;
  lon: number;
  /** Width (east–west), height and depth (north–south), in metres. */
  size: [number, number, number];
  style: FacadeStyle;
  /** Width at the top as a share of the width at the foot. */
  taper?: number;
  /** How far the roof drops from its west edge to its east edge. */
  slant?: number;
  /** How far the building turns from foot to roof, in radians. */
  twist?: number;
  /** A lit band just under the roof. */
  crown?: Rgb;
  /** Lines of light up the corners. */
  edges?: Rgb;
  /** A red light on the roof for aircraft. */
  beacon?: boolean;
  floor?: number;
  bay?: number;
};

/**
 * The towers of the Xinyi Planning District around Taipei 101, at their real places and heights,
 * each reduced to the outline it has against the evening sky.
 */
const LANDMARKS: Landmark[] = [
  // Beside 101 to the east, flaring outward toward its sloping top, its edges traced in light.
  {
    name: "Taipei Nan Shan Plaza",
    lat: 25.0344,
    lon: 121.5669,
    size: [52, 272, 40],
    style: DARK_GLASS,
    taper: 1.12,
    slant: 16,
    edges: [1.6, 1.8, 2.0],
    beacon: true,
    floor: 4.6,
  },
  // Slender, green-gold, its crown cut at a steep angle.
  {
    name: "The Sky Taipei",
    lat: 25.0365,
    lon: 121.56606,
    size: [38, 280, 38],
    style: GREEN_GLASS,
    taper: 0.9,
    slant: 34,
    edges: [1.9, 1.6, 1.1],
    beacon: true,
    floor: 4.4,
  },
  { name: "Cathay Landmark", lat: 25.04047, lon: 121.56697, size: [48, 212, 40], style: STONE, crown: [2.2, 1.6, 1.6], beacon: true, floor: 4.4 },
  {
    name: "Farglory Financial Center",
    lat: 25.03972,
    lon: 121.56425,
    size: [44, 208, 44],
    style: DARK_GLASS,
    taper: 0.94,
    crown: [2.0, 2.0, 2.1],
    beacon: true,
    floor: 4.4,
  },
  { name: "Fubon Xinyi A25", lat: 25.0393, lon: 121.57013, size: [54, 266, 38], style: PALE_GLASS, crown: [2.0, 1.9, 1.7], beacon: true, floor: 4.6 },
  { name: "Uni-President International Tower", lat: 25.03981, lon: 121.56519, size: [42, 128, 30], style: OFFICE },
  { name: "W Taipei", lat: 25.0405, lon: 121.5648, size: [50, 132, 30], style: OFFICE, crown: [1.6, 0.9, 2.2] },
  { name: "Taipei World Trade Center", lat: 25.03417, lon: 121.56111, size: [64, 143, 30], style: OFFICE, crown: [1.8, 1.8, 1.9], beacon: true },
  { name: "Grand Hyatt Taipei", lat: 25.0362, lon: 121.5622, size: [120, 92, 40], style: STONE },
  { name: "Taipei City Hall", lat: 25.03753, lon: 121.56378, size: [170, 54, 60], style: STONE },
  { name: "WTC Exhibition Hall", lat: 25.0336, lon: 121.5626, size: [150, 28, 100], style: MALL },
  { name: "Taipei International Convention Center", lat: 25.0352, lon: 121.56, size: [110, 34, 70], style: MALL },
  { name: "Shin Kong Mitsukoshi A11", lat: 25.0357, lon: 121.5673, size: [80, 52, 60], style: MALL },
  { name: "Shin Kong Mitsukoshi A8", lat: 25.0369, lon: 121.5682, size: [90, 56, 60], style: MALL },
  { name: "Bellavita", lat: 25.0397, lon: 121.5679, size: [70, 44, 60], style: MALL },
  // Every floor turned a little on the one below, a quarter turn from foot to roof.
  { name: "Tao Zhu Yin Yuan", lat: 25.0386, lon: 121.5704, size: [42, 93, 42], style: GREEN_GLASS, twist: Math.PI / 2 },
  // Nan Shan A21 is going up across the road from 101, a bare frame with a crane until 2028.
  { name: "Nan Shan A21 (building)", lat: 25.0356, lon: 121.5647, size: [44, 96, 44], style: SITE },
];

/** A block standing on the ground, tapered, twisted or cut at the top as `l` asks. */
function landmarkGeometry(l: Landmark) {
  const [w, h, d] = l.size;
  const rows = l.twist ? 24 : l.taper ? 8 : 1;
  const g = new THREE.BoxGeometry(w, h, d, 1, rows, 1).translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    const t = y / h;
    const k = 1 + ((l.taper ?? 1) - 1) * t;
    x *= k;
    z *= k;
    if (l.twist) {
      const a = l.twist * t;
      [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
    }
    if (l.slant && t > 0.999) y -= l.slant * (x / (w * k) + 0.5);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/** The top corners of a landmark, after its taper and slant: where its edge lights end and its beacon sits. */
function roofCorners(l: Landmark) {
  const [w, h, d] = l.size;
  const k = l.taper ?? 1;
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([sx, sz]) => {
    const x = (sx * w * k) / 2;
    const y = h - (l.slant ?? 0) * (sx / 2 + 0.5);
    return new THREE.Vector3(x, y, (sz * d * k) / 2);
  });
}

function bar(a: THREE.Vector3, b: THREE.Vector3, thick: number) {
  const g = new THREE.BoxGeometry(thick, a.distanceTo(b), thick);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

function LandmarkTower({ l, seed }: { l: Landmark; seed: number }) {
  const [x, z] = at(l.lat, l.lon);
  const [w, h, d] = l.size;
  const floor = l.floor ?? 4;
  const bay = l.bay ?? 2.6;
  const interiors = QUALITY[useQuality((s) => s.tier)].interiors;
  const geo = useMemo(() => landmarkGeometry(l), [l]);
  useEffect(() => () => geo.dispose(), [geo]);
  const materials = useMemo(() => {
    const cols = Math.max(4, Math.round(Math.max(w, d) / bay));
    const rows = Math.max(4, Math.round(h / floor));
    const tex = facadeTexture({ wall: l.style.wall, glass: l.style.glass, lit: l.style.lit, litRatio: l.style.litRatio, cols, rows, seed });
    const wall = new THREE.MeshStandardMaterial({
      map: tex.map,
      emissiveMap: tex.lights,
      emissive: "#ffffff",
      emissiveIntensity: l.style.glow,
      roughness: l.style.roughness ?? 0.4,
      metalness: l.style.metalness ?? 0.35,
    });
    if (interiors) withInteriors(wall, { cells: [cols, rows], seed });
    const roof = new THREE.MeshStandardMaterial({ color: l.style.wall, roughness: 0.9 });
    return [wall, wall, roof, roof, wall, wall];
  }, [l, w, h, d, floor, bay, seed, interiors]);
  useEffect(
    () => () => {
      for (const m of new Set(materials)) {
        m.map?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      }
    },
    [materials],
  );
  const lines = useMemo(() => {
    if (!l.edges) return null;
    const top = roofCorners(l);
    const parts = top.map((c) => bar(new THREE.Vector3(Math.sign(c.x) * (w / 2), 0, Math.sign(c.z) * (d / 2)), c, 0.8));
    // And along the sloping roof line.
    for (let i = 0; i < 4; i++) parts.push(bar(top[i], top[(i + 1) % 4], 0.8));
    const merged = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    return merged;
  }, [l, w, d]);
  useEffect(() => () => lines?.dispose(), [lines]);
  const k = l.taper ?? 1;
  return (
    <group position={[x, GROUND, z]} rotation-y={GRID_TURN}>
      <mesh geometry={geo} material={materials} />
      {lines && (
        <mesh geometry={lines}>
          <meshBasicMaterial color={l.edges} toneMapped={false} />
        </mesh>
      )}
      {l.crown && (
        <mesh position-y={h - (l.slant ?? 0) - 6}>
          <boxGeometry args={[w * k + 0.8, 2.4, d * k + 0.8]} />
          <meshBasicMaterial color={l.crown} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** The tower crane over the Nan Shan A21 site, its jib out over the road, a red light at its tip. */
function Crane() {
  const [x, z] = at(25.0356, 121.5647);
  const mast = 140;
  return (
    <group position={[x + 26, GROUND, z]} rotation-y={GRID_TURN + 0.6}>
      <mesh position-y={mast / 2}>
        <boxGeometry args={[2.2, mast, 2.2]} />
        <meshStandardMaterial color="#c9a43a" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[14, mast + 1.5, 0]}>
        <boxGeometry args={[68, 2.2, 2]} />
        <meshStandardMaterial color="#c9a43a" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[-14, mast - 1.5, 0]}>
        <boxGeometry args={[8, 5, 4]} />
        <meshStandardMaterial color="#6e6a62" roughness={0.8} />
      </mesh>
      <Beacon position={[48, mast + 3, 0]} />
      <Beacon position={[0, mast + 6, 0]} />
    </group>
  );
}

const beaconMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.25, 0.15), toneMapped: false });

function Beacon({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} material={beaconMaterial}>
      <sphereGeometry args={[1.3, 8, 6]} />
    </mesh>
  );
}

/** The red lights on the tallest roofs, slowly blinking together as they do over a real city. */
function Beacons() {
  const tops = useMemo(
    () =>
      LANDMARKS.filter((l) => l.beacon).flatMap((l) => {
        const [x, z] = at(l.lat, l.lon);
        const turn = new THREE.Matrix4().makeRotationY(GRID_TURN);
        return roofCorners(l)
          .filter((_, i) => i % 2 === 0)
          .map((c) => c.applyMatrix4(turn).add(new THREE.Vector3(x, GROUND + 1.5, z)));
      }),
    [],
  );
  const mesh = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    tops.forEach((p, i) => {
      o.position.copy(p);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [tops]);
  useFrame(({ clock }) => {
    // On for most of each two seconds, then a short dark pause.
    beaconMaterial.color.setRGB(3, 0.25, 0.15).multiplyScalar(clock.elapsedTime % 2 < 1.5 ? 1 : 0.15);
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, tops.length]} material={beaconMaterial} frustumCulled={false}>
      <sphereGeometry args={[1.3, 8, 6]} />
    </instancedMesh>
  );
}

/** The district's towers around Taipei 101. */
export function XinyiLandmarks() {
  return (
    <group>
      {LANDMARKS.map((l, i) => (
        <LandmarkTower key={l.name} l={l} seed={40 + i} />
      ))}
      <Crane />
      <Beacons />
    </group>
  );
}

/** The ground the landmarks, the tower and its mall stand on, as [x, z, radius], for the generic city to keep off. */
const TAKEN: [number, number, number][] = [
  [TOWER[0], TOWER[2], 75],
  ...LANDMARKS.map((l): [number, number, number] => {
    const [x, z] = at(l.lat, l.lon);
    return [x, z, Math.hypot(l.size[0], l.size[2]) * 0.6 + 12];
  }),
];

/** Whether a generic city block may stand at [x, z]. */
export function clearOfLandmarks(x: number, z: number) {
  // The mall at the tower's foot, north and east of it.
  const [mx, mz] = at(25.0339, 121.5654);
  if (Math.hypot(x - mx, z - mz) < 95) return false;
  return TAKEN.every(([tx, tz, r]) => Math.hypot(x - tx, z - tz) > r);
}

/**
 * The hills around the city, as summits at their real places and heights, each run joined to the
 * next by lower shoulders: the Four Beasts Mountains and the Nangang hills east of the tower, the
 * Neihu hills and Wuzhi Mountain far behind it, and Yangmingshan to the north. Further ranges ring
 * the rest of the basin.
 */
const RIDGES: [number, number, number][][] = [
  [
    [25.0205, 121.5735, 120],
    [25.0245, 121.5745, 150],
    [25.0269, 121.5764, 183], // Elephant Mountain
    [25.0281, 121.5796, 151], // Lion Mountain
    [25.0298, 121.5812, 141], // Leopard Mountain
    [25.0318, 121.5835, 150], // Tiger Mountain
    [25.0298, 121.5876, 375], // Nine-Five Peak
    [25.0262, 121.5862, 290],
    [25.0226, 121.5893, 350], // Thumb Mountain
    [25.0335, 121.5905, 300],
    [25.0372, 121.5948, 320],
    [25.0405, 121.6005, 340],
    [25.0455, 121.6055, 280],
    [25.0175, 121.5975, 330],
    [25.0125, 121.5865, 250],
    [25.0105, 121.5735, 180],
  ],
  [
    [25.062, 121.598, 260],
    [25.071, 121.611, 330],
    [25.0845, 121.6005, 420],
    [25.0955, 121.6235, 600],
    [25.0937, 121.6372, 699], // Wuzhi Mountain
    [25.0855, 121.6545, 560],
    [25.0655, 121.6405, 450],
    [25.0505, 121.6305, 380],
  ],
  [
    [25.118, 121.505, 650],
    [25.1405, 121.522, 900],
    [25.1555, 121.548, 1120], // Qixing Mountain
    [25.1495, 121.578, 950],
    [25.125, 121.598, 700],
  ],
];

export function Hills() {
  const geo = useMemo(() => {
    const rand = rng(77);
    const parts: THREE.BufferGeometry[] = [];
    const lump = (x: number, z: number, r: number, h: number) => {
      const g = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      g.scale(r, h, r * (0.75 + rand() * 0.5));
      g.rotateY(rand() * Math.PI);
      g.translate(x, GROUND, z);
      parts.push(g);
    };
    // Each summit, and a run of lower shoulders out to the next, so the ridge reads as one wooded line.
    for (const ridge of RIDGES)
      for (let i = 0; i < ridge.length; i++) {
        const [lat, lon, h] = ridge[i];
        const [x, z] = at(lat, lon);
        lump(x, z, h * 2.6, h);
        const next = ridge[i + 1];
        if (!next) continue;
        const [nx, nz] = at(next[0], next[1]);
        for (let s = 1; s < 4; s++) {
          const t = s / 4;
          const sh = (h + (next[2] - h) * t) * (0.72 + rand() * 0.2);
          lump(x + (nx - x) * t + (rand() - 0.5) * 120, z + (nz - z) * t + (rand() - 0.5) * 120, sh * 2.8, sh);
        }
      }
    // The far ranges around the rest of the basin, out past the city.
    for (let i = 0; i < 40; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 8000 + rand() * 5000;
      const h = 200 + rand() * 380;
      lump(Math.cos(angle) * radius, Math.sin(angle) * radius, h * (4 + rand() * 2), h);
    }
    const merged = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    return merged;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#222c2a" roughness={1} />
    </mesh>
  );
}
