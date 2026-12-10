"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COURT } from "@/lib/court";
import { LAYER, layerOffset } from "../layers";
import { LampBugs } from "../props/ambient";
import { TapTarget, useTaps } from "../props/eggs";
import { Bench, Building, FloodLight, Glow, Lantern, VendingMachine, type FacadeStyle } from "../props/furniture";
import { Plants, scatter } from "../props/plants";
import { OnBench, Person, Stroll, toward, type Look } from "../props/people";
import { mottledTexture, pavingTexture } from "../textures";
import { City } from "./City";
import { Surface } from "../materials/Surface";

/** The tower stands this far from the court: close enough that you look up at it from the baseline. */
const TOWER: [number, number, number] = [-64, 0, -182];
const TOWER_TURN = 0.62;

const HEIGHT = 333;
const LEG_TOP = 48;
const MAIN_DECK = 150;
const TOP_DECK = 250;

/** Half-width of the tower's square frame at height h: wide feet sweeping in to a slim top. */
const frameHalf = (h: number) => 4 + 36 * Math.exp(-h / 80);
/** Half-width of one of the four legs, each a lattice column of its own. */
const legHalf = (h: number) => 5.4 - h * 0.042;

type Beam = { a: THREE.Vector3; b: THREE.Vector3; thick: number; lum: number };

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The four corners of a square of half-width `half` centred on (cx, cz), at height h. */
function square(h: number, half: number, cx = 0, cz = 0) {
  return [v(cx + half, h, cz + half), v(cx - half, h, cz + half), v(cx - half, h, cz - half), v(cx + half, h, cz - half)];
}

/**
 * A four-sided lattice column: corner chords, a ring at each level, and cross-bracing
 * in `bays` panels per face.
 */
function column(
  beams: Beam[],
  levels: number[],
  cornersAt: (h: number) => THREE.Vector3[],
  chord: (h: number) => number,
  bays: (h: number) => number,
) {
  for (let i = 0; i < levels.length - 1; i++) {
    const lo = cornersAt(levels[i]);
    const hi = cornersAt(levels[i + 1]);
    const thick = chord(levels[i]);
    const k = bays(levels[i]);
    for (let c = 0; c < 4; c++) {
      const n = (c + 1) % 4;
      beams.push({ a: lo[c], b: hi[c], thick, lum: 1 });
      beams.push({ a: hi[c], b: hi[n], thick: thick * 0.5, lum: 0.9 });
      for (let j = 0; j < k; j++) {
        const lo0 = lo[c].clone().lerp(lo[n], j / k);
        const lo1 = lo[c].clone().lerp(lo[n], (j + 1) / k);
        const hi0 = hi[c].clone().lerp(hi[n], j / k);
        const hi1 = hi[c].clone().lerp(hi[n], (j + 1) / k);
        beams.push({ a: lo0, b: hi1, thick: thick * 0.3, lum: 0.7 });
        beams.push({ a: lo1, b: hi0, thick: thick * 0.3, lum: 0.7 });
        if (j > 0) beams.push({ a: lo0, b: hi0, thick: thick * 0.36, lum: 0.8 });
      }
    }
  }
}

function buildTower(): Beam[] {
  const beams: Beam[] = [];

  // The four legs, from the ground to where they join.
  const legLevels = [0, 8, 16, 24, 32, 40, LEG_TOP];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      column(
        beams,
        legLevels,
        (h) => {
          const c = frameHalf(h) - legHalf(h);
          return square(h, legHalf(h), sx * c, sz * c);
        },
        () => 1.25,
        () => 1,
      );
    }
  }

  // An arch between each pair of legs, with struts up to the girder that ties the legs together.
  const SPRING = 9;
  const CROWN = 37;
  const STEPS = 14;
  for (let face = 0; face < 4; face++) {
    const turn = new THREE.Matrix4().makeRotationY((face * Math.PI) / 2);
    const lower: THREE.Vector3[] = [];
    const upper: THREE.Vector3[] = [];
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const y = SPRING + (CROWN - SPRING) * Math.pow(Math.sin(Math.PI * t), 0.75);
      const inner = frameHalf(y) - 2 * legHalf(y);
      const depth = frameHalf(y) - legHalf(y);
      lower.push(v((2 * t - 1) * inner, y, depth).applyMatrix4(turn));
      upper.push(v((2 * t - 1) * inner, y + 3.2, depth - 0.2).applyMatrix4(turn));
    }
    const girder = frameHalf(LEG_TOP) - legHalf(LEG_TOP);
    for (let i = 0; i < STEPS; i++) {
      beams.push({ a: lower[i], b: lower[i + 1], thick: 0.9, lum: 1 });
      beams.push({ a: upper[i], b: upper[i + 1], thick: 0.7, lum: 0.95 });
      beams.push({ a: lower[i], b: upper[i + 1], thick: 0.32, lum: 0.7 });
      if (i > 0) {
        beams.push({ a: lower[i], b: upper[i], thick: 0.32, lum: 0.7 });
        const top = v(upper[i].x, LEG_TOP, upper[i].z);
        // Pull the strut's head onto the girder line, which is closer in than the arch's foot.
        const local = top.clone().applyMatrix4(turn.clone().invert());
        local.z = girder;
        beams.push({ a: upper[i], b: local.applyMatrix4(turn), thick: 0.3, lum: 0.65 });
      }
    }
  }

  // The single tapering frame above the legs.
  const levels = [LEG_TOP];
  for (let h = LEG_TOP; h < TOP_DECK - 5; ) {
    h += h < MAIN_DECK ? 8.5 : 8;
    levels.push(Math.min(h, TOP_DECK));
  }
  if (levels[levels.length - 1] !== TOP_DECK) levels.push(TOP_DECK);
  column(
    beams,
    levels,
    (h) => square(h, frameHalf(h)),
    (h) => 1.5 - 0.85 * (h / TOP_DECK),
    (h) => (h < 95 ? 3 : h < 175 ? 2 : 1),
  );

  // The antenna mast, a slimmer lattice of its own.
  const mast = [TOP_DECK + 4, 266, 280, 294, 308];
  column(
    beams,
    mast,
    (h) => square(h, 2.4 - ((h - TOP_DECK) / (HEIGHT - TOP_DECK)) * 1.6),
    () => 0.5,
    () => 1,
  );
  return beams;
}

/** Red aircraft warning lights on the corners of the decks and up the mast, pulsing together. */
function WarningLights({ deck }: { deck: number }) {
  const material = useRef<THREE.MeshBasicMaterial>(null);
  // One mesh for all of them, so a single material blinks them together.
  const geo = useMemo(() => {
    const at: [number, number, number, number][] = [[0, HEIGHT + 0.6, 0, 0.9]];
    for (const [y, half] of [
      [MAIN_DECK + 6.6, deck / 2 + 0.4],
      [TOP_DECK + 4.6, 6.8],
      [290, 1.6],
    ] as const) {
      for (const [sx, sz] of [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ])
        at.push([sx * half, y, sz * half, 0.6]);
    }
    const parts = at.map(([x, y, z, r]) => new THREE.SphereGeometry(r, 8, 6).translate(x, y, z));
    const merged = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    return merged;
  }, [deck]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    const m = material.current;
    if (!m) return;
    // A slow on-off pulse, about every two seconds, softened at the edges.
    const on = THREE.MathUtils.smoothstep(Math.sin(clock.elapsedTime * Math.PI), -0.2, 0.4);
    m.color.setRGB(0.25 + 3.2 * on, 0.02 + 0.25 * on, 0.02 + 0.15 * on);
  });
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial ref={material} toneMapped={false} />
    </mesh>
  );
}

const DECK_STYLE: FacadeStyle = {
  wall: "#d8c7ae",
  glass: "#fff0d0",
  lit: ["#fff6e2", "#ffe9bf", "#fffaf0"],
  litRatio: 0.92,
  glow: 1.25,
  roughness: 0.5,
  metalness: 0,
};

/**
 * The tower's lighting designs, which it changes for the season and for occasions:
 * - landmark: the classic orange Landmark Light.
 * - veil: the Diamond Veil, white steel ringed with seventeen levels of coloured light.
 * - sakura: pink, as in spring.
 * `lum` is how strongly the floodlights reach a beam, `y` its height.
 */
const LIGHTINGS = ["landmark", "veil", "sakura"] as const;
type Lighting = (typeof LIGHTINGS)[number];

const VEIL_LEVELS = 17;
const hue = new THREE.Color();

function beamColor(lighting: Lighting, lum: number, y: number, out: THREE.Color) {
  if (lighting === "landmark") return out.setRGB(1.0 * lum, 0.27 * lum, 0.045 * lum);
  if (lighting === "sakura") {
    // Pink up to the main deck, paling toward white above it.
    const pale = THREE.MathUtils.smoothstep(y, MAIN_DECK * 0.6, TOP_DECK);
    return out.setRGB(1.0 * lum, (0.36 + 0.45 * pale) * lum, (0.62 + 0.25 * pale) * lum);
  }
  const level = Math.floor((Math.min(y, TOP_DECK) / TOP_DECK) * VEIL_LEVELS);
  if (level % 2) return out.setRGB(0.78 * lum, 0.88 * lum, 1.0 * lum);
  hue.setHSL(level / VEIL_LEVELS, 1, 0.5);
  return out.setRGB(hue.r * lum * 1.25, hue.g * lum * 1.25, hue.b * lum * 1.25);
}

/** The colour of the haze each design lights around the tower. */
const HAZE: Record<Lighting, [string, string]> = {
  landmark: ["#ff4a12", "#ff9050"],
  veil: ["#6f8cff", "#d8e4ff"],
  sakura: ["#ff5aa8", "#ffc0dc"],
};

/**
 * Tokyo Tower at full scale (333 m), lit for the night: a glowing lattice, built member by
 * member so it reads as steelwork from right underneath. Tap it to change its lighting.
 */
function TokyoTower() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const beams = useMemo(() => buildTower(), []);
  // How brightly the floodlights reach each beam, and how high it is.
  const lit = useMemo(() => {
    // The side facing the court, in the tower's own frame, catches a little more of the picture's light.
    const toCourt = new THREE.Vector3(-TOWER[0], 0, -TOWER[2]).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -TOWER_TURN);
    const mid = new THREE.Vector3();
    return beams.map((beam) => {
      mid.copy(beam.a).add(beam.b).multiplyScalar(0.5);
      const facing = THREE.MathUtils.clamp(mid.dot(toCourt) / Math.max(frameHalf(mid.y), 1), -1, 1);
      // Floodlights sit at each level and shine upward, so the glow is strongest low on the tower.
      const fall = 1.15 - 0.3 * Math.min(mid.y / TOP_DECK, 1);
      return { lum: beam.lum * fall * (0.72 + 0.28 * facing) * 1.05, y: mid.y };
    });
  }, [beams]);

  const [lighting, setLighting] = useState<Lighting>("landmark");
  const tap = useTaps(1, () => setLighting((l) => LIGHTINGS[(LIGHTINGS.indexOf(l) + 1) % LIGHTINGS.length]));
  // The colours on the beams now, and the change under way: from what, and since when.
  const fade = useRef<{ from: Float32Array; to: Float32Array; start: number } | null>(null);
  const current = useRef<Float32Array | null>(null);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    const mid = new THREE.Vector3();
    beams.forEach((beam, i) => {
      mid.copy(beam.a).add(beam.b).multiplyScalar(0.5);
      dummy.position.copy(mid);
      dummy.lookAt(beam.b);
      dummy.scale.set(beam.thick, beam.thick, beam.a.distanceTo(beam.b));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [beams]);

  // Work out the new design's colours, and fade to them.
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const color = new THREE.Color();
    const to = new Float32Array(lit.length * 3);
    lit.forEach(({ lum, y }, i) => {
      beamColor(lighting, lum, y, color);
      to.set([color.r, color.g, color.b], i * 3);
    });
    if (!current.current) {
      // The first time, straight on.
      current.current = to.slice();
      lit.forEach((_, i) => m.setColorAt(i, color.fromArray(to, i * 3)));
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      return;
    }
    fade.current = { from: current.current.slice(), to, start: performance.now() / 1000 };
  }, [lighting, lit]);

  useFrame(() => {
    const m = mesh.current;
    const f = fade.current;
    const now = current.current;
    if (!m || !f || !now) return;
    // A sweep up the tower: low beams change first, the mast last.
    const t = performance.now() / 1000 - f.start;
    const color = new THREE.Color();
    let done = true;
    lit.forEach(({ y }, i) => {
      const k = THREE.MathUtils.clamp((t - (y / HEIGHT) * 0.8) / 0.5, 0, 1);
      if (k < 1) done = false;
      for (let c = 0; c < 3; c++) now[i * 3 + c] = f.from[i * 3 + c] + (f.to[i * 3 + c] - f.from[i * 3 + c]) * k;
      m.setColorAt(i, color.fromArray(now, i * 3));
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (done) fade.current = null;
  });

  const deck = frameHalf(MAIN_DECK) * 2 + 9;
  return (
    <group position={TOWER} rotation-y={TOWER_TURN}>
      <instancedMesh ref={mesh} args={[undefined, undefined, beams.length]}>
        <boxGeometry args={[1, 1, 1]} />
        {/* Self-lit: at night the steel shows only by its own floodlighting. */}
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Main deck: two storeys of observation windows. */}
      <Building position={[0, MAIN_DECK - 5.5, 0]} size={[deck, 11, deck]} style={DECK_STYLE} floor={5.5} bay={1.4} seed={4} />
      <mesh position-y={MAIN_DECK - 6.3}>
        <boxGeometry args={[deck + 1.6, 1.2, deck + 1.6]} />
        <meshBasicMaterial color={[1.5, 0.5, 0.1]} toneMapped={false} />
      </mesh>
      <mesh position-y={MAIN_DECK + 6}>
        <boxGeometry args={[deck + 1, 0.9, deck + 1]} />
        <meshBasicMaterial color={[1.3, 1.05, 0.75]} toneMapped={false} />
      </mesh>

      {/* Top deck */}
      <mesh position-y={TOP_DECK + 0.5} rotation-y={Math.PI / 8}>
        <cylinderGeometry args={[7.2, 6.2, 8, 8]} />
        <meshBasicMaterial color={[1.3, 1.05, 0.75]} toneMapped={false} />
      </mesh>
      <mesh position-y={(308 + HEIGHT) / 2}>
        <cylinderGeometry args={[0.35, 0.8, HEIGHT - 308, 8]} />
        <meshBasicMaterial color={[1.2, 0.35, 0.07]} toneMapped={false} />
      </mesh>

      <WarningLights deck={deck} />

      {/* The building that fills the space between the legs. */}
      <Building position={[0, 0, 0]} size={[46, 21, 46]} style={NIGHT_OFFICE} seed={8} />

      {/* Haze lit by the tower, which is what makes it seem to glow from a distance. */}
      <Glow position={[0, 80, 0]} size={210} color={HAZE[lighting][0]} opacity={0.07} />
      <Glow position={[0, MAIN_DECK, 0]} size={90} color={HAZE[lighting][1]} opacity={0.08} />

      {/* Tap anywhere on the tower to change its lighting. */}
      <TapTarget position={[0, HEIGHT / 2, 0]} size={[70, HEIGHT, 70]} onClick={tap} />
    </group>
  );
}

const NIGHT_OFFICE: FacadeStyle = {
  wall: "#151924",
  glass: "#1d2433",
  lit: ["#ffe2a8", "#fff1cf", "#ffd58a", "#dfeaff"],
  litRatio: 0.24,
  glow: 0.85,
  roughness: 0.35,
  metalness: 0.5,
};

const NIGHT_CITY: FacadeStyle = { ...NIGHT_OFFICE, litRatio: 0.2, glow: 0.8, roughness: 0.6, metalness: 0.2 };

/** Neighbouring high-rises: [x, z, width, height, depth, turn]. */
const TOWERS: [number, number, number, number, number, number][] = [
  [42, -236, 44, 178, 44, 0.3],
  [128, -330, 52, 250, 46, 0.1],
  [-205, -250, 40, 145, 40, 0.5],
  [-300, -380, 48, 205, 48, 0.2],
  [210, -180, 36, 120, 42, 0.9],
  [-260, -90, 40, 110, 36, 0.4],
  [230, 60, 44, 150, 40, 0.2],
  [-230, 150, 38, 130, 44, 0.7],
  [60, 300, 46, 170, 46, 0.5],
];

const { surroundHalfW: SW, surroundHalfL: SL } = COURT;

/** True for spots that must stay open: the court, its paths, and the camera's usual standing room. */
function clearOfCourt(x: number, z: number) {
  if (Math.abs(x) < SW + 2.4 && Math.abs(z) < SL + 2.6) return false;
  // The camera stands off the near-right corner and looks across the court.
  if (x > -6 && x < 20 && z > 6 && z < 38) return false;
  return true;
}

const clearOfTower = (x: number, z: number) => Math.hypot(x - TOWER[0], z - TOWER[2]) > 140;

// ---- people out in the park at night ----

const NIGHT_LOOKS = {
  worker: { shirt: "#2b313d", legs: "#22262e", skin: "#e2b892", sleeves: true, bag: "#1d1f24", screen: 2.2 },
  herCoat: { shirt: "#b9a385", legs: "#2c2a2e", skin: "#ecc9a6", longHair: true, sleeves: true },
  hisCoat: { shirt: "#3b4252", legs: "#4a4f58", skin: "#e2b892", sleeves: true },
  snapper: { shirt: "#e9e4da", legs: "#33363d", skin: "#ecc9a6", longHair: true, sleeves: true },
  friend: { shirt: "#7a2f3a", legs: "#2a2d33", skin: "#e2b892", sleeves: true, bag: "#cfc6b6" },
  runner: { shirt: "#d6e86a", legs: "#1f2228", skin: "#d9ac84", shorts: true, hat: "#1f2228" },
  walker: { shirt: "#5a6b55", legs: "#3a3e45", skin: "#d9ac84", hair: "#8e8e8a", sleeves: true },
} satisfies Record<string, Look>;

const COUPLE_WALK: [number, number, number][] = [
  [-34, 0, -21],
  [-12, 0, -23.5],
  [8, 0, -22.5],
  [28, 0, -20],
];
const RUN_LOOP: [number, number, number][] = [
  [-44, 0, -31],
  [0, 0, -35],
  [44, 0, -31],
  [47, 0, -44],
  [0, 0, -49],
  [-47, 0, -44],
];
const DOG_WALK: [number, number, number][] = [
  [19, 0, -2],
  [19.5, 0, -14],
  [17, 0, -32],
];

/** A few people out late: a couple strolling, a runner, a dog walk, a photo of the tower, someone on a bench. */
function TokyoPeople() {
  const L = NIGHT_LOOKS;
  const snap: [number, number, number] = [-15, 0, -29];
  return (
    <group>
      <OnBench position={[-SW - 1.1, 0, -3.4]} rotationY={Math.PI / 2} people={[{ look: L.worker, x: -0.4, activity: "phone" }]} />
      <Stroll points={COUPLE_WALK} speed={0.8} offset={6} pause={8} members={[{ side: -0.32, look: L.hisCoat }, { side: 0.32, look: L.herCoat }]} />
      <Stroll points={RUN_LOOP} loop speed={2.6} offset={0} activity="jog" members={[{ side: 0, look: L.runner }]} />
      <Stroll points={DOG_WALK} speed={0.9} offset={20} pause={6} members={[{ side: 0, look: L.walker }, { side: 0.8, dog: "#e8e0d0" }]} />
      <Person position={snap} facing={toward(snap, TOWER)} look={L.snapper} activity="photo" seed={2} />
      <Person position={[snap[0] + 0.8, 0, snap[2] + 0.5]} facing={toward(snap, TOWER) + 0.5} look={L.friend} activity="stand" seed={6} />
    </group>
  );
}

/** The garden lanterns around the court, as [x, z]. */
const LANTERNS: [number, number][] = [
  [-SW - 1.9, -11.2],
  [-SW - 1.9, -0.6],
  [-SW - 1.9, 7.5],
  [SW + 1.9, -9.5],
  [SW + 1.9, -2],
  [-2.5, -SL - 2],
  [3.2, -SL - 2],
];
const LANTERN_GLOWS: [number, number, number][] = LANTERNS.map(([x, z]) => [x, 0.6, z]);

/** Just in front of and under each floodlight head, where moths gather. */
const FLOOD_HEADS: [number, number, number][] = [-1, 1].flatMap((sx) => [-1, 1].map((sz): [number, number, number] => [sx * (SW + 0.7), 8.6, sz * (SL + 0.7)]));

/** Shiba Park at night: pines and ginkgos around a floodlit court, with the tower over the trees. */
export function TokyoScene() {
  const lawn = useMemo(() => mottledTexture("#16241b", "#22382a", "#0d1611", 260, 4), []);
  const path = useMemo(() => pavingTexture("#3d4144", "#2a2d30", 9, 14, 6), []);

  const pines = useMemo(
    () => [
      // A stand of old pines to the left, as in the park.
      { x: -12.5, z: -4.5, s: 1.0, r: 0.4 },
      { x: -16, z: 4.5, s: 1.15, r: 2.1 },
      { x: -12, z: 12, s: 0.9, r: 4.0 },
      { x: -19, z: -13, s: 1.2, r: 1.2 },
      { x: -10.5, z: -17.5, s: 0.95, r: 5.2 },
      ...scatter(21, 38, { x: [-70, 70], z: [-75, 40] }, (x, z) => clearOfCourt(x, z) && Math.hypot(x, z) > 22, [0.8, 1.25]),
    ],
    [],
  );
  const ginkgos = useMemo(
    () => [
      { x: 9.5, z: -14, s: 0.9, r: 0.3 },
      { x: 14.5, z: -8.5, s: 1.05, r: 1.9 },
      { x: 3.5, z: -17.5, s: 0.95, r: 3.3 },
      { x: 12, z: 1.5, s: 0.85, r: 2.6 },
      ...scatter(22, 22, { x: [-60, 60], z: [-65, 30] }, (x, z) => clearOfCourt(x, z) && Math.hypot(x, z) > 17, [0.85, 1.3]),
    ],
    [],
  );
  const shrubs = useMemo(
    () => scatter(23, 60, { x: [-22, 22], z: [-24, 22] }, (x, z) => clearOfCourt(x, z) && !(Math.abs(x) < SW + 3.6 && Math.abs(z) < SL + 3.8), [0.8, 1.5]),
    [],
  );

  return (
    <group>
      {/* Park lawn, out to where the city takes over. */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.04} receiveShadow>
        <circleGeometry args={[6000, 48]} />
        <Surface surface="grass" metres={12000} map={lawn} roughness={1} {...layerOffset(LAYER.ground)} />
      </mesh>
      {/* Paved apron around the court and the path leading to it. */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.015} receiveShadow>
        <planeGeometry args={[(SW + 2.2) * 2, (SL + 2.4) * 2]} />
        <Surface surface="stone" metres={[(SW + 2.2) * 2, (SL + 2.4) * 2]} detail={0.4} map={path} roughness={0.75} {...layerOffset(LAYER.path)} />
      </mesh>
      {/* Runs under the apron's edge, so it sits just below it in the stack. */}
      <mesh rotation-x={-Math.PI / 2} position={[14, -0.02, 15]} receiveShadow>
        <planeGeometry args={[18, 3]} />
        <meshStandardMaterial color="#35393c" roughness={0.8} {...layerOffset(LAYER.path - 0.5)} />
      </mesh>

      {[
        [-SW - 1, 0, -SL - 1],
        [SW + 1, 0, -SL - 1],
        [-SW - 1, 0, SL + 1],
        [SW + 1, 0, SL + 1],
      ].map((p, i) => (
        <FloodLight key={i} position={p as [number, number, number]} aim={[0, 0, p[2] * 0.3]} beam={85} />
      ))}

      {/* Outside the far-left corner: vending machines and a bench, lit by their own glow. */}
      <VendingMachine position={[-SW - 1.25, 0, -6.2]} rotationY={Math.PI / 2} seed={3} />
      <VendingMachine position={[-SW - 1.25, 0, -7.35]} rotationY={Math.PI / 2} seed={7} body="#c8ccd2" />
      <Bench position={[-SW - 1.1, 0, -3.4]} rotationY={Math.PI / 2} />
      <Bench position={[SW + 1.1, 0, 3]} rotationY={-Math.PI / 2} />
      {LANTERNS.map(([x, z]) => (
        <Lantern key={`${x},${z}`} position={[x, 0, z]} />
      ))}
      {/* Moths wheeling under the floodlight heads, and one or two at each lantern. */}
      <LampBugs lights={FLOOD_HEADS} each={7} reach={1.1} />
      <LampBugs lights={LANTERN_GLOWS} each={2} reach={0.35} />

      <TokyoPeople />

      <Plants kind="pine" items={pines} glow={{ color: "#22381f", intensity: 0.12 }} />
      <Plants kind="ginkgo" items={ginkgos} glow={{ color: "#8a5e08", intensity: 0.3 }} />
      <Plants kind="shrub" items={shrubs} glow={{ color: "#1d3a1c", intensity: 0.15 }} />

      <TokyoTower />
      {TOWERS.map(([x, z, w, h, d, turn], i) => (
        <Building key={i} position={[x, 0, z]} size={[w, h, d]} rotationY={turn} style={NIGHT_OFFICE} seed={30 + i} bay={2.2} />
      ))}
      <City
        seed={3}
        count={900}
        inner={300}
        outer={3400}
        minHeight={14}
        maxHeight={150}
        style={NIGHT_CITY}
        keep={clearOfTower}
      />
    </group>
  );
}
