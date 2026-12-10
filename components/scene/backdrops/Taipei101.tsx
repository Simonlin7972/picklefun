"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TapTarget, useTaps } from "../props/eggs";
import { Fireworks, SPARK, type Rgb, type Shell, type Show } from "../props/fireworks";
import { Glow } from "../props/furniture";
import { rng } from "../textures";
import { GRID_TURN, TOWER } from "./xinyiMap";

type Tier = { w0: number; w1: number; y0: number; y1: number };

/**
 * The tower's floor plan at half-width `a`, as a loop from the +x face toward +z: a square whose
 * corners step in twice, the "double notch" that runs up every corner of Taipei 101.
 */
function outline(a: number): [number, number][] {
  const b = a * 0.7;
  const m = a * 0.86;
  const quarter: [number, number][] = [
    [a, -b],
    [a, b],
    [m, b],
    [m, m],
    [b, m],
  ];
  const out: [number, number][] = [];
  for (let q = 0; q < 4; q++) {
    for (const p of quarter) {
      let [x, z] = p;
      for (let k = 0; k < q; k++) [x, z] = [-z, x];
      out.push([x, z]);
    }
  }
  return out;
}

/**
 * Stacked tiers of that plan, each tapering from width `w0` at `y0` to `w1` at `y1`, with a lid.
 * Each wall maps the texture once across a face and from bottom to top of its tier; the lids take
 * the texture's colour at `lidV`, so they can be kept dark.
 */
function tierGeometry(tiers: Tier[], lidV = 0.98) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const push = (x: number, y: number, z: number, u: number, v: number) => {
    positions.push(x, y, z);
    uvs.push(u, v);
  };
  for (const t of tiers) {
    const lo = outline(t.w0 / 2);
    const hi = outline(t.w1 / 2);
    // Distance round the plan, in face widths, so the notches take only a narrow strip of the texture.
    const face = t.w0 * 0.7;
    const along = [0];
    for (let i = 1; i <= lo.length; i++) {
      const p = lo[i - 1];
      const q = lo[i % lo.length];
      along.push(along[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]) / face);
    }
    const n = lo.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ui = along[i];
      const uj = along[i + 1];
      push(lo[j][0], t.y0, lo[j][1], uj, 0);
      push(lo[i][0], t.y0, lo[i][1], ui, 0);
      push(hi[i][0], t.y1, hi[i][1], ui, 1);
      push(lo[j][0], t.y0, lo[j][1], uj, 0);
      push(hi[i][0], t.y1, hi[i][1], ui, 1);
      push(hi[j][0], t.y1, hi[j][1], uj, 1);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      push(0, t.y1, 0, 0.5, lidV);
      push(hi[j][0], t.y1, hi[j][1], 0.5, lidV);
      push(hi[i][0], t.y1, hi[i][1], 0.5, lidV);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * One stretch of the tower's glass skin, as a colour map and a map of what shines.
 * The curtain wall is blue-green glass between fine mullions, a spandrel at every floor. At night
 * floodlights on each ledge wash the glass above them, brightest at the foot and fading upward;
 * a few office windows are still lit.
 */
function skinTexture(o: {
  floors: number;
  cols: number;
  glass: string;
  mullion: string;
  wash: number;
  fall: number;
  floor: number;
  light: string;
  windows: number;
  seed: number;
}) {
  const W = 256;
  const H = Math.max(128, o.floors * 24);
  const make = () => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    return { canvas, ctx: canvas.getContext("2d")! };
  };
  const face = make();
  const glow = make();
  const rand = rng(o.seed);
  const col = W / o.cols;
  const row = H / o.floors;

  face.ctx.fillStyle = o.glass;
  face.ctx.fillRect(0, 0, W, H);
  // Darker toward the top of the stretch, in the shadow of the ledge above.
  const shade = face.ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, "rgba(0,0,0,0.35)");
  shade.addColorStop(0.5, "rgba(0,0,0,0.08)");
  shade.addColorStop(1, "rgba(0,0,0,0)");
  face.ctx.fillStyle = shade;
  face.ctx.fillRect(0, 0, W, H);
  face.ctx.fillStyle = o.mullion;
  for (let c = 0; c <= o.cols; c++) face.ctx.fillRect(Math.round(c * col) - 1, 0, 2, H);
  for (let r = 0; r <= o.floors; r++) face.ctx.fillRect(0, Math.round(r * row) - 2, W, 4);

  glow.ctx.fillStyle = "#000";
  glow.ctx.fillRect(0, 0, W, H);
  // The wash of the floodlights: canvas y runs down, so the foot of the stretch is at the bottom.
  const wash = glow.ctx.createLinearGradient(0, H, 0, 0);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const a = o.floor + o.wash * Math.exp(-t * o.fall);
    wash.addColorStop(t, `rgba(255,255,255,${Math.min(a, 1).toFixed(3)})`);
  }
  glow.ctx.globalCompositeOperation = "source-over";
  glow.ctx.fillStyle = wash;
  glow.ctx.fillRect(0, 0, W, H);
  // Tint the wash, then take the mullions back out of it.
  glow.ctx.globalCompositeOperation = "multiply";
  glow.ctx.fillStyle = o.light;
  glow.ctx.fillRect(0, 0, W, H);
  glow.ctx.globalCompositeOperation = "source-over";
  glow.ctx.fillStyle = "rgba(0,0,0,0.75)";
  for (let c = 0; c <= o.cols; c++) glow.ctx.fillRect(Math.round(c * col) - 1, 0, 2, H);
  for (let r = 0; r <= o.floors; r++) glow.ctx.fillRect(0, Math.round(r * row) - 2, W, 4);
  // A few offices still at work.
  const warm = ["#ffe3b0", "#fff2d6", "#ffd596"];
  for (let r = 0; r < o.floors; r++) {
    for (let c = 0; c < o.cols; c++) {
      if (rand() > o.windows) continue;
      const span = 1 + Math.floor(rand() * 2);
      glow.ctx.globalAlpha = 0.45 + rand() * 0.4;
      glow.ctx.fillStyle = warm[Math.floor(rand() * warm.length)];
      glow.ctx.fillRect(Math.round(c * col) + 1, Math.round(r * row) + 2, Math.round(col * span) - 2, Math.round(row) - 4);
    }
  }
  glow.ctx.globalAlpha = 1;

  const finish = (canvas: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  };
  return { map: finish(face.canvas), lights: finish(glow.canvas) };
}

/** A thin bar between two points, for the strips of light up the crown and the spire's ribs. */
function bar(a: THREE.Vector3, b: THREE.Vector3, thick: number) {
  const g = new THREE.BoxGeometry(thick, a.distanceTo(b), thick);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q);
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

/** A soft upright oval of light, for the glow the tower throws into the night air around it. */
function plumeTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Heights in metres, after the real tower: a 26-storey base, eight 8-storey modules, the crown, the spire. */
const BASE_TOP = 112;
const MODULE = 33.6;
const MODULES = 8;
const SHAFT_TOP = BASE_TOP + MODULE * MODULES;
const BASE_W: [number, number] = [62, 50];
const MODULE_W: [number, number] = [45, 54];
const CROWN: Tier[] = [
  { w0: 31, w1: 35, y0: SHAFT_TOP, y1: SHAFT_TOP + 15 },
  { w0: 27, w1: 24.5, y0: SHAFT_TOP + 15, y1: SHAFT_TOP + 44 },
  { w0: 19, w1: 15, y0: SHAFT_TOP + 44, y1: SHAFT_TOP + 56 },
];
const SPIRE_FOOT = SHAFT_TOP + 56;
const SPIRE_TOP = 508;

function build() {
  const base = tierGeometry([{ w0: BASE_W[0], w1: BASE_W[1], y0: 0, y1: BASE_TOP }]);
  const modules: Tier[] = [];
  for (let i = 0; i < MODULES; i++) {
    const y = BASE_TOP + i * MODULE;
    modules.push({ w0: MODULE_W[0], w1: MODULE_W[1], y0: y, y1: y + MODULE });
  }
  const shaft = tierGeometry(modules);
  const crown = tierGeometry(CROWN, 0.5);

  // The floodlights along every ledge: a bright line just out from the foot of the glass above,
  // and a lamp at each notched corner, as in photographs of the tower at night.
  const ledges: Tier[] = [{ w0: MODULE_W[0] + 1.2, w1: MODULE_W[0] + 1.2, y0: BASE_TOP, y1: BASE_TOP + 0.6 }];
  for (let i = 1; i < MODULES; i++) {
    const y = BASE_TOP + i * MODULE;
    ledges.push({ w0: MODULE_W[0] + 1.2, w1: MODULE_W[0] + 1.2, y0: y, y1: y + 0.6 });
  }
  ledges.push({ w0: CROWN[0].w0 + 1, w1: CROWN[0].w0 + 1, y0: SHAFT_TOP, y1: SHAFT_TOP + 0.5 });
  const lines = tierGeometry(ledges, 0.5);
  const lamps: THREE.BufferGeometry[] = [];
  for (let i = 0; i < MODULES; i++) {
    const y = BASE_TOP + i * MODULE + 1.2;
    const m = (MODULE_W[0] / 2) * 0.86 + 0.9;
    for (const [sx, sz] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      lamps.push(new THREE.SphereGeometry(1.1, 8, 6).translate(sx * m, y, sz * m));
    }
  }
  // Strips of light up the crown's four faces.
  const strips: THREE.BufferGeometry[] = [];
  const c = CROWN[1];
  for (let q = 0; q < 4; q++) {
    for (const s of [-0.45, 0.45]) {
      const a = new THREE.Vector3(c.w0 / 2 + 0.3, c.y0 + 1, s * c.w0 * 0.7);
      const b = new THREE.Vector3(c.w1 / 2 + 0.3, c.y1 - 1, s * c.w1 * 0.7);
      const g = bar(a, b, 0.7);
      g.rotateY((q * Math.PI) / 2);
      strips.push(g);
    }
  }
  // The ledge lines come unindexed, so the rest must be too before they merge.
  const loose = [...lamps, ...strips].map((g) => g.toNonIndexed());
  const glowing = mergeGeometries([lines, ...loose]);
  loose.forEach((g) => g.dispose());
  lamps.forEach((g) => g.dispose());
  strips.forEach((g) => g.dispose());
  lines.dispose();

  return { base, shaft, crown, glowing };
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const PALETTE: Rgb[] = [SPARK.red, SPARK.gold, SPARK.green, SPARK.blue, SPARK.purple, SPARK.cyan, SPARK.pink, SPARK.silver];
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

/** When the countdown on the tower reaches zero and the show begins, in seconds after the taps. */
const ZERO = 3.1;
/** How long the whole show lasts, countdown included. */
const SHOW_LENGTH = 26;

/**
 * New Year's Eve at Taipei 101: after a countdown on the tower, fireworks shoot out of the
 * sides of every module at once, climb the tower in waves, burst in the air either side of
 * it, and end in a finale with gold willows pouring from the crown, as they do every year.
 */
function newYearShow(): Show {
  const shells: Shell[] = [];
  const faces: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const fromSide = (module: number, [fx, fz]: [number, number], at: number, color: Rgb) => {
    const y = BASE_TOP + module * MODULE + 5;
    const half = MODULE_W[1] / 2;
    const out = rand(45, 75);
    const slide = rand(-18, 18);
    shells.push({
      at,
      from: [fx * half, y, fz * half],
      to: [fx * (half + out) + fz * slide, y + rand(12, 30), fz * (half + out) + fx * slide],
      rise: 0.55,
      kind: Math.random() < 0.25 ? "ring" : "peony",
      color,
      speed: rand(38, 50),
      stars: 70,
    });
  };
  // Zero: every module fires out of all four faces at once, from the bottom up.
  for (let m = 0; m < MODULES; m++) {
    const color = pick();
    for (const f of faces) fromSide(m, f, ZERO - 0.55 + m * 0.06, color);
  }
  // Then waves running up the tower, three times over.
  for (let lap = 0; lap < 3; lap++) {
    for (let m = 0; m < MODULES; m++) {
      const color = pick();
      const at = ZERO + 1.6 + lap * 4.2 + m * 0.42;
      fromSide(m, faces[(m + lap) % 4], at, color);
      fromSide(m, faces[(m + lap + 2) % 4], at, color);
    }
  }
  // Big shells in the air on either side of the tower.
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? 1 : -1;
    const from: [number, number, number] = [side * rand(90, 190), 0, rand(-80, 80)];
    const kinds: Shell["kind"][] = ["peony", "ring", "crackle", "peony"];
    shells.push({
      at: ZERO + 1.2 + i * 0.6,
      from,
      to: [from[0] + side * rand(0, 40), rand(240, 430), from[2] + rand(-30, 30)],
      rise: 2.1,
      kind: kinds[i % kinds.length],
      color: pick(),
      color2: Math.random() < 0.4 ? pick() : undefined,
      speed: rand(55, 70),
    });
  }
  // The finale: a barrage round the top half, and gold willows hanging from the crown.
  for (let i = 0; i < 24; i++) {
    const a = rand(0, Math.PI * 2);
    const r = rand(60, 170);
    shells.push({
      at: ZERO + 15.5 + i * 0.16,
      from: [Math.cos(a) * 30, rand(200, SHAFT_TOP), Math.sin(a) * 30],
      to: [Math.cos(a) * r, rand(300, 470), Math.sin(a) * r],
      rise: 1.1,
      kind: i % 5 === 0 ? "crackle" : "peony",
      color: pick(),
      color2: pick(),
      speed: rand(45, 62),
    });
  }
  for (const [fx, fz] of faces) {
    shells.push({
      at: ZERO + 19.5,
      from: [fx * 18, SHAFT_TOP + 20, fz * 18],
      to: [fx * 40, SHAFT_TOP + 60, fz * 40],
      rise: 0.8,
      kind: "willow",
      color: SPARK.gold,
      speed: 26,
    });
  }
  return { shells };
}

/**
 * The countdown lit up on the tower's face toward the court: 3, 2, 1, then the new year,
 * fading once the show is under way.
 */
function Countdown({ start, year, at, clock }: { start: number; year: number; at: [number, number, number]; clock: THREE.Clock }) {
  const sprite = useRef<THREE.Sprite>(null);
  const shown = useRef("");
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  useEffect(() => () => map.dispose(), [map]);

  useFrame(() => {
    const s = sprite.current;
    if (!s) return;
    const t = clock.elapsedTime - start;
    const label = t < 0 ? "" : t < ZERO ? String(3 - Math.floor((t / ZERO) * 3)) : t < 17 ? String(year) : "";
    const m = s.material;
    m.opacity = t < ZERO ? 1 - (((t / ZERO) * 3) % 1) * 0.5 : THREE.MathUtils.clamp((17 - t) / 2, 0, 1);
    if (label === shown.current || !m.map) return;
    shown.current = label;
    const canvas = m.map.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `700 ${label.length > 1 ? 150 : 220}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#7fe8ff";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 8);
    m.map.needsUpdate = true;
  });

  return (
    <sprite ref={sprite} position={at} scale={[label3dWidth, label3dWidth / 2, 1]} renderOrder={6}>
      <spriteMaterial map={map} color={[3, 3.4, 3.6]} transparent depthWrite={false} toneMapped={false} fog={false} />
    </sprite>
  );
}

const label3dWidth = 140;

/** Taipei 101 at full scale, 508 m to the tip of the spire, lit for the evening. */
export function Taipei101() {
  const geo = useMemo(() => build(), []);

  // The New Year's Eve show, for anyone who taps the tower three times.
  const clock = useThree((state) => state.clock);
  const [party, setParty] = useState<{ show: Show; start: number; year: number } | null>(null);
  const tap = useTaps(3, () => {
    if (party && clock.elapsedTime - party.start < SHOW_LENGTH) return;
    const now = new Date();
    // Late in the year the countdown is to the year ahead.
    const year = now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear();
    setParty({ show: newYearShow(), start: clock.elapsedTime, year });
  });
  // The face toward the court, in the tower's own frame, for the countdown.
  const countdownAt = useMemo(() => {
    const toCourt = new THREE.Vector3(-TOWER[0], 0, -TOWER[2]).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -GRID_TURN);
    return toCourt
      .multiplyScalar(34)
      .setY(BASE_TOP + MODULE * 4.5)
      .toArray() as [number, number, number];
  }, []);
  const plume = useMemo(() => plumeTexture(), []);
  useEffect(() => () => plume.dispose(), [plume]);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const skins = useMemo(() => {
    const shaft = skinTexture({
      floors: 8,
      cols: 22,
      glass: "#2f736e",
      mullion: "#1b3f3d",
      wash: 1,
      fall: 1.9,
      floor: 0.1,
      light: "#c4f3ff",
      windows: 0.02,
      seed: 101,
    });
    const base = skinTexture({
      floors: 26,
      cols: 26,
      glass: "#26514f",
      mullion: "#13292a",
      wash: 0.5,
      fall: 7,
      floor: 0.06,
      light: "#b8ecff",
      windows: 0.035,
      seed: 102,
    });
    const crown = skinTexture({
      floors: 6,
      cols: 14,
      glass: "#2c5f7a",
      mullion: "#183447",
      wash: 0.9,
      fall: 1.4,
      floor: 0.35,
      light: "#7fb6ff",
      windows: 0,
      seed: 103,
    });
    // The crown's faces carry one width of texture each; the shaft and base repeat theirs per face too.
    return { shaft, base, crown };
  }, []);
  useEffect(
    () => () =>
      Object.values(skins).forEach((s) => {
        s.map.dispose();
        s.lights.dispose();
      }),
    [skins],
  );
  const materials = useMemo(() => {
    const glass = (s: { map: THREE.Texture; lights: THREE.Texture }, glow: number) =>
      new THREE.MeshStandardMaterial({ map: s.map, emissiveMap: s.lights, emissive: "#ffffff", emissiveIntensity: glow, roughness: 0.22, metalness: 0.55 });
    return {
      shaft: glass(skins.shaft, 2.1),
      base: glass(skins.base, 1.4),
      crown: glass(skins.crown, 2.4),
    };
  }, [skins]);
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  // The medallions near the top of the base, one centred on each face, glowing white at night.
  const coinY = BASE_TOP - 12;
  const coinOut = BASE_W[0] / 2 + ((BASE_W[1] - BASE_W[0]) / 2) * (coinY / BASE_TOP) + 0.4;
  const tilt = Math.atan2((BASE_W[0] - BASE_W[1]) / 2, BASE_TOP);

  return (
    <group position={TOWER} rotation-y={GRID_TURN}>
      <mesh geometry={geo.base} material={materials.base} />
      <mesh geometry={geo.shaft} material={materials.shaft} />
      <mesh geometry={geo.crown} material={materials.crown} />
      <mesh geometry={geo.glowing}>
        <meshBasicMaterial color={[3, 3.5, 3.6]} toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation-y={(i * Math.PI) / 2}>
          <group position={[0, coinY, coinOut]} rotation-x={-tilt}>
            <mesh>
              <torusGeometry args={[5.4, 0.7, 8, 32]} />
              <meshStandardMaterial color="#b9c3c6" roughness={0.3} metalness={0.85} />
            </mesh>
            <mesh position-z={-0.1}>
              <circleGeometry args={[5, 32]} />
              <meshBasicMaterial color={[1.7, 1.85, 1.9]} toneMapped={false} />
            </mesh>
            {/* The square hole of an old copper coin. */}
            <mesh position-z={0.05}>
              <planeGeometry args={[2.6, 2.6]} />
              <meshStandardMaterial color="#1d2a2c" roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}
      {/* The spire: a plinth, a tapering mast with lit rings, and a beacon at the tip. */}
      <mesh position-y={SPIRE_FOOT + 4}>
        <boxGeometry args={[9, 8, 9]} />
        <meshStandardMaterial color="#c8d0d4" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position-y={(SPIRE_FOOT + 8 + SPIRE_TOP) / 2}>
        <cylinderGeometry args={[0.7, 2.8, SPIRE_TOP - SPIRE_FOOT - 8, 10]} />
        <meshStandardMaterial color="#d6dde0" roughness={0.3} metalness={0.7} emissive="#ffe8c0" emissiveIntensity={0.45} />
      </mesh>
      {[0.12, 0.3, 0.48, 0.66].map((t) => {
        const y = SPIRE_FOOT + 8 + (SPIRE_TOP - SPIRE_FOOT - 8) * t;
        const r = 2.8 - 2.1 * t + 0.5;
        return (
          <mesh key={t} position-y={y}>
            <cylinderGeometry args={[r, r, 1.4, 10]} />
            <meshBasicMaterial color={[2.6, 2.2, 1.5]} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh position-y={SPIRE_TOP}>
        <sphereGeometry args={[1.4, 10, 8]} />
        <meshBasicMaterial color={[4, 3.2, 1.6]} toneMapped={false} />
      </mesh>
      <Glow position={[0, SPIRE_TOP, 0]} size={30} color="#ffd9a0" opacity={0.7} />
      <TapTarget position={[0, SPIRE_TOP / 2, 0]} size={[64, SPIRE_TOP, 64]} onClick={tap} />
      <Fireworks show={party?.show ?? null} />
      {party && <Countdown key={party.start} start={party.start} year={party.year} at={countdownAt} clock={clock} />}
      {/* The shopping mall at its foot, to the north and east of the tower. */}
      <mesh position={[62, 20, -48]}>
        <boxGeometry args={[110, 40, 120]} />
        <meshStandardMaterial color="#3a4a4e" roughness={0.6} metalness={0.3} emissive="#ffcf8a" emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[62, 40.3, -48]}>
        <boxGeometry args={[111, 0.8, 121]} />
        <meshBasicMaterial color={[1.6, 1.3, 0.9]} toneMapped={false} />
      </mesh>
      {/* The air around each module lit by the floodlights on its ledge, brightest at the foot.
          Each glow sits on the tower's axis, so the tower hides its middle and only the halo
          beyond the silhouette shows. */}
      {Array.from({ length: MODULES }, (_, i) => (
        <sprite key={i} position={[0, BASE_TOP + i * MODULE + MODULE * 0.38, 0]} scale={[MODULE_W[1] * 2.1, MODULE * 1.7, 1]} renderOrder={2}>
          <spriteMaterial
            map={plume}
            color="#8fe9ff"
            opacity={0.3}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
            fog={false}
          />
        </sprite>
      ))}
      {/* The light the tower throws into the night air: a tall glow hugging it, a wider faint one, and the crown's blue. */}
      <sprite position={[0, BASE_TOP + 130, 0]} scale={[150, 460, 1]} renderOrder={3}>
        <spriteMaterial
          map={plume}
          color="#7fe2ff"
          opacity={0.16}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <sprite position={[0, BASE_TOP + 160, 0]} scale={[460, 680, 1]} renderOrder={3}>
        <spriteMaterial
          map={plume}
          color="#5fb8ff"
          opacity={0.09}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <Glow position={[0, SHAFT_TOP + 30, 0]} size={150} color="#6fa8ff" opacity={0.3} />
    </group>
  );
}
