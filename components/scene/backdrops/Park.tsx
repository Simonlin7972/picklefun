"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COURT } from "@/lib/court";
import { LAYER, layerOffset } from "../layers";
import { Bench, Building, type FacadeStyle } from "../props/furniture";
import { Meadow } from "../props/grass";
import { Plants, scatter, type Placement } from "../props/plants";
import { Cyclist, Kite, Person, Stroll, toward, type Look } from "../props/people";
import { mottledTexture, pavingTexture, rng } from "../textures";
import { City } from "./City";
import { SCENES } from "@/lib/scenes";
import { Airliner, Cloudscape } from "../props/sky";
import { Surface } from "../materials/Surface";
import { TapTarget, useTaps } from "../props/eggs";
import { playHorn } from "@/lib/sound";

const { surroundHalfW: SW, surroundHalfL: SL } = COURT;

// New Taipei Metropolitan Park fills the Erchong floodway: a flat lawn half a kilometre wide between two levees.
// The floodway runs along x. The Sanchong levee, with the metro on it, is to the north (-z).
const LEVEE = { toe: -150, crest: -166, back: -206, height: 11.5 };
const FAR_LEVEE = 330;
const TOWN_Y = 3;
const DECK_Y = 18.6;
const TRACK_Z = -193;

type P3 = [number, number, number];

/**
 * A strip of the given width that follows a smooth curve through `points`. With `thickness` it becomes
 * a slab, and with `rail` it gets a solid parapet along both edges.
 */
function ribbon(points: P3[], width: number, { thickness = 0, rail = 0, segments = 72 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const length = curve.getLength();
  const up = new THREE.Vector3(0, 1, 0);
  const frames = Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const side = new THREE.Vector3().crossVectors(up, curve.getTangentAt(t)).normalize().multiplyScalar(width / 2);
    return { l: p.clone().add(side), r: p.clone().sub(side), v: (t * length) / width };
  });
  const pos: number[] = [];
  const uv: number[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, va: number, vb: number) => {
    for (const [p, u, v] of [
      [a, 0, va],
      [b, 1, va],
      [c, 1, vb],
      [a, 0, va],
      [c, 1, vb],
      [d, 0, vb],
    ] as const) {
      pos.push(p.x, p.y, p.z);
      uv.push(u, v);
    }
  };
  const lift = (p: THREE.Vector3, dy: number) => new THREE.Vector3(p.x, p.y + dy, p.z);
  for (let i = 0; i < segments; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    quad(a.l, a.r, b.r, b.l, a.v, b.v);
    if (thickness > 0) {
      quad(lift(a.l, -thickness), lift(a.r, -thickness), lift(b.r, -thickness), lift(b.l, -thickness), a.v, b.v);
      quad(a.l, lift(a.l, -thickness), lift(b.l, -thickness), b.l, a.v, b.v);
      quad(a.r, lift(a.r, -thickness), lift(b.r, -thickness), b.r, a.v, b.v);
    }
    if (rail > 0) {
      quad(a.l, lift(a.l, rail), lift(b.l, rail), b.l, a.v, b.v);
      quad(a.r, lift(a.r, rail), lift(b.r, rail), b.r, a.v, b.v);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return { geo, curve, length };
}

/** A flat sheet between two corners whose texture coordinates are in units of `tile` metres. */
function sheet(x: [number, number], z: [number, number], y: number, tile: number) {
  const geo = new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0]);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x[1] - x[0])) / tile, (uv.getY(i) * (z[1] - z[0])) / tile);
  geo.rotateX(-Math.PI / 2);
  geo.translate((x[0] + x[1]) / 2, y, (z[0] + z[1]) / 2);
  return geo;
}

/** A grassed levee running along x: a long slope facing +z, a flat crest and a short back slope. */
function leveeGeometry(reach: number, tile: number) {
  const { toe, crest, back, height } = LEVEE;
  const profile: [number, number][] = [
    [toe, -0.05],
    [crest, height],
    [back, height],
    [back - 14, TOWN_Y],
  ];
  const pos: number[] = [];
  const uv: number[] = [];
  let run = 0;
  for (let i = 0; i < profile.length - 1; i++) {
    const [z0, y0] = profile[i];
    const [z1, y1] = profile[i + 1];
    const len = Math.hypot(z1 - z0, y1 - y0);
    const corners: [number, number, number, number][] = [
      [-reach, y0, z0, run],
      [reach, y0, z0, run],
      [reach, y1, z1, run + len],
      [-reach, y0, z0, run],
      [reach, y1, z1, run + len],
      [-reach, y1, z1, run + len],
    ];
    for (const [x, y, z, v] of corners) {
      pos.push(x, y, z);
      uv.push(x / tile, v / tile);
    }
    run += len;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

/** White lettering on a transparent ground, for the giant sign that lies on the levee. */
function signTexture(text: string, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...text];
  const cell = width / chars.length;
  ctx.font = `900 ${Math.min(height * 0.8, cell * 0.9)}px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", "Heiti TC", sans-serif`;
  // Stroke as well as fill, so the letters stay heavy where the heaviest weight of the font is missing.
  ctx.strokeStyle = "#ffffff";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.min(height, cell) * 0.045;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cell * (i + 0.5), height * 0.53, cell * 0.92);
    ctx.strokeText(ch, cell * (i + 0.5), height * 0.53, cell * 0.92);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Giant white letters lying on the levee's slope, centred on `x`, `width` metres across. */
function SlopeSign({ text, x, width, pixels }: { text: string; x: number; width: number; pixels: [number, number] }) {
  const map = useMemo(() => signTexture(text, pixels[0], pixels[1]), [text, pixels]);
  const { toe, crest, height } = LEVEE;
  const tilt = Math.atan2(height, toe - crest);
  // Drawn long up the slope, as such lettering is, so it reads true from down on the lawn.
  const tall = ((width * pixels[1]) / pixels[0]) * 1.3;
  // A little above the grass, so the two never fight for the same depth.
  const lift = 0.35;
  return (
    <mesh
      position={[x, height * 0.52 + lift * Math.cos(tilt), (toe + crest) / 2 - (toe - crest) * 0.02 + lift * Math.sin(tilt)]}
      rotation-x={-(Math.PI / 2 - tilt)}
    >
      <planeGeometry args={[width, tall]} />
      <meshStandardMaterial map={map} color="#f6f6f0" transparent alphaTest={0.45} roughness={0.9} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
    </mesh>
  );
}

const CONCRETE = "#c9ccc9";

/** The metro viaduct on the levee: a box-girder deck on hammerhead piers. */
function Viaduct({ reach }: { reach: number }) {
  const piers = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const foot = LEVEE.height - 1;
    for (let x = -reach; x <= reach; x += 34) {
      const column = new THREE.BoxGeometry(2.3, DECK_Y - 3.4 - foot, 2.3);
      column.translate(x, (DECK_Y - 3.4 + foot) / 2, TRACK_Z);
      const cap = new THREE.BoxGeometry(3.2, 1.8, 8.6);
      cap.translate(x, DECK_Y - 2.5, TRACK_Z);
      parts.push(column, cap);
    }
    return mergeGeometries(parts);
  }, [reach]);
  return (
    <group>
      <mesh geometry={piers}>
        <meshStandardMaterial color={CONCRETE} roughness={0.85} />
      </mesh>
      <mesh position={[0, DECK_Y - 0.8, TRACK_Z]}>
        <boxGeometry args={[reach * 2, 1.6, 9.6]} />
        <meshStandardMaterial color={CONCRETE} roughness={0.85} />
      </mesh>
      {[-4.7, 4.7].map((z) => (
        <mesh key={z} position={[0, DECK_Y + 0.55, TRACK_Z + z]}>
          <boxGeometry args={[reach * 2, 1.1, 0.25]} />
          <meshStandardMaterial color="#d6d9d6" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/** The side of an Airport MRT car: white, with a band of dark windows over blue and purple stripes. */
function carTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f1f3f5";
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#1c2430";
  ctx.fillRect(14, 16, 484, 34);
  ctx.fillStyle = "#f1f3f5";
  for (const x of [70, 196, 316, 442]) ctx.fillRect(x - 3, 16, 6, 34);
  // Doors
  ctx.fillStyle = "#dfe3e7";
  for (const x of [132, 256, 380]) {
    ctx.fillRect(x - 17, 12, 34, 78);
    ctx.fillStyle = "#1c2430";
    ctx.fillRect(x - 13, 18, 11, 30);
    ctx.fillRect(x + 2, 18, 11, 30);
    ctx.fillStyle = "#dfe3e7";
  }
  ctx.fillStyle = "#3158c8";
  ctx.fillRect(0, 0, 512, 12);
  ctx.fillRect(0, 56, 512, 12);
  ctx.fillStyle = "#6f3fb0";
  ctx.fillRect(0, 70, 512, 9);
  ctx.fillStyle = "#3a3f46";
  ctx.fillRect(0, 88, 512, 8);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const CAR = 20.5;

/** A four-car metro train that runs along the viaduct, out of sight at one end and back in at the other. */
function Train({ reach, speed, offset, z }: { reach: number; speed: number; offset: number; z: number }) {
  const group = useRef<THREE.Group>(null);
  // Tap a passing train and the driver sounds its two-note horn.
  const camera = useThree((state) => state.camera);
  const honk = useTaps(1, () => {
    if (group.current) playHorn("train", camera.position.distanceTo(group.current.getWorldPosition(new THREE.Vector3())));
  });
  const materials = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ map: carTexture(), roughness: 0.4, metalness: 0.3 });
    const shell = new THREE.MeshStandardMaterial({ color: "#e4e7ea", roughness: 0.5, metalness: 0.3 });
    // Box faces in order: +x, -x, +y, -y, +z, -z. The long sides are the z faces.
    return [shell, shell, shell, shell, side, side];
  }, []);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const span = reach * 2;
    const along = (((clock.elapsedTime * Math.abs(speed) + offset) % span) + span) % span;
    group.current.position.x = speed > 0 ? -reach + along : reach - along;
  });
  return (
    <group ref={group} position={[0, DECK_Y + 0.35, TRACK_Z + z]}>
      <TapTarget position={[0, 2, 0]} size={[4 * CAR + 8, 9, 8]} onClick={honk} />
      {[-1.5, -0.5, 0.5, 1.5].map((i) => (
        <mesh key={i} position={[i * (CAR + 0.6), 1.75, 0]} material={materials}>
          <boxGeometry args={[CAR, 3.5, 2.9]} />
        </mesh>
      ))}
    </group>
  );
}

const STATION_GLASS: FacadeStyle = { wall: "#b4bcc2", glass: "#6c8aa0", lit: ["#84a1b6"], litRatio: 0.1, glow: 0, roughness: 0.25, metalness: 0.5 };

/** Sanchong station, astride the viaduct: a glazed hall under a long barrel roof. */
function Station({ x }: { x: number }) {
  const length = 120;
  return (
    <group position={[x, 0, TRACK_Z]}>
      <Building position={[0, DECK_Y - 2.6, 0]} size={[length, 11.5, 19]} style={STATION_GLASS} seed={7} floor={3.8} bay={4} />
      <mesh position-y={DECK_Y + 8.6} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[10.4, 10.4, length + 6, 28, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#dfe3e6" roughness={0.35} metalness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

const WHITE = <meshStandardMaterial color="#eef0ee" roughness={0.7} side={THREE.DoubleSide} />;

// The lookout of Chenguang Bridge stands on the lawn, ahead of the court and a little to the right.
const LOOKOUT: [number, number] = [24, -84];
const WALK_Y = 15.4;

/** Slender round columns under a raised walkway, from the ground up to its underside. */
function walkwayPiers(curve: THREE.CatmullRomCurve3, length: number, spacing: number) {
  const parts: THREE.BufferGeometry[] = [];
  const count = Math.floor(length / spacing);
  for (let i = 1; i < count; i++) {
    const p = curve.getPointAt(i / count);
    const h = p.y - 0.7;
    if (h < 2.5) continue;
    const column = new THREE.CylinderGeometry(0.55, 0.7, h, 12);
    column.translate(p.x, h / 2, p.z);
    parts.push(column);
  }
  return parts.length ? mergeGeometries(parts) : null;
}

/**
 * Chenguang Bridge: a white footbridge that crosses the whole floodway. Its landmark is the round
 * lookout on a single column, like a mushroom, where the walkways meet.
 */
function ChenguangBridge() {
  const [lx, lz] = LOOKOUT;
  const walks = useMemo(() => {
    const routes: P3[][] = [
      // Down to the lawn, sweeping round to the right.
      [
        [lx + 8, WALK_Y, lz + 2],
        [lx + 38, 10.6, lz + 6],
        [lx + 72, 7.2, lz + 18],
        [lx + 100, 3.6, lz + 38],
        [lx + 118, 0.5, lz + 62],
      ],
      // Over the levee to the station.
      [
        [lx + 3, WALK_Y, lz - 8],
        [lx + 12, 13.6, lz - 40],
        [lx + 40, 15.6, lz - 70],
        [lx + 84, DECK_Y, lz - 90],
        [lx + 110, DECK_Y, TRACK_Z + 9.6 - 0],
      ],
      // Across the park to the far levee, passing well to the left of the court.
      [
        [lx - 8, WALK_Y, lz],
        [lx - 52, WALK_Y, lz - 2],
        [lx - 100, WALK_Y, lz + 22],
        [lx - 126, WALK_Y, lz + 76],
        [lx - 132, WALK_Y, lz + 190],
        [lx - 132, WALK_Y, lz + 330],
        [lx - 132, 11, FAR_LEVEE + 14],
      ],
    ];
    return routes.map((points, i) => {
      const { geo, curve, length } = ribbon(points, 4.2, { thickness: 0.7, rail: 1.15, segments: i === 2 ? 110 : 60 });
      return { geo, piers: walkwayPiers(curve, length, 24) };
    });
  }, [lx, lz]);
  return (
    <group>
      <group position={[lx, 0, lz]}>
        <mesh position-y={5}>
          <cylinderGeometry args={[1.5, 2.3, 10, 24]} />
          {WHITE}
        </mesh>
        {/* The underside flares out to carry the deck. */}
        <mesh position-y={10.9}>
          <cylinderGeometry args={[9.6, 1.5, 2.4, 40]} />
          {WHITE}
        </mesh>
        <mesh position-y={12.35}>
          <cylinderGeometry args={[9.8, 9.6, 0.5, 40]} />
          {WHITE}
        </mesh>
        <mesh position-y={WALK_Y + 0.58}>
          <cylinderGeometry args={[9.7, 9.7, 1.15, 40, 1, true]} />
          {WHITE}
        </mesh>
        {/* A smaller round canopy on a mast over the middle. */}
        <mesh position-y={WALK_Y + 2.3}>
          <cylinderGeometry args={[0.45, 0.6, 4.6, 14]} />
          {WHITE}
        </mesh>
        <mesh position-y={WALK_Y + 4.5}>
          <cylinderGeometry args={[5.6, 0.8, 0.9, 36]} />
          {WHITE}
        </mesh>
      </group>
      {walks.map((w, i) => (
        <group key={i}>
          <mesh geometry={w.geo} castShadow={false}>
            {WHITE}
          </mesh>
          {w.piers && (
            <mesh geometry={w.piers}>
              <meshStandardMaterial color="#e3e5e2" roughness={0.75} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/** The bike path that winds across the lawn behind the court. */
const BIKE_PATH: P3[] = [
  [-330, 0, -78],
  [-230, 0, -62],
  [-150, 0, -50],
  [-80, 0, -31],
  [-30, 0, -27],
  [16, 0, -35],
  [62, 0, -31],
  [112, 0, -45],
  [190, 0, -39],
  [270, 0, -58],
  [350, 0, -52],
];

/** A floodlight mast as at the real courts: a galvanised pole with a bank of lamps, unlit by day. */
function LightMast({ position, turn }: { position: P3; turn: number }) {
  const height = 10;
  const zinc = <meshStandardMaterial color="#b4bac0" roughness={0.4} metalness={0.85} />;
  return (
    <group position={position} rotation-y={turn}>
      <mesh position-y={height / 2} castShadow>
        <cylinderGeometry args={[0.07, 0.12, height, 12]} />
        {zinc}
      </mesh>
      <mesh position-y={0.2}>
        <boxGeometry args={[0.45, 0.4, 0.45]} />
        <meshStandardMaterial color="#b9bbb8" roughness={0.9} />
      </mesh>
      <mesh position={[0, height, 0.1]} castShadow>
        <boxGeometry args={[1.7, 0.08, 0.08]} />
        {zinc}
      </mesh>
      {[-0.63, -0.21, 0.21, 0.63].map((x) => (
        <group key={x} position={[x, height + 0.12, 0.28]} rotation-x={0.7}>
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.1, 0.44]} />
            <meshStandardMaterial color="#3a3f45" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position-y={-0.055} rotation-x={Math.PI / 2}>
            <planeGeometry args={[0.3, 0.38]} />
            <meshStandardMaterial color="#e9eef2" roughness={0.2} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** A hill: a cone rounded into a dome, with flaring slopes and a few shoulders, at x, z with radius r and height h. */
function hill(x: number, z: number, r: number, h: number, y = -20) {
  const cone = new THREE.ConeGeometry(r, h, 32, 12);
  const p = cone.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const out = 0.5 - p.getY(i) / h;
    const angle = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.16 * Math.sin(angle * 3 + x) * out + 0.07 * Math.sin(angle * 7 + z) * out + 0.5 * out * out;
    const ny = h * (Math.pow(Math.max(0, Math.cos((Math.min(out, 1) * Math.PI) / 2)), 1.25) - 0.5);
    p.setXYZ(i, p.getX(i) * k, ny, p.getZ(i) * k);
  }
  cone.translate(x, h / 2 + y, z);
  return cone;
}

/**
 * Colours a range of hills for distance: its own tone on the slopes, fading into the haze toward
 * the foot, where the air in front is thickest, and a little toward the haze overall the farther it is.
 */
function tintRange(geo: THREE.BufferGeometry, tone: string, haze: string, top: number, foot: number) {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const a = new THREE.Color(tone);
  const b = new THREE.Color(haze);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const up = THREE.MathUtils.clamp(p.getY(i) / top, 0, 1);
    c.copy(a).lerp(b, foot * (1 - up) ** 1.6);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

const HAZE = "#d3e2ee";

/**
 * The hills around the Taipei basin, in three ranges that pale with distance: Guanyin Mountain
 * across the river, the lower hills around the rest of the horizon, and behind them the higher,
 * fainter Datun range. They take no fog: each range is tinted for its own distance instead, so
 * the ranges stay apart rather than all washing out to the same blue.
 */
function Mountains() {
  const ranges = useMemo(() => {
    const rand = rng(616);
    // Guanyin Mountain: a main summit with a long lower ridge on each side, and a saddle between.
    const guanyin = [hill(900, -6000, 1500, 1050), hill(-300, -6200, 1300, 520), hill(1900, -6300, 1400, 560), hill(2900, -6600, 1500, 380), hill(-1400, -6500, 1400, 340), hill(450, -6400, 900, 760)];
    const ring: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) {
      const angle = 0.2 + (i / 26) * (Math.PI * 2 - 1.4) + rand() * 0.2;
      const dist = 7800 + rand() * 2400;
      ring.push(hill(900 + Math.cos(angle - Math.PI / 2 + 0.7) * dist, Math.sin(angle - Math.PI / 2 + 0.7) * dist, 1700 + rand() * 1400, 320 + rand() * 520));
    }
    // The Datun range, far off in front and to the right: higher, broader and paler.
    const far: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) {
      const az = -0.55 + (i / 13) * 1.5 + (rand() - 0.5) * 0.08;
      const dist = 13500 + rand() * 3000;
      far.push(hill(Math.sin(az) * dist, -Math.cos(az) * dist, 2600 + rand() * 1800, 900 + rand() * 700 + (Math.abs(az - 0.35) < 0.3 ? 500 : 0)));
    }
    return [
      tintRange(mergeGeometries(guanyin), "#4f6f6e", HAZE, 1050, 0.6),
      tintRange(mergeGeometries(ring), "#6f8c93", HAZE, 840, 0.7),
      tintRange(mergeGeometries(far), "#98afbf", HAZE, 2000, 0.75),
    ];
  }, []);
  return (
    <group>
      {ranges.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial vertexColors roughness={1} fog={false} />
        </mesh>
      ))}
    </group>
  );
}

const DAY_DARK: FacadeStyle = { wall: "#56616c", glass: "#3b4b5a", lit: ["#4d6072", "#33414f"], litRatio: 0.1, glow: 0, roughness: 0.25, metalness: 0.6 };
const DAY_TOWN: FacadeStyle = { wall: "#cbc9c2", glass: "#8a9aa6", lit: ["#a3b2bd", "#76879a"], litRatio: 0.1, glow: 0, roughness: 0.7, metalness: 0.1 };

/** The residential towers of Sanchong behind the levee. Each is x, z, width, height, depth, and whether it is dark glass. */
const TOWERS: [number, number, number, number, number, boolean][] = [
  [215, -290, 30, 128, 26, false],
  [262, -318, 26, 150, 26, true],
  [318, -286, 34, 112, 28, false],
  [372, -330, 28, 138, 26, false],
  [150, -350, 32, 96, 28, false],
  [455, -300, 36, 120, 30, false],
  [-110, -310, 30, 92, 26, false],
  [-205, -335, 28, 118, 26, false],
  [-300, -295, 34, 104, 28, true],
  [-420, -330, 30, 126, 28, false],
  [40, -400, 30, 88, 26, false],
  [560, -340, 32, 108, 28, false],
];

/** Tile colours of the residential towers: beige, blue-grey, warm white, salmon tile, taupe, pale grey. */
const TOWER_WALLS = ["#e0d0b6", "#b4c0cc", "#ebe6dd", "#d9b9a4", "#c4b4a4", "#cfd2d0"];
const towerStyle = (wall: string): FacadeStyle => ({ wall, glass: "#7e93a4", lit: ["#a3b5c3", "#71879a"], litRatio: 0.12, glow: 0, roughness: 0.55, metalness: 0.2 });

/**
 * The relief that makes a box read as a Taiwanese apartment tower: a stone podium, corner
 * pilasters, balcony slabs every few floors on the faces toward the park, a parapet, and on the
 * roof the lift and machine room, water tanks, and often a frame "crown" or a mast. The glass
 * office towers get vertical fins and a setback glass crown instead. All of it, for every tower,
 * is one mesh coloured per vertex.
 */
function towerTrim() {
  const rand = rng(909);
  const parts: THREE.BufferGeometry[] = [];
  const add = (geo: THREE.BufferGeometry, color: string, shade = 1) => {
    const c = new THREE.Color(color).multiplyScalar(shade);
    const n = geo.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    // Cylinders and boxes differ in their attributes; keep only what every part has.
    geo.deleteAttribute("uv");
    parts.push(geo.index ? geo.toNonIndexed() : geo);
  };
  const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: string, shade = 1) =>
    add(new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z), color, shade);

  TOWERS.forEach(([x, z, w, h, d, dark], i) => {
    const y = TOWN_Y;
    const top = y + h;
    // The face turned toward the park, across x: towers to the right show their left side.
    const side = x > 0 ? -1 : 1;
    // Parapet around the roof.
    box(x, top + 0.6, z + d / 2, w + 0.6, 1.2, 0.5, dark ? "#3c4853" : "#bfbab0");
    box(x, top + 0.6, z - d / 2, w + 0.6, 1.2, 0.5, dark ? "#3c4853" : "#bfbab0");
    box(x + w / 2, top + 0.6, z, 0.5, 1.2, d, dark ? "#3c4853" : "#bfbab0");
    box(x - w / 2, top + 0.6, z, 0.5, 1.2, d, dark ? "#3c4853" : "#bfbab0");

    if (dark) {
      // Glass offices: slim vertical fins up the front and side, and a setback crown of glass.
      for (let f = -w / 2 + 2; f <= w / 2 - 2; f += 3.2) box(x + f, y + h / 2, z + d / 2 + 0.35, 0.35, h, 0.7, "#7b8792");
      for (let f = -d / 2 + 2; f <= d / 2 - 2; f += 3.2) box(x + side * (w / 2 + 0.35), y + h / 2, z + f, 0.7, h, 0.35, "#7b8792");
      box(x, top + 5, z, w * 0.72, 10, d * 0.72, "#4b5d6e");
      box(x, top + 10.4, z, w * 0.76, 0.8, d * 0.76, "#8a96a1");
      box(x + w * 0.2, top + 18, z, 0.5, 16, 0.5, "#9aa3ab");
      return;
    }

    const wall = TOWER_WALLS[i % TOWER_WALLS.length];
    const trim = new THREE.Color(wall).multiplyScalar(1.06).getStyle();
    // A podium of darker stone for the shops at street level.
    box(x, y + 5, z, w + 7, 10, d + 7, "#a59d92");
    box(x, y + 10.3, z, w + 8, 0.6, d + 8, "#cfcac2");
    // Corner pilasters, standing a little proud of the walls.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(x + sx * (w / 2), y + 10 + (h - 10) / 2, z + sz * (d / 2), 2, h - 10, 2, trim);
    // A shallow spine down the middle of the front, splitting it into two flats a floor.
    box(x, y + 10 + (h - 10) / 2, z + d / 2 + 0.4, 1.4, h - 10, 0.8, trim, 0.97);
    // Balcony slabs every third floor, on the front and on the side toward the park.
    for (let fy = y + 13; fy < top - 4; fy += 9.6) {
      box(x, fy, z + d / 2 + 0.75, w * 0.88, 0.5, 1.5, "#f1ede6");
      box(x, fy + 0.8, z + d / 2 + 1.45, w * 0.88, 1.1, 0.12, "#8796a3", 0.9);
      box(x + side * (w / 2 + 0.75), fy, z, 1.5, 0.5, d * 0.86, "#f1ede6");
    }
    // On the roof: the lift and machine room, and the water tanks.
    const room = 0.34 + rand() * 0.14;
    box(x - w * 0.12, top + 3.2, z - d * 0.1, w * room, 6.4, d * 0.38, trim, 0.94);
    for (const t of [-1, 1]) {
      const tank = new THREE.CylinderGeometry(1.5, 1.5, 2.6, 12).translate(x + w * 0.28, top + 1.3, z + t * d * 0.22);
      add(tank, "#d9dcdf");
    }
    // About half have a decorative frame crown: four posts and a beam ring above the roof.
    if (rand() < 0.55) {
      const fh = 6 + rand() * 4;
      const iw = w * 0.92;
      const id = d * 0.92;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(x + (sx * iw) / 2, top + fh / 2, z + (sz * id) / 2, 0.9, fh, 0.9, trim);
      box(x, top + fh, z + id / 2, iw + 0.9, 0.9, 0.9, trim);
      box(x, top + fh, z - id / 2, iw + 0.9, 0.9, 0.9, trim);
      box(x + iw / 2, top + fh, z, 0.9, 0.9, id, trim);
      box(x - iw / 2, top + fh, z, 0.9, 0.9, id, trim);
    } else {
      box(x - w * 0.12, top + 12, z - d * 0.1, 0.35, 11, 0.35, "#a8aeb3");
    }
  });
  return mergeGeometries(parts);
}

/** The towers of Sanchong behind the levee: varied tiles, glass offices, and the relief of balconies and roofs. */
function Towers() {
  const trim = useMemo(() => towerTrim(), []);
  const styles = useMemo(() => TOWER_WALLS.map(towerStyle), []);
  return (
    <group>
      {TOWERS.map(([x, z, w, h, d, dark], i) => (
        <Building key={i} position={[x, TOWN_Y, z]} size={[w, h, d]} style={dark ? DAY_DARK : styles[i % styles.length]} seed={60 + i} floor={3.2} bay={2.6} />
      ))}
      <mesh geometry={trim}>
        <meshStandardMaterial vertexColors roughness={0.75} metalness={0.05} />
      </mesh>
    </group>
  );
}

/** The far side of the town, beyond the first rows: taller, sparser, and paler in the haze. */
const DAY_FAR: FacadeStyle = { wall: "#c3c9cf", glass: "#8b9cab", lit: ["#a0afbc"], litRatio: 0.1, glow: 0, roughness: 0.6, metalness: 0.15 };

// ---- people out in the park ----

const PARK_LOOKS = {
  dad: { shirt: "#3f6fa8", legs: "#2f3540", skin: "#d9a884" },
  mum: { shirt: "#f1e6d2", legs: "#6b7f99", skin: "#e6bd98", longHair: true, hat: "#e7d9b8" },
  kid: { shirt: "#f2b93b", legs: "#e86a5b", skin: "#e6bd98", shorts: true, size: 0.6, hat: "#3f8fd0" },
  picnicMum: { shirt: "#c95b6e", legs: "#f0ece3", skin: "#e8c2a0", longHair: true },
  picnicKid: { shirt: "#7cc0e8", legs: "#3a4a63", skin: "#e8c2a0", shorts: true, size: 0.62 },
  kiteDad: { shirt: "#e9eef1", legs: "#7a6a55", skin: "#c99a72", hat: "#2d3a4f" },
  kiteKid: { shirt: "#e8483c", legs: "#2f3540", skin: "#d9a884", shorts: true, size: 0.66 },
  snapper: { shirt: "#5f8f62", legs: "#e7e1d3", skin: "#e6bd98", longHair: true, bag: "#d9c7a4" },
  grandpa: { shirt: "#c9c3b4", legs: "#585c62", skin: "#c99a72", hair: "#b8b8b4", hat: "#d8d0bc" },
  grandma: { shirt: "#8f6d9e", legs: "#4a4e57", skin: "#d9a884", hair: "#c4c2bd" },
  friendA: { shirt: "#2f3b4c", legs: "#c9b48e", skin: "#d9a884" },
  friendB: { shirt: "#f0a35e", legs: "#3e4f6b", skin: "#e6bd98", longHair: true, bag: "#3b3f45" },
} satisfies Record<string, Look>;

const FAMILY_WALK: P3[] = [
  [-46, 0, -16],
  [-20, 0, -19.5],
  [4, 0, -18.5],
  [32, 0, -21],
];
const OLD_COUPLE_WALK: P3[] = [
  [-90, 0, -108],
  [-30, 0, -112],
  [40, 0, -106],
  [95, 0, -114],
];

/** Where a person at `at`, facing `turn`, holds a kite line up. */
const kiteHand = (at: P3, turn: number, size = 1): P3 => [at[0] + Math.sin(turn) * 0.35 * size, 1.95 * size, at[2] + Math.cos(turn) * 0.35 * size];

/** A few people enjoying the park, all well away from the court: a family walk, a picnic, kites, a photo. */
function ParkPeople() {
  const L = PARK_LOOKS;
  const kiteAt: P3 = [13, 0, -50];
  const kiteTurn = -0.15 + Math.PI;
  const kidAt: P3 = [17.5, 0, -47];
  const kidTurn = 0.2 + Math.PI;
  const blanket: P3 = [-19, 0, -41];
  return (
    <group>
      <Stroll
        points={FAMILY_WALK}
        speed={0.85}
        offset={8}
        pause={9}
        members={[
          { side: -0.55, look: L.dad },
          { side: 0.15, look: L.mum },
          { side: 0.7, look: L.kid },
          { side: 1.5, dog: "#c99555" },
        ]}
      />
      <Stroll points={OLD_COUPLE_WALK} speed={0.7} offset={40} pause={12} members={[{ side: -0.35, look: L.grandpa }, { side: 0.35, look: L.grandma }]} />

      {/* A picnic on the grass. */}
      <mesh rotation-x={-Math.PI / 2} rotation-z={0.3} position={[blanket[0], 0.02, blanket[2]]} receiveShadow>
        <planeGeometry args={[2.2, 1.7]} />
        <meshStandardMaterial color="#d9534f" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={0.3} position={[blanket[0], 0.025, blanket[2]]}>
        <planeGeometry args={[1.5, 1.0]} />
        <meshStandardMaterial color="#f3ede2" roughness={1} />
      </mesh>
      <Person position={[blanket[0] - 0.5, 0.02, blanket[2] - 0.2]} facing={0.9} look={L.picnicMum} activity="lounge" seed={3} />
      <Person position={[blanket[0] + 0.55, 0.02, blanket[2] + 0.15]} facing={-2.2} look={L.picnicKid} activity="ground" seed={5} />

      {/* Kites over the lawn, as on any breezy weekend here. */}
      <Person position={kiteAt} facing={kiteTurn} look={L.kiteDad} activity="kite" seed={7} />
      <Kite hand={kiteHand(kiteAt, kiteTurn)} heading={kiteTurn} color="#e8483c" reach={30} height={24} seed={1} />
      <Person position={kidAt} facing={kidTurn} look={L.kiteKid} activity="kite" seed={9} />
      <Kite hand={kiteHand(kidAt, kidTurn, 0.66)} heading={kidTurn} color="#f2c230" reach={20} height={15} seed={4} />

      {/* A photo of the lookout, and two friends stopped for a chat. */}
      <Person position={[40, 0, -64]} facing={toward([40, -64], LOOKOUT)} look={L.snapper} activity="photo" seed={11} />
      <Person position={[-27, 0, -62]} facing={1.2} look={L.friendA} activity="chat" seed={13} />
      <Person position={[-26.1, 0, -61.6]} facing={-1.9} look={L.friendB} activity="stand" seed={15} />
    </group>
  );
}

const beyondLevees = (x: number, z: number) => z < LEVEE.back - 30 || z > FAR_LEVEE + 60;

/** Distance from a point on the ground to the bike path, roughly. */
function nearPath(x: number, z: number) {
  for (let i = 0; i < BIKE_PATH.length - 1; i++) {
    const [ax, , az] = BIKE_PATH[i];
    const [bx, , bz] = BIKE_PATH[i + 1];
    const t = Math.min(Math.max(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0), 1);
    if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < 7) return true;
  }
  return false;
}

/** Whether a tree here would stand between the court and the sign, the lookout or the walkway across the park. */
function inSightLine(x: number, z: number) {
  const bearing = Math.atan2(x - 3, 14 - z);
  if (z < 6 && bearing > -0.5 && bearing < 0.5) return true;
  return Math.abs(x - (LOOKOUT[0] - 132)) < 9 || Math.hypot(x - LOOKOUT[0], z - LOOKOUT[1]) < 16;
}

/** Where grass blades grow: the lawn, but not the court and its kerb, the brick path, the benches or the bike path. */
const meadowPark = (x: number, z: number) =>
  (Math.abs(x) > SW + 0.6 || Math.abs(z) > SL + 0.6) &&
  !(x > -SW - 16.4 && x < -SW && z > SL - 3.1 && z < SL - 0.1) &&
  !(x > SW && x < SW + 2.2 && z > -4.2 && z < 4.9) &&
  !nearPath(x, z);

/** The lawn of the floodway on a clear afternoon: the metro on the levee, Chenguang Bridge, and Sanchong beyond. */
export function ParkScene() {
  const grass = useMemo(() => mottledTexture("#4f8c36", "#69a646", "#3c732b", 1, 71), []);
  const asphalt = useMemo(() => mottledTexture("#8f9498", "#a3a8ab", "#7b8084", 1, 73), []);
  const brick = useMemo(() => pavingTexture("#b8553f", "#8f3f30", 4, 14, 75), []);
  const town = useMemo(() => mottledTexture("#9a9d98", "#aeb1ac", "#84877f", 1, 77), []);

  const lawn = useMemo(() => sheet([-9000, 9000], [LEVEE.toe - 2, FAR_LEVEE + 2], -0.03, 17), []);
  const levee = useMemo(() => leveeGeometry(9000, 17), []);
  const northTown = useMemo(() => sheet([-9000, 9000], [-9000, LEVEE.back - 13], TOWN_Y, 60), []);
  const southTown = useMemo(() => sheet([-9000, 9000], [FAR_LEVEE + 54, 9000], TOWN_Y, 60), []);
  const path = useMemo(() => ribbon(BIKE_PATH.map(([x, , z]) => [x, 0.04, z] as P3), 3.8, { segments: 160 }), []);

  const nearTrees: Placement[] = useMemo(
    () => [
      { x: -31, z: -24, s: 1.0, r: 0.4 },
      { x: -41, z: 6, s: 1.15, r: 2.0 },
      { x: 23, z: -13, s: 0.95, r: 3.3 },
      { x: 34, z: 9, s: 1.1, r: 5.1 },
      { x: -17, z: 27, s: 1.05, r: 1.2 },
      { x: 15, z: 31, s: 1.0, r: 4.2 },
      { x: 46, z: -22, s: 1.2, r: 0.9 },
      { x: -52, z: -30, s: 1.1, r: 2.7 },
    ],
    [],
  );
  const farTrees = useMemo(
    () =>
      scatter(
        81,
        64,
        { x: [-420, 460], z: [LEVEE.toe + 12, FAR_LEVEE - 12] },
        (x, z) => Math.hypot(x, z) > 62 && !nearPath(x, z) && !inSightLine(x, z),
        [0.85, 1.4],
      ),
    [],
  );

  return (
    <group>
      <mesh geometry={lawn} receiveShadow>
        <Surface surface="grass" metres={17} map={grass} roughness={1} {...layerOffset(LAYER.ground)} />
      </mesh>
      {/* The two levees that bound the floodway, with the town on the land behind each. */}
      <mesh geometry={levee}>
        <Surface surface="grass" metres={17} map={grass} roughness={1} />
      </mesh>
      <group rotation-y={Math.PI} position-z={FAR_LEVEE + LEVEE.toe}>
        <mesh geometry={levee}>
          <Surface surface="grass" metres={17} map={grass} roughness={1} />
        </mesh>
      </group>
      <mesh geometry={northTown}>
        <meshStandardMaterial map={town} roughness={1} />
      </mesh>
      <mesh geometry={southTown}>
        <meshStandardMaterial map={town} roughness={1} />
      </mesh>

      <SlopeSign text="新北大都會公園" x={-60} width={84} pixels={[2048, 300]} />
      <SlopeSign text="METROPOLITAN PARK" x={215} width={110} pixels={[2048, 180]} />

      {/* Around the court: a concrete kerb, a brick path to the gate, floodlight masts and a bench. */}
      <mesh position-y={-0.04} receiveShadow>
        <boxGeometry args={[SW * 2 + 0.5, 0.06, SL * 2 + 0.5]} />
        <Surface surface="concrete" metres={[SW * 2 + 0.5, SL * 2 + 0.5]} detail={0.4} color="#b9bbb6" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-SW - 8.2, 0.01, SL - 1.6]} receiveShadow>
        <planeGeometry args={[16, 2.6]} />
        <Surface surface="stone" metres={[16, 2.6]} detail={0.4} map={brick} roughness={0.9} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <LightMast key={`${sx}${sz}`} position={[sx * (SW + 0.7), 0, sz * (SL + 0.7)]} turn={Math.atan2(-sx, -sz)} />
        )),
      )}
      <Bench position={[SW + 1.0, 0, -2.5]} rotationY={-Math.PI / 2} wood="#a9b0b5" back={false} />
      <Bench position={[SW + 1.0, 0, 3.2]} rotationY={-Math.PI / 2} wood="#a9b0b5" back={false} />

      <mesh geometry={path.geo} receiveShadow>
        <Surface surface="asphalt" metres={3.8} map={asphalt} roughness={0.95} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-3} />
      </mesh>
      <Cyclist curve={path.curve} length={path.length} speed={5.2} offset={path.length * 0.5} shirt="#e9b93a" />
      <Cyclist curve={path.curve} length={path.length} speed={4.6} offset={path.length * 0.47} shirt="#3f8fd0" />
      <Cyclist curve={path.curve} length={path.length} speed={-5.6} offset={path.length * 0.2} shirt="#d8503f" />
      <ParkPeople />

      <Meadow seed={83} area={{ x: [-46, 46], z: [-46, 46] }} keep={meadowPark} y={-0.03} />
      <Plants kind="shade" items={nearTrees} />
      <Plants kind="shade" items={farTrees} shadows={false} />

      <Viaduct reach={2600} />
      <Station x={196} />
      <Train reach={1300} speed={21} offset={1150} z={-2.2} />
      <Train reach={1300} speed={-19} offset={300} z={2.2} />
      <ChenguangBridge />

      <Towers />
      <City seed={47} count={620} inner={250} outer={3600} minHeight={14} maxHeight={96} style={DAY_TOWN} y={TOWN_Y} keep={beyondLevees} />
      <City seed={53} count={240} inner={3600} outer={7000} minHeight={30} maxHeight={150} style={DAY_FAR} y={TOWN_Y} keep={beyondLevees} />
      <Mountains />
      <Cloudscape sun={SCENES.park.sun} seed={31} banks={26} lit="#ffffff" shade="#a7b6c9" rim="#ffffff" wisps="#f6f9ff" flecks={12} fleck="#dfe8f3" band="#e4ecf4" opacity={0.95} />
      {/* Planes on the approach to Songshan pass low over Sanchong; a jet cruises high above with a trail. */}
      <Airliner from={[-9000, 1500, -7000]} to={[9000, 700, -2500]} period={90} offset={20} scale={1.4} />
      <Airliner from={[10000, 5200, -14000]} to={[-10000, 5600, -11000]} period={150} offset={60} contrail={2600} scale={1.3} />
    </group>
  );
}
