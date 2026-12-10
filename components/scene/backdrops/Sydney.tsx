"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MeshReflectorMaterial, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { QUALITY, useQuality } from "@/lib/quality";
import { SCENES } from "@/lib/scenes";
import { LAYER, layerOffset } from "../layers";
import { tickWind, withBillow } from "../materials/wind";
import { Bench, GlobeLamp, Lattice, type Beam, type FacadeStyle } from "../props/furniture";
import { Plants, scatter } from "../props/plants";
import { OnBench, Person, SEAT, Stroll, toward, type Look } from "../props/people";
import { mottledTexture, pavingTexture, plankTexture, rippleTexture, shellJointTexture, shellRibTexture, shellTileTexture } from "../textures";
import { City } from "./City";
import { Airliner, Cloudscape } from "../props/sky";
import { Steam, TapTarget, useEggHover, useTaps, Veil } from "../props/eggs";
import { Fireworks, SPARK, type Rgb, type Shell as Burst, type Show } from "../props/fireworks";
import { create } from "zustand";
import { playHorn } from "@/lib/sound";
import { Surface } from "../materials/Surface";

// The court stands on the forecourt at the south-west corner of the Opera House.
// North, toward the harbour, is -z. The sea wall runs along x = QUAY.
const QUAY = -14;
const WATER_Y = -2.4;

/** The podium the shells stand on: a block of pink granite 10 m high. */
const PODIUM = { west: 11, east: 131, south: -14, north: -200, top: 10, stairsTo: -36 };

const SHELL_LEAN = 0.4;

/**
 * One roof shell. Like the real ones, each half is a triangle cut from a sphere: its ribs
 * fan out from a foot on the podium to a ridge, and the two halves meet at the ridge in a crease.
 * Returns the tiled roof and the glass wall that closes its open end.
 * The shell opens toward +z, with its tip at z = 0 and height H.
 */
function shellGeometry(H: number) {
  const rho = H / Math.cos(SHELL_LEAN);
  const cz = rho * Math.sin(SHELL_LEAN);
  const W = 0.44 * H;
  const zB = -0.3 * H;
  // The sphere's centre sits off to the far side of the ridge, which is what makes the crease.
  const cx = (rho * rho - (zB - cz) ** 2 - W * W) / (2 * W);
  const NU = 22;
  const NS = 14;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const mouth: THREE.Vector3[][] = [[], []];

  [1, -1].forEach((side, half) => {
    const centre = new THREE.Vector3(-cx * side, 0, cz);
    const foot = new THREE.Vector3(W * side, 0, zB).sub(centre);
    const base = positions.length / 3;
    const p = new THREE.Vector3();
    const ridge = new THREE.Vector3();
    for (let iu = 0; iu <= NU; iu++) {
      // From the back of the shell, on the podium, up the ridge to the tip.
      const psi = Math.PI / 2 + (SHELL_LEAN - Math.PI / 2) * (iu / NU);
      ridge.set(0, rho * Math.cos(psi), cz - rho * Math.sin(psi)).sub(centre);
      const angle = foot.angleTo(ridge);
      for (let is = 0; is <= NS; is++) {
        const s = is / NS;
        // Along the rib from the foot to the ridge, staying on the sphere.
        p.copy(foot)
          .multiplyScalar(Math.sin((1 - s) * angle) / Math.sin(angle))
          .addScaledVector(ridge, Math.sin(s * angle) / Math.sin(angle));
        const n = p.clone().normalize();
        p.add(centre);
        positions.push(p.x, Math.max(p.y, 0), p.z);
        normals.push(n.x, n.y, n.z);
        uvs.push(iu / NU, s);
        if (iu === NU) mouth[half].push(p.clone());
      }
    }
    for (let iu = 0; iu < NU; iu++) {
      for (let is = 0; is < NS; is++) {
        const a = base + iu * (NS + 1) + is;
        const b = a + NS + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  });

  // Turn every triangle to face the way its normals point, out of the sphere, so the tiled
  // outside and the ribbed underside can be drawn as the two sides of one surface.
  const corner = (i: number) => new THREE.Vector3(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
  const normalAt = (i: number) => new THREE.Vector3(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    const face = corner(b).sub(corner(a)).cross(corner(c).sub(corner(a)));
    if (face.dot(normalAt(a).add(normalAt(b)).add(normalAt(c))) < 0) {
      index[t + 1] = c;
      index[t + 2] = b;
    }
  }

  const roof = new THREE.BufferGeometry();
  roof.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  roof.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  roof.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  roof.setIndex(index);

  // The glass wall spans the open end, set back under the roof's edge so a band of the ribbed
  // underside shows above it. Like the real ones it is folded down its middle into a shallow beak.
  const gp: number[] = [];
  const guv: number[] = [];
  const gi: number[] = [];
  const inset = 0.07 * H;
  for (let is = 0; is <= NS; is++) {
    const r = mouth[0][is];
    const l = mouth[1][is];
    const width = r.distanceTo(l);
    const fold = 0.16 * width;
    const mz = (l.z + r.z) / 2 - inset + fold;
    gp.push(l.x * 0.93, l.y * 0.96, l.z - inset, 0, ((l.y + r.y) / 2) * 0.96, mz, r.x * 0.93, r.y * 0.96, r.z - inset);
    guv.push(0, is / NS, 0.5, is / NS, 1, is / NS);
    if (is < NS) {
      const a = is * 3;
      gi.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5);
    }
  }
  const folded = new THREE.BufferGeometry();
  folded.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3));
  folded.setAttribute("uv", new THREE.Float32BufferAttribute(guv, 2));
  folded.setIndex(gi);
  // Unshared corners, so each pane is flat and the fold reads as a crease.
  const glass = folded.toNonIndexed();
  folded.dispose();
  glass.computeVertexNormals();

  // The thick edge of the shell around its open end, from one foot over the tip to the other.
  const arch = [...mouth[1]].concat([...mouth[0]].reverse().slice(1));
  const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arch), 64, 0.012 * H, 6, false);
  return { roof, glass, rim };
}

/** Bronze-tinted glazing divided by mullions, as a texture for a shell's glass wall. */
function glazingTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#9a7a58");
  g.addColorStop(0.6, "#7a5e44");
  g.addColorStop(1, "#a8875f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#1c150f";
  for (let x = 0; x < 256; x += 32) ctx.fillRect(x, 0, 3, 256);
  for (let y = 0; y < 256; y += 51) ctx.fillRect(0, y, 256, 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Light projected onto the sails, as in the Vivid Sydney festival: tap a sail to step through
 * the designs and back to plain tiles. One material for every sail, so they change together.
 */
const VIVID_DESIGNS = 4;
const useVivid = create<{ design: number; next: () => void }>((set) => ({
  design: 0,
  next: () => set((s) => ({ design: (s.design + 1) % VIVID_DESIGNS })),
}));

let vivid: THREE.ShaderMaterial | null = null;

function vividMaterial() {
  return (vivid ??= new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDesign: { value: 0 }, uLevel: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDesign;
      uniform float uLevel;
      varying vec3 vWorld;
      vec3 hsv(float h, float s, float v) {
        vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
        return v * mix(vec3(1.0), k, s);
      }
      void main() {
        vec3 p = vWorld;
        vec3 col;
        if (uDesign < 1.5) {
          // Bands of colour climbing the sails.
          col = hsv(fract(p.y * 0.025 - uTime * 0.12 + p.x * 0.004), 0.85, 1.0);
          col *= 0.55 + 0.45 * smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(p.y * 0.6 - uTime * 3.0));
        } else if (uDesign < 2.5) {
          // The sea rolling over them.
          float w = sin(p.x * 0.15 + uTime * 1.2 + 2.0 * sin(p.z * 0.1 + uTime * 0.7)) + sin(p.y * 0.25 - uTime * 1.6);
          col = mix(vec3(0.02, 0.15, 0.6), vec3(0.1, 0.9, 1.0), smoothstep(-1.2, 1.6, w));
          col += vec3(0.9) * smoothstep(1.6, 1.95, w);
        } else {
          // Confetti: dots of colour blinking on and off.
          vec3 cell = floor(p * 0.4);
          float r = fract(sin(dot(cell, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
          float on = step(0.45, fract(r * 7.0 + uTime * 0.5));
          float dot = smoothstep(0.5, 0.32, length(fract(p * 0.4) - 0.5));
          col = vec3(0.06, 0.03, 0.14) + hsv(r, 0.75, 1.0) * on * dot;
        }
        gl_FragColor = vec4(col * 1.5, uLevel * 0.88);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
    fog: false,
  }));
}

/** Runs the projection: fades the old design out and the new one in, and keeps it moving. */
function VividShow() {
  const design = useVivid((s) => s.design);
  useFrame(({ clock }, dt) => {
    const u = vividMaterial().uniforms;
    u.uTime.value = clock.elapsedTime;
    if (u.uDesign.value !== design) {
      u.uLevel.value = Math.max(0, u.uLevel.value - dt * 3);
      if (u.uLevel.value === 0) u.uDesign.value = design;
    } else {
      const target = design === 0 ? 0 : 1;
      u.uLevel.value += Math.sign(target - u.uLevel.value) * Math.min(Math.abs(target - u.uLevel.value), dt * 1.5);
    }
  });
  return null;
}

/** One shell of height H, placed with its tip at `z` along the hall, opening toward +z or -z. */
function Shell({ H, z, facing, x = 0 }: { H: number; z: number; facing: 1 | -1; x?: number }) {
  const { roof, glass, rim } = useMemo(() => shellGeometry(H), [H]);
  const tap = useTaps(1, useVivid((s) => s.next));
  const hover = useEggHover();
  const tu = Math.max(2, Math.round(H / 5));
  const tv = Math.max(2, Math.round(H / 7));
  const tiles = useMemo(() => shellTileTexture(tu, tv), [tu, tv]);
  const joints = useMemo(() => shellJointTexture(tu, tv), [tu, tv]);
  // About one rib every 2.5 m along the ridge.
  const ribs = useMemo(() => shellRibTexture(Math.max(6, Math.round(H / 2.5))), [H]);
  const glazing = useMemo(() => {
    const tex = glazingTexture();
    tex.repeat.set(Math.max(1, Math.round(H / 9)), Math.max(1, Math.round(H / 12)));
    return tex;
  }, [H]);
  useEffect(
    () => () => {
      for (const g of [roof, glass, rim]) g.dispose();
      for (const t of [tiles, joints, ribs, glazing]) t.dispose();
    },
    [roof, glass, rim, tiles, joints, ribs, glazing],
  );
  return (
    <group position={[x, 0, z]} rotation-y={facing === 1 ? 0 : Math.PI}>
      {/* Whatever is being projected onto it, and where a tap changes the design. */}
      <mesh geometry={roof} material={vividMaterial()} renderOrder={1} onClick={tap} {...hover} />
      {/* The tiled outside, its panel joints catching the light. */}
      <mesh geometry={roof} castShadow receiveShadow>
        {/* Glazed ceramic tiles: a hard glassy glaze over the body, mirroring the sky and harbour. */}
        <meshPhysicalMaterial map={tiles} bumpMap={joints} bumpScale={0.5} color="#fbf6ea" roughness={0.38} metalness={0.02} clearcoat={0.85} clearcoatRoughness={0.12} />
      </mesh>
      {/* The ribbed concrete underneath, seen above the glass. */}
      <mesh geometry={roof}>
        <meshStandardMaterial map={ribs} bumpMap={ribs} bumpScale={3} color="#e8e1d2" roughness={0.85} side={THREE.BackSide} />
      </mesh>
      <mesh geometry={rim} castShadow>
        <meshStandardMaterial color="#f1ebdd" roughness={0.45} />
      </mesh>
      {/* Bronze-tinted glass, glossy enough to mirror the sky. */}
      <mesh geometry={glass}>
        <meshStandardMaterial map={glazing} color="#c79a6a" roughness={0.08} metalness={0.85} emissive="#ffb060" emissiveIntensity={0.04} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** One hall: three shells stepping down toward the harbour and one facing back toward the city. */
function Hall({ x, z, scale }: { x: number; z: number; scale: number }) {
  return (
    // The hall's own +z points at the harbour, which is -z in the scene.
    <group position={[x, PODIUM.top, z]} rotation-y={Math.PI} scale={scale}>
      <Shell H={53} z={22} facing={1} />
      <Shell H={42} z={50} facing={1} />
      <Shell H={30} z={72} facing={1} />
      <Shell H={38} z={-40} facing={-1} />
      {/* The raised base the shells spring from. */}
      <mesh position={[0, 1.6, 14]} castShadow receiveShadow>
        <boxGeometry args={[44, 3.2, 112]} />
        <meshStandardMaterial color="#d9c2aa" roughness={0.85} />
      </mesh>
    </group>
  );
}

/** The monumental stairs up from the forecourt, as one mesh: each step a block from the forecourt up to its tread. */
function stairsGeometry() {
  const { west, east, south, top, stairsTo } = PODIUM;
  const steps = 28;
  const run = (south - stairsTo) / steps;
  const blocks = Array.from({ length: steps }, (_, i) => {
    const h = (top * (i + 1)) / steps;
    return new THREE.BoxGeometry(east - west, h, run).translate((west + east) / 2, h / 2, south - run * (i + 0.5));
  });
  const merged = mergeGeometries(blocks);
  blocks.forEach((b) => b.dispose());
  return merged;
}

/** The Sydney Opera House at full scale: the granite podium, its grand stairs and the three groups of shells. */
function OperaHouse() {
  const { west, east, north, top, stairsTo } = PODIUM;
  const granite = useMemo(() => pavingTexture("#e3cdb5", "#c4ab93", 16, 2, 12), []);
  const deck = useMemo(() => pavingTexture("#ddc7ae", "#bba38b", 24, 32, 13), []);
  const treads = useMemo(() => pavingTexture("#e4cfb7", "#c9b29a", 40, 1, 14), []);
  const stairs = useMemo(() => stairsGeometry(), []);
  useEffect(() => () => stairs.dispose(), [stairs]);
  const glazing = <meshStandardMaterial color="#2b2622" roughness={0.12} metalness={0.7} />;
  const length = stairsTo - north;
  return (
    <group>
      {/* The podium's walls, clad in pink granite, and its paved top. */}
      <mesh position={[(west + east) / 2, (top + WATER_Y) / 2, (north + stairsTo) / 2]} castShadow receiveShadow>
        <boxGeometry args={[east - west, top - WATER_Y, length]} />
        <Surface surface="stone" metres={[length, top - WATER_Y]} detail={0.45} map={granite} roughness={0.75} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[(west + east) / 2, top + 0.02, (north + stairsTo) / 2]} receiveShadow>
        <planeGeometry args={[east - west, length]} />
        <Surface surface="stone" metres={[east - west, length]} detail={0.4} map={deck} roughness={0.75} />
      </mesh>
      {/* A band of dark glazing under a concrete canopy, along the wall that faces the water. */}
      <mesh position={[west - 0.05, 3.1, (north + stairsTo) / 2]}>
        <boxGeometry args={[0.2, 2.6, length - 8]} />
        {glazing}
      </mesh>
      <mesh position={[west - 1.1, 4.7, (north + stairsTo) / 2]} castShadow>
        <boxGeometry args={[2.4, 0.35, length - 4]} />
        <Surface surface="concrete" metres={[2.4, length - 4]} detail={0.4} color="#dcc5ad" roughness={0.85} />
      </mesh>
      {/* Mullions along the glazing. */}
      <Mullions x={west - 0.18} from={north + 6} to={stairsTo - 6} y={3.1} height={2.6} every={3} />
      <mesh geometry={stairs} castShadow receiveShadow>
        <Surface surface="stone" metres={[east - west, 1.2]} detail={0.45} map={treads} roughness={0.8} />
      </mesh>

      <Hall x={47} z={-104} scale={1} />
      <Hall x={99} z={-108} scale={0.86} />
      {/* The two small restaurant shells at the corner nearest the court. */}
      <group position={[31, top, -48]}>
        <Shell H={19} z={16} facing={1} />
        <Shell H={14} z={-12} facing={-1} />
      </group>
    </group>
  );
}

/** Thin dark posts along a band of glazing, every `every` metres from z `from` to `to`. */
function Mullions({ x, from, to, y, height, every }: { x: number; from: number; to: number; y: number; height: number; every: number }) {
  const geo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (let z = Math.min(from, to); z <= Math.max(from, to); z += every) parts.push(new THREE.BoxGeometry(0.12, height, 0.12).translate(x, y, z));
    const merged = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    return merged;
  }, [x, from, to, y, height, every]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#1d1a17" roughness={0.5} metalness={0.6} />
    </mesh>
  );
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const BRIDGE = { span: 503, deck: 52, crown: 134, halfWidth: 15, panels: 28 };

/** The steelwork of the Harbour Bridge's arch: two trussed ribs, the bracing between them and the hangers. */
function bridgeBeams(): Beam[] {
  const beams: Beam[] = [];
  const half = BRIDGE.span / 2;
  const lowerAt = (x: number) => 8 + (BRIDGE.crown - 18 - 8) * (1 - (x / half) ** 2);
  const upperAt = (x: number) => lowerAt(x) + 18 + 39 * (x / half) ** 2;
  const xs = Array.from({ length: BRIDGE.panels + 1 }, (_, i) => -half + (i * BRIDGE.span) / BRIDGE.panels);
  for (const z of [-BRIDGE.halfWidth, BRIDGE.halfWidth]) {
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      const lo = v(x, lowerAt(x), z);
      const up = v(x, upperAt(x), z);
      beams.push({ a: lo, b: up, thick: 1.6 });
      if (i < xs.length - 1) {
        const nx = xs[i + 1];
        const nlo = v(nx, lowerAt(nx), z);
        const nup = v(nx, upperAt(nx), z);
        beams.push({ a: lo, b: nlo, thick: 3.4 });
        beams.push({ a: up, b: nup, thick: 3.0 });
        // Diagonals lean toward the crown on each side.
        beams.push(x < 0 ? { a: lo, b: nup, thick: 1.4 } : { a: up, b: nlo, thick: 1.4 });
      }
      // Hangers carry the deck where the arch is above it; posts hold it up where the arch is below.
      const gap = lowerAt(x) - BRIDGE.deck;
      if (Math.abs(gap) > 3) beams.push({ a: lo, b: v(x, BRIDGE.deck, z), thick: gap > 0 ? 0.9 : 1.6 });
    }
  }
  for (const x of xs) {
    beams.push({ a: v(x, upperAt(x), -BRIDGE.halfWidth), b: v(x, upperAt(x), BRIDGE.halfWidth), thick: 1.2 });
    beams.push({ a: v(x, lowerAt(x), -BRIDGE.halfWidth), b: v(x, lowerAt(x), BRIDGE.halfWidth), thick: 1.2 });
  }
  return beams;
}

/** Height of the top chord of the arch at `x` along the span, as in `bridgeBeams`. */
function archTop(x: number) {
  const k = (x / (BRIDGE.span / 2)) ** 2;
  return 8 + (BRIDGE.crown - 18 - 8) * (1 - k) + 18 + 39 * k;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const PALETTE: Rgb[] = [SPARK.red, SPARK.gold, SPARK.green, SPARK.blue, SPARK.purple, SPARK.cyan, SPARK.pink, SPARK.silver];
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];
const SHOW_LENGTH = 26;

/**
 * New Year's Eve on the harbour: shells from the arch and from barges up and down the water,
 * the waterfall of sparks pouring off the deck, a chase along the arch, and the finale.
 * In the bridge's own frame: x along the span, the water at y = 0.
 */
function harbourShow(): Show {
  const shells: Burst[] = [];
  const half = BRIDGE.span / 2;
  // The opening: a line of white and gold along the top of the arch.
  for (let i = 0; i <= 10; i++) {
    const x = -half * 0.8 + (i / 10) * half * 1.6;
    shells.push({ at: 0.2 + Math.abs(i - 5) * 0.12, from: [x, archTop(x), 0], to: [x, archTop(x) + rand(80, 120), 0], rise: 1.1, kind: "peony", color: i % 2 ? SPARK.gold : SPARK.white, speed: 40 });
  }
  // Barges on the water either side of the bridge.
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1;
    const from: [number, number, number] = [rand(-420, 420), 2, side * rand(180, 320)];
    const kinds: Burst["kind"][] = ["peony", "ring", "crackle", "peony", "willow"];
    shells.push({
      at: 2 + i * 0.55,
      from,
      to: [from[0] + rand(-30, 30), rand(160, 300), from[2] + rand(-30, 30)],
      rise: 2,
      kind: kinds[i % kinds.length],
      color: pick(),
      color2: Math.random() < 0.4 ? pick() : undefined,
      speed: rand(50, 68),
    });
  }
  // A chase along the arch, left to right and back.
  for (let i = 0; i < 16; i++) {
    const f = i < 8 ? i / 7 : (15 - i) / 7;
    const x = -half * 0.85 + f * half * 1.7;
    const color = pick();
    shells.push({ at: 13 + i * 0.25, from: [x, archTop(x), 0], to: [x, archTop(x) + 50, 0], rise: 0.6, kind: "peony", color, speed: 30, stars: 60 });
  }
  // The finale over the whole span, with willows from the crown of the arch.
  for (let i = 0; i < 28; i++) {
    const x = rand(-half, half);
    shells.push({
      at: 18 + i * 0.15,
      from: [x, archTop(x), rand(-10, 10)],
      to: [x + rand(-60, 60), rand(220, 340), rand(-80, 80)],
      rise: 1.4,
      kind: i % 4 === 0 ? "crackle" : "peony",
      color: pick(),
      color2: pick(),
      speed: rand(55, 72),
    });
  }
  for (const x of [-60, 0, 60]) {
    shells.push({ at: 22, from: [x, archTop(x), 0], to: [x, archTop(x) + 70, 0], rise: 0.9, kind: "willow", color: SPARK.gold, speed: 30 });
  }
  // The waterfall: sparks pouring off both edges of the deck into the harbour.
  const deckY = BRIDGE.deck - 3;
  const edge = BRIDGE.halfWidth + 9;
  const cascades = [-1, 1].map((side) => ({
    at: 3,
    duration: 10,
    a: [-half * 0.95, deckY, side * edge] as [number, number, number],
    b: [half * 0.95, deckY, side * edge] as [number, number, number],
    color: SPARK.gold,
    density: 1.1,
  }));
  return { shells, cascades };
}

/** The Sydney Harbour Bridge at full scale: the steel arch, the deck through it and the four granite pylons. */
function HarbourBridge({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  const beams = useMemo(() => bridgeBeams(), []);
  const stone = <meshStandardMaterial color="#b9ab95" roughness={0.9} />;
  // New Year's Eve, for anyone who taps the bridge three times.
  const clock = useThree((state) => state.clock);
  const [party, setParty] = useState<{ show: Show; start: number } | null>(null);
  const tap = useTaps(3, () => {
    if (party && clock.elapsedTime - party.start < SHOW_LENGTH) return;
    setParty({ show: harbourShow(), start: clock.elapsedTime });
  });
  return (
    <group position={position} rotation-y={rotationY}>
      <TapTarget position={[0, BRIDGE.crown / 2 + 4, 0]} size={[BRIDGE.span + 60, BRIDGE.crown + 8, 60]} onClick={tap} />
      <Fireworks show={party?.show ?? null} />
      {/* Fireworks are lost in a golden-hour sky, so for the show night falls over the sky and its clouds. */}
      {party && <Veil key={party.start} since={party.start} length={SHOW_LENGTH} color="#090d26" opacity={0.8} />}
      <Lattice beams={beams} color="#4b525b" roughness={0.65} metalness={0.45} />
      <mesh position-y={BRIDGE.deck}>
        <boxGeometry args={[1180, 5, 46]} />
        <meshStandardMaterial color="#4b525b" roughness={0.7} metalness={0.4} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <group key={`${sx}${sz}`} position={[sx * 276, 0, sz * 23]}>
            <mesh position-y={32}>
              <boxGeometry args={[26, 68, 18]} />
              {stone}
            </mesh>
            <mesh position-y={76}>
              <boxGeometry args={[18, 22, 13]} />
              {stone}
            </mesh>
          </group>
        )),
      )}
      {/* Piers under the approach spans on each shore. */}
      {[-1, 1].flatMap((sx) =>
        [330, 390, 450, 510, 570].map((x) => (
          <mesh key={`${sx}${x}`} position={[sx * x, BRIDGE.deck / 2 - 2, 0]}>
            <boxGeometry args={[7, BRIDGE.deck - 4, 40]} />
            {stone}
          </mesh>
        )),
      )}
    </group>
  );
}

/** A harbour ferry in the green and cream of the Sydney fleet. */
function Ferry({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  // Tap the ferry and it sounds its horn, with a puff of steam from the funnel.
  const { camera, clock } = useThree();
  const [blast, setBlast] = useState<number | null>(null);
  const tap = useTaps(1, () => {
    if (blast !== null && clock.elapsedTime - blast < 3) return;
    setBlast(clock.elapsedTime);
    playHorn("ferry", camera.position.distanceTo(new THREE.Vector3(...position)));
  });
  return (
    <group position={position} rotation-y={rotationY}>
      <TapTarget position={[0, 5, 0]} size={[44, 16, 18]} onClick={tap} />
      {blast !== null && <Steam key={blast} position={[1, 9.6, 0]} size={3} since={blast} />}
      <mesh position-y={1.2}>
        <boxGeometry args={[34, 2.6, 9]} />
        <meshStandardMaterial color="#1f5a3c" roughness={0.6} />
      </mesh>
      <mesh position-y={3.9}>
        <boxGeometry args={[30, 2.8, 8.4]} />
        <meshStandardMaterial color="#f0dfae" roughness={0.6} />
      </mesh>
      <mesh position-y={4.0}>
        <boxGeometry args={[30.2, 1.1, 8.6]} />
        <meshStandardMaterial color="#2a3238" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position-y={6.6}>
        <boxGeometry args={[24, 2.4, 7.4]} />
        <meshStandardMaterial color="#f0dfae" roughness={0.6} />
      </mesh>
      <mesh position-y={8.5}>
        <boxGeometry args={[6, 1.6, 5]} />
        <meshStandardMaterial color="#e8d49a" roughness={0.6} />
      </mesh>
      {/* Wake */}
      <mesh position={[-24, 0.08, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[30, 7]} />
        <meshStandardMaterial color="#f4f8fb" transparent opacity={0.45} roughness={0.9} />
      </mesh>
    </group>
  );
}

/**
 * A triangular sail, `base` along the foot and `height` up the mast, finely divided so it can
 * billow. `side` is 1 for a mainsail aft of the mast and -1 for a jib forward of it.
 */
function sailGeometry(base: number, height: number, side: 1 | -1) {
  const geo = new THREE.PlaneGeometry(1, 1, 6, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = pos.getY(i) + 0.5;
    pos.setXYZ(i, side * base * u * (1 - v), height * v, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

/** A sail's cloth, full in the middle and still along the mast and the foot. */
function sailCloth(base: number, height: number, key: string) {
  const m = new THREE.MeshStandardMaterial({ color: "#fbf8f0", roughness: 0.8, side: THREE.DoubleSide });
  const pinned = `( abs( position.x ) / ${base.toFixed(2)} ) * 2.5 * smoothstep( 0.0, ${(height * 0.25).toFixed(2)}, position.y ) * ( 1.0 - position.y / ${height.toFixed(2)} )`;
  return withBillow(m, { amount: base * 0.09, pinned, speed: 0.9 }, key);
}

function Sailboat({ position, rotationY, scale = 1 }: { position: [number, number, number]; rotationY: number; scale?: number }) {
  const sail = useMemo(() => sailGeometry(4.6, 12.5, 1), []);
  const jib = useMemo(() => sailGeometry(3.4, 10, -1), []);
  const cloth = useMemo(() => ({ main: sailCloth(4.6, 12.5, "main"), jib: sailCloth(3.4, 10, "jib") }), []);
  useEffect(
    () => () => {
      sail.dispose();
      jib.dispose();
      cloth.main.dispose();
      cloth.jib.dispose();
    },
    [sail, jib, cloth],
  );
  useFrame(({ clock }) => tickWind(clock.elapsedTime));
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <mesh position-y={0.6}>
        <boxGeometry args={[10, 1.4, 2.8]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.5} />
      </mesh>
      <mesh position={[0.4, 7.6, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 13.5, 6]} />
        <meshStandardMaterial color="#d9d4c8" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh geometry={sail} position={[0.6, 1.8, 0]} material={cloth.main} />
      <mesh geometry={jib} position={[0.2, 1.8, 0]} material={cloth.jib} />
    </group>
  );
}

/** A white shade sail stretched between four posts, two of them taller. */
function ShadeSail({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const cloth = useMemo(() => {
    const geo = new THREE.PlaneGeometry(4.6, 3.4, 8, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / 2.3;
      const y = pos.getY(i) / 1.7;
      // Pulled tight at the corners, so the edges curve in and the middle dips: a saddle.
      const pinch = 1 - 0.14 * (1 - x * x) * Math.abs(y) - 0.0;
      pos.setXYZ(i, pos.getX(i) * (1 - 0.1 * (1 - y * y) * Math.abs(x)), pos.getY(i) * pinch, 0.45 * x * y - 0.2 * (1 - x * x) * (1 - y * y));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  // Tied at the corners, the middle lifts and settles a few centimetres with each gust.
  const fabric = useMemo(
    () =>
      withBillow(
        new THREE.MeshStandardMaterial({ color: "#f7f3e8", roughness: 0.85, side: THREE.DoubleSide }),
        { amount: 0.07, pinned: "( 1.0 - position.x * position.x / 5.29 ) * ( 1.0 - position.y * position.y / 2.89 )", speed: 1.1 },
        "shade-sail",
      ),
    [],
  );
  useEffect(
    () => () => {
      cloth.dispose();
      fabric.dispose();
    },
    [cloth, fabric],
  );
  useFrame(({ clock }) => tickWind(clock.elapsedTime));
  const corners: [number, number, number][] = [
    [-2.3, 3.75, -1.7],
    [2.3, 2.85, -1.7],
    [-2.3, 2.85, 1.7],
    [2.3, 3.75, 1.7],
  ];
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh geometry={cloth} position-y={3.3} rotation-x={-Math.PI / 2} material={fabric} castShadow />
      {corners.map(([x, h, z], i) => (
        <mesh key={i} position={[x * 1.04, h / 2, z * 1.06]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, h, 10]} />
          <meshStandardMaterial color="#e9e6df" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/** The sea wall's edge: a glass balustrade under a steel handrail, with a strip of timber boardwalk behind it. */
function Balustrade({ from, to }: { from: number; to: number }) {
  const len = from - to;
  const mid = (from + to) / 2;
  const boards = useMemo(() => plankTexture("#8c6a48", 1, len / 1.2, 15), [len]);
  const posts = useMemo(() => Array.from({ length: Math.floor(len / 2) + 1 }, (_, i) => from - i * 2), [from, len]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[QUAY + 2.1, 0.012, mid]} receiveShadow>
        <planeGeometry args={[4.2, len]} />
        <Surface surface="wood" metres={[4.2, len]} turned map={boards} roughness={0.85} />
      </mesh>
      <mesh position={[QUAY + 0.25, 0.55, mid]}>
        <boxGeometry args={[0.02, 0.95, len]} />
        <meshStandardMaterial color="#bfe0e6" transparent opacity={0.28} roughness={0.05} metalness={0.2} />
      </mesh>
      <mesh position={[QUAY + 0.25, 1.1, mid]} castShadow>
        <boxGeometry args={[0.07, 0.05, len]} />
        <meshStandardMaterial color="#c9ced3" roughness={0.25} metalness={0.9} />
      </mesh>
      {posts.map((z) => (
        <mesh key={z} position={[QUAY + 0.25, 0.55, z]} castShadow>
          <boxGeometry args={[0.05, 1.1, 0.05]} />
          <meshStandardMaterial color="#c9ced3" roughness={0.25} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

const DAY_GLASS: FacadeStyle = {
  wall: "#b3b9bf",
  glass: "#6b8496",
  lit: ["#f3d9a8"],
  litRatio: 0.04,
  glow: 0.15,
  roughness: 0.4,
  metalness: 0.35,
};

/** The west shore of the cove starts here; the city's towers stand on it. */
const WEST_SHORE = -135;
/** The north shore of the harbour starts here. */
const NORTH_SHORE = -980;

// The bridge runs from the tip of the west shore across to the north shore.
const BRIDGE_AT: [number, number, number] = [5, WATER_Y, -805];
const BRIDGE_TURN = 0.997;

/** Land in the scene: the west shore of the cove, the north shore, and the point the Opera House stands on. */
function onLand(x: number, z: number) {
  if (x < WEST_SHORE - 12 && z > -628) return true;
  if (z < NORTH_SHORE - 14) return true;
  if (x > QUAY && z > 60) return true;
  if (z > 345) return true;
  return false;
}

/** Land that is clear of the bridge and its approaches. */
function buildable(x: number, z: number) {
  if (!onLand(x, z)) return false;
  const dx = x - BRIDGE_AT[0];
  const dz = z - BRIDGE_AT[2];
  const along = dx * Math.cos(BRIDGE_TURN) - dz * Math.sin(BRIDGE_TURN);
  const across = dx * Math.sin(BRIDGE_TURN) + dz * Math.cos(BRIDGE_TURN);
  return Math.abs(across) > 60 || Math.abs(along) > 640;
}

/** A slab of land between two corners, with its top at `top` and its sides going down into the water. */
function Land({ x, z, top, map }: { x: [number, number]; z: [number, number]; top: number; map: THREE.Texture }) {
  const bottom = WATER_Y - 1;
  return (
    <mesh position={[(x[0] + x[1]) / 2, (top + bottom) / 2, (z[0] + z[1]) / 2]}>
      <boxGeometry args={[Math.abs(x[1] - x[0]), top - bottom, Math.abs(z[1] - z[0])]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
}

// ---- people on the point at golden hour ----

const HARBOUR_LOOKS = {
  a: { shirt: "#f3efe6", legs: "#c7b48f", skin: "#efc9a8", hair: "#8a6a45", hat: "#e9dcbc" },
  b: { shirt: "#4f86b8", legs: "#e9e4d8", skin: "#efc9a8", hair: "#c9a86a", longHair: true, shorts: true },
  c: { shirt: "#e07a5f", legs: "#3d4552", skin: "#d4a07a", hair: "#2a2420" },
  d: { shirt: "#2f4858", legs: "#d8cfbf", skin: "#8d5a3b", hair: "#1c1a18", shorts: true },
  e: { shirt: "#f2cf66", legs: "#5b6b7d", skin: "#efc9a8", hair: "#5a3e2a", longHair: true },
  f: { shirt: "#9fc5a8", legs: "#2f3540", skin: "#e2b48c", hair: "#1c1a18", bag: "#2b2f36" },
  g: { shirt: "#ffffff", legs: "#2d3a4a", skin: "#efc9a8", hair: "#b8b2a6" },
  h: { shirt: "#c2508a", legs: "#efe9dc", skin: "#d4a07a", hair: "#2a2420", longHair: true, hat: "#f0e6cc" },
  runner: { shirt: "#1f6f8b", legs: "#1d2026", skin: "#efc9a8", hair: "#8a6a45", shorts: true, hat: "#f3f3f3" },
} satisfies Record<string, Look>;

const BOARDWALK: [number, number, number][] = [
  [QUAY + 1.25, 0, 4],
  [QUAY + 1.3, 0, -50],
  [QUAY + 1.25, 0, -110],
];
const FORECOURT: [number, number, number][] = [
  [8.6, 0, -2],
  [8.4, 0, -30],
  [9, 0, -70],
];

/** Someone sitting on step `step` of the Opera House stairs, `x` metres along them. */
function onStairs(step: number, x: number): [number, number, number] {
  const run = (PODIUM.south - PODIUM.stairsTo) / 28;
  return [x, (PODIUM.top * (step + 1)) / 28 - SEAT, PODIUM.south - run * (step + 0.5) - 0.1];
}

/** A few people out in the evening: walkers on the boardwalk, people on the benches and the stairs, photos of the view. */
function HarbourPeople() {
  const L = HARBOUR_LOOKS;
  const snap: [number, number, number] = [QUAY + 0.7, 0, -32];
  const shellSnap: [number, number, number] = [15.5, 0, -6];
  return (
    <group>
      <Stroll points={BOARDWALK} speed={0.95} offset={10} pause={7} members={[{ side: -0.3, look: L.a }, { side: 0.35, look: L.b }]} />
      <Stroll points={BOARDWALK} speed={2.5} offset={50} pause={2} activity="jog" members={[{ side: 0.9, look: L.runner }]} />
      <Stroll points={FORECOURT} speed={1.05} offset={30} pause={6} members={[{ side: 0, look: L.f }]} />
      <OnBench
        position={[QUAY + 2.9, 0, -1]}
        rotationY={-Math.PI / 2}
        people={[
          { look: L.c, x: -0.4 },
          { look: L.e, x: 0.38, activity: "phone" },
        ]}
      />
      <OnBench position={[QUAY + 2.9, 0, -19]} rotationY={-Math.PI / 2} people={[{ look: L.g, x: 0.1 }]} />
      <Person position={snap} facing={toward(snap, BRIDGE_AT)} look={L.h} activity="photo" seed={4} />
      <Person position={shellSnap} facing={toward(shellSnap, [47, -104])} look={L.d} activity="photo" seed={8} />
      {/* People sitting out on the stairs, as they do at this hour. */}
      <Person position={onStairs(5, 24)} look={L.c} activity="sit" seed={1} />
      <Person position={onStairs(5, 24.7)} look={L.b} activity="sit" seed={2} />
      <Person position={onStairs(9, 37)} look={L.f} activity="phone" seed={3} />
      <Person position={onStairs(3, 52)} look={L.a} activity="sit" seed={4} />
      <Person position={onStairs(12, 66)} look={L.e} activity="sit" seed={5} />
      <Person position={onStairs(12, 66.6)} look={L.d} activity="sit" seed={6} />
    </group>
  );
}

/** The harbour. Where the tier allows, it mirrors the bridge, the city and the sky in moving water. */
function Harbour({ sea }: { sea: THREE.Texture }) {
  const mirror = QUALITY[useQuality((s) => s.tier)].reflections;
  if (mirror) return <MirrorWater size={mirror} />;
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={WATER_Y}>
      <circleGeometry args={[20000, 64]} />
      <meshStandardMaterial color="#2c6187" bumpMap={sea} bumpScale={2.2} roughness={0.22} metalness={0.35} />
    </mesh>
  );
}

function MirrorWater({ size }: { size: number }) {
  const normals = useTexture("/assets/shared/water/normals.webp");
  const water = useMemo(() => {
    const ripples = normals.clone();
    ripples.wrapS = ripples.wrapT = THREE.RepeatWrapping;
    ripples.needsUpdate = true;
    const { sun, light } = SCENES.sydney;
    const w = new Water(new THREE.CircleGeometry(20000, 64), {
      textureWidth: size,
      textureHeight: size,
      waterNormals: ripples,
      sunDirection: new THREE.Vector3(...sun).normalize(),
      sunColor: light.color,
      waterColor: "#1b4660",
      distortionScale: 2.2,
      fog: true,
    });
    // The swell repeats every 103 m at size 1; this makes it a few metres, like a harbour chop.
    w.material.uniforms.size.value = 9;
    w.rotation.x = -Math.PI / 2;
    w.position.y = WATER_Y;
    return w;
  }, [normals, size]);
  useEffect(
    () => () => {
      water.geometry.dispose();
      water.material.uniforms.mirrorSampler.value.dispose();
      water.material.uniforms.normalSampler.value.dispose();
      water.material.dispose();
    },
    [water],
  );
  const ref = useRef<Water>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.material.uniforms.time.value += dt * 0.35;
  });
  return <primitive ref={ref} object={water} />;
}

/** Bennelong Point at golden hour: the forecourt, the sea wall, the Opera House beside it and the bridge across the cove. */
/**
 * The granite of the forecourt, worn smooth by forty years of feet: on the tiers that draw
 * reflections it holds a soft, blurred mirror of the sails, the lamps and the low sun, as the
 * real paving does in the evening. The mirror is half the size of the harbour's, since it is
 * blurred anyway and is a second view of the scene drawn every frame.
 */
function Forecourt({ paving }: { paving: THREE.Texture }) {
  const mirror = QUALITY[useQuality((s) => s.tier)].reflections;
  if (!mirror) return <Surface surface="stone" metres={[190 - QUAY, 300]} detail={0.4} map={paving} roughness={0.72} {...layerOffset(LAYER.path)} />;
  return (
    <MeshReflectorMaterial
      map={paving}
      resolution={mirror / 2}
      blur={[400, 120]}
      mixBlur={1}
      mixStrength={1.3}
      mixContrast={1}
      mirror={0.4}
      depthScale={0}
      roughness={0.5}
      metalness={0}
      {...layerOffset(LAYER.path)}
    />
  );
}

export function SydneyScene() {
  const paving = useMemo(() => pavingTexture("#bfae9f", "#93857a", 60, 90, 2), []);
  const sea = useMemo(() => rippleTexture(2600, 2600), []);
  const land = useMemo(() => mottledTexture("#6f7d5a", "#869268", "#55633f", 300, 14), []);

  const figs = useMemo(
    () => scatter(71, 26, { x: [30, 170], z: [20, 150] }, (x, z) => x + z * 0.4 > 44, [1.3, 2.0]),
    [],
  );

  return (
    <group>
      <Harbour sea={sea} />

      {/* Golden-hour cloud around the low sun, and the evening traffic: a jet high up drawing a
          contrail, another far off, and one coming down toward the airport with its lights on. */}
      <Cloudscape sun={SCENES.sydney.sun} />
      <Airliner from={[-11000, 4200, -8000]} to={[11000, 4500, -5500]} period={120} contrail={2400} scale={1.6} />
      <Airliner from={[9000, 4600, -16000]} to={[-9000, 5000, -15000]} period={210} offset={95} contrail={1700} scale={1.2} />
      <Airliner from={[-2600, 2500, -12000]} to={[2600, 600, 5000]} period={120} offset={45} landingLights />

      {/* The point: forecourt and broadwalk, paved in granite, dropping to the water at the sea wall. */}
      <mesh position={[(QUAY + 190) / 2, (WATER_Y - 0.02) / 2 - 0.2, -70]} receiveShadow>
        <boxGeometry args={[190 - QUAY, -WATER_Y + 0.38, 300]} />
        <meshStandardMaterial color="#b3a391" roughness={0.9} {...layerOffset(LAYER.ground)} />
      </mesh>
      {/* Only 5 mm above the block's top, so it also takes a place in the floor's stack. */}
      <mesh rotation-x={-Math.PI / 2} position={[(QUAY + 190) / 2, -0.015, -70]} receiveShadow>
        <planeGeometry args={[190 - QUAY, 300]} />
        <Forecourt paving={paving} />
      </mesh>

      <Balustrade from={78} to={-218} />
      {[62, 44, 26, 8, -10, -28, -46, -70, -100, -130, -160, -190].map((z) => (
        <GlobeLamp key={z} position={[QUAY + 1.5, 0, z]} />
      ))}
      <Bench position={[QUAY + 2.9, 0, 15.5]} rotationY={-Math.PI / 2} wood="#8a6a48" back={false} />
      <Bench position={[QUAY + 2.9, 0, -1]} rotationY={-Math.PI / 2} wood="#8a6a48" back={false} />
      <Bench position={[QUAY + 2.9, 0, -19]} rotationY={-Math.PI / 2} wood="#8a6a48" back={false} />
      <ShadeSail position={[QUAY + 4.2, 0, 21.5]} rotationY={0.12} />
      <ShadeSail position={[QUAY + 4.2, 0, 5]} rotationY={-0.1} />
      <ShadeSail position={[QUAY + 4.2, 0, -13.5]} rotationY={0.08} />

      <OperaHouse />
      <VividShow />
      <HarbourPeople />

      {/* Across the water: the bridge, the city on the west shore of the cove, and the north shore. */}
      <HarbourBridge position={BRIDGE_AT} rotationY={BRIDGE_TURN} />
      <Land x={[-5200, WEST_SHORE]} z={[-640, 4000]} top={1.6} map={land} />
      <Land x={[-6000, 6000]} z={[-7000, NORTH_SHORE]} top={1.6} map={land} />
      <Land x={[WEST_SHORE, QUAY]} z={[330, 4000]} top={1.2} map={land} />
      <Land x={[QUAY, 3000]} z={[80, 4000]} top={-0.03} map={land} />
      <City seed={12} count={150} inner={150} outer={760} minHeight={45} maxHeight={190} style={DAY_GLASS} y={1.6} keep={buildable} />
      <City seed={29} count={460} inner={760} outer={3800} minHeight={10} maxHeight={110} style={DAY_GLASS} y={1.6} keep={buildable} />

      {/* Fig trees of the gardens behind the forecourt. */}
      <Plants kind="ginkgo" items={figs} shadows={false} />

      <Ferry position={[-72, WATER_Y, -250]} rotationY={1.25} />
      <Sailboat position={[-58, WATER_Y, -118]} rotationY={1.9} />
      <Sailboat position={[-50, WATER_Y, -430]} rotationY={0.7} scale={1.2} />
      <Sailboat position={[-110, WATER_Y, -690]} rotationY={2.6} scale={1.1} />
    </group>
  );
}
