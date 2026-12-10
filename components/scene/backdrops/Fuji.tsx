"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { MeshReflectorMaterial, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { playChime } from "@/lib/sound";
import { TapTarget, useTaps, Veil } from "../props/eggs";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COURT } from "@/lib/court";
import { LAYER, layerOffset } from "../layers";
import { Bench } from "../props/furniture";
import { Petals, Ripples } from "../props/ambient";
import { Meadow } from "../props/grass";
import { Plants, scatter, type Placement } from "../props/plants";
import { OnBench, Person, SEAT, Stroll, type Look } from "../props/people";
import { glowTexture, mottledTexture, plankTexture, rng } from "../textures";
import { Surface } from "../materials/Surface";
import { Airliner, Cloudscape } from "../props/sky";
import { SCENES } from "@/lib/scenes";

const { surroundHalfW, surroundHalfL } = COURT;

// The court is on a grass terrace on the south shore of a lake. The mountain is across the water, to the north (-z).
const LAKE_Y = -1.2;

/** Where the shore is at `x`: land is everything south of this line. */
function shoreAt(x: number) {
  return -23 - 5 * Math.sin(x / 31 + 0.6) - 9 * Math.sin(x / 97 + 2.1) - 16 * Math.sin(x / 410);
}

// The mountain is drawn larger and nearer than life, as a long lens would show it from the lake.
const FUJI = { at: [-1000, LAKE_Y - 30, -10430] as [number, number, number], height: 2600, radius: 9000 };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/**
 * Mount Fuji: a cone whose slope steepens toward the summit, cut by gullies, with a crater at the top.
 * Forest covers the foot, bare scree the middle, and snow the upper slopes, reaching lower in the gullies.
 */
function fujiGeometry() {
  const { height: H, radius: R } = FUJI;
  const rings = 96;
  const spokes = 420;
  const k = 2.0;
  const rand = rng(3776);
  const waves = (n: number, lo: number, hi: number) =>
    Array.from({ length: n }, () => ({ f: lo + Math.floor(rand() * (hi - lo)), p: rand() * Math.PI * 2, a: 0.4 + rand() * 0.6 }));
  const gullies = waves(7, 6, 46);
  const streaks = waves(8, 30, 120);
  // Many narrow ravines running straight down the slopes, where the snow lies longer.
  const ravines = waves(28, 40, 140);
  const sum = (set: { f: number; p: number; a: number }[], angle: number) =>
    set.reduce((s, w) => s + Math.sin(angle * w.f + w.p) * w.a, 0) / (set.length * 0.5);

  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const forest = new THREE.Color("#3f5b4c");
  const scree = new THREE.Color("#665f6c");
  const snow = new THREE.Color("#f8fafd");
  const c = new THREE.Color();
  const crater = 0.028;

  for (let ir = 0; ir <= rings; ir++) {
    // Rings crowd toward the summit, where the shape matters most.
    const t = Math.pow(ir / rings, 1.7);
    for (let is = 0; is < spokes; is++) {
      const angle = (is / spokes) * Math.PI * 2;
      const tt = Math.max(t, crater);
      let h = (H * (Math.exp(-k * tt) - Math.exp(-k))) / (1 - Math.exp(-k));
      // Gullies fade out toward the summit and the foot.
      h += H * 0.03 * sum(gullies, angle) * Math.sin(Math.PI * Math.min(1, t * 2.4)) * (1 - t);
      if (t < crater) h -= 70 * (1 - t / crater);
      else if (t < crater * 1.6) h += 26 * sum(streaks, angle * 0.2);
      // The ravines are deepest on the middle slopes and fade out at the summit and the foot.
      const ravine = THREE.MathUtils.clamp(sum(ravines, angle) * 2.5, -1.5, 1.5);
      const cut = Math.sin(Math.PI * Math.min(1, t * 1.8)) * (1 - t);
      h -= H * 0.009 * Math.max(0, -ravine) * cut;
      const r = t * R;
      positions.push(Math.cos(angle) * r, h, Math.sin(angle) * r);

      const level = h / H;
      // Snow reaches further down in the ravines and thins on the ridges between them.
      const line = 0.5 + 0.1 * sum(streaks, angle) + 0.05 * sum(gullies, angle) + 0.07 * ravine * Math.min(1, cut * 3);
      c.copy(forest).lerp(scree, smooth(0.2, 0.36, level + 0.03 * sum(gullies, angle)));
      c.lerp(snow, smooth(line - 0.04, line + 0.05, level));
      // Rock showing through on the upper ridges.
      if (ravine > 0.55 && level > line) c.lerp(scree, 0.25 * smooth(0.55, 1.1, ravine) * (1 - smooth(0.85, 0.95, level)));
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let ir = 0; ir < rings; ir++) {
    for (let is = 0; is < spokes; is++) {
      const a = ir * spokes + is;
      const b = ir * spokes + ((is + 1) % spokes);
      const d = a + spokes;
      const e = b + spokes;
      index.push(a, b, d, b, e, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function MountFuji() {
  const geo = useMemo(() => fujiGeometry(), []);
  return (
    <>
      <mesh geometry={geo} position={FUJI.at}>
        <meshStandardMaterial vertexColors roughness={0.95} />
      </mesh>
      {/* A soft morning sky: cumulus resting along the ranges, high cirrus, and a jet far up. */}
      <Cloudscape
        sun={SCENES.fuji.sun}
        seed={58}
        banks={12}
        lit="#ffffff"
        shade="#e8edf5"
        rim="#fff3e0"
        wisps="#fbf1e6"
        flecks={16}
        fleck="#f3ece6"
        band="#f6e2d0"
        opacity={0.7}
      />
      <Airliner from={[-12000, 6200, -16000]} to={[12000, 6600, -13000]} period={180} offset={30} contrail={3000} />
      <DiamondFuji />
    </>
  );
}

/** A star of light: a soft core with long thin rays, as the sun glints off a lens. */
function starburstTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const core = ctx.createRadialGradient(c, c, 0, c, c, c * 0.5);
  core.addColorStop(0, "rgba(255,255,255,1)");
  core.addColorStop(0.15, "rgba(255,240,210,0.7)");
  core.addColorStop(1, "rgba(255,200,140,0)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);
  ctx.translate(c, c);
  for (let i = 0; i < 8; i++) {
    const long = i % 2 === 0 ? 1 : 0.55;
    const ray = ctx.createLinearGradient(0, 0, c * long, 0);
    ray.addColorStop(0, "rgba(255,250,235,0.95)");
    ray.addColorStop(1, "rgba(255,220,170,0)");
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(c * long, 0);
    ctx.lineTo(0, 3);
    ctx.fill();
    ctx.rotate(Math.PI / 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The sun's disc: solid to its edge, then a short soft fringe. */
function sunTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.6, "rgba(255,250,235,1)");
  g.addColorStop(0.7, "rgba(255,230,190,0.5)");
  g.addColorStop(1, "rgba(255,200,140,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const DIAMOND_LENGTH = 13;
/** The sun's apparent radius in radians: a little larger than life, so it reads at this distance. */
const SUN_R = 0.016;

/**
 * Diamond Fuji: the sun setting exactly onto the summit, so that for a moment it sits on the
 * crater like a jewel. Tap the mountain to see it. The sun sinks behind the real peak, which
 * hides it, and a burst of light flares as it touches the rim.
 */
function DiamondFuji() {
  const { camera, clock } = useThree();
  const [since, setSince] = useState<number | null>(null);
  const tap = useTaps(1, () => {
    if (since !== null && clock.elapsedTime - since < DIAMOND_LENGTH) return;
    setSince(clock.elapsedTime);
    playChime();
  });
  const summit = useMemo(() => new THREE.Vector3(FUJI.at[0], FUJI.at[1] + FUJI.height - 25, FUJI.at[2]), []);
  const glow = useMemo(() => glowTexture(), []);
  const disc = useMemo(() => sunTexture(), []);
  const star = useMemo(() => starburstTexture(), []);
  const sun = useRef<THREE.Sprite>(null);
  const halo = useRef<THREE.Sprite>(null);
  const flare = useRef<THREE.Sprite>(null);
  useFrame(() => {
    if (!sun.current || !halo.current || !flare.current || since === null) return;
    const t = clock.elapsedTime - since;
    const look = summit.clone().sub(camera.position).normalize();
    // How high above the peak the sun's centre is, as an angle: it sinks from well above to just below.
    const k = THREE.MathUtils.lerp(4 * SUN_R, -1.6 * SUN_R, THREE.MathUtils.smoothstep(t, 1.5, DIAMOND_LENGTH - 2));
    const fade = THREE.MathUtils.smoothstep(t, 0, 1.2) * (1 - THREE.MathUtils.smoothstep(t, DIAMOND_LENGTH - 1.2, DIAMOND_LENGTH));
    const at = look.clone().add(new THREE.Vector3(0, k, 0)).normalize();
    sun.current.position.copy(camera.position).addScaledVector(at, 28000);
    (sun.current.material as THREE.SpriteMaterial).opacity = fade;
    halo.current.position.copy(camera.position).addScaledVector(at, 27000);
    (halo.current.material as THREE.SpriteMaterial).opacity = 0.55 * fade;
    // The flare sits in front of the mountain, so it shows over it, and peaks as the sun all but sets.
    // That is the moment only a sliver of the disc still shows over the summit.
    const touch = Math.exp(-(((k + 0.55 * SUN_R) / (0.4 * SUN_R)) ** 2));
    flare.current.position.copy(camera.position).addScaledVector(look, 8000);
    flare.current.material.opacity = touch * fade;
    flare.current.material.rotation = t * 0.08;
    flare.current.scale.setScalar(1800 + 1600 * touch);
  });
  return (
    <group>
      <TapTarget position={[FUJI.at[0], FUJI.at[1] + FUJI.height / 2, FUJI.at[2] + 1500]} size={[9000, FUJI.height, 400]} onClick={tap} />
      {/* Dusk: the sky and the far mountain dim and warm, so the low sun can shine against them. */}
      {since !== null && <Veil key={since} since={since} length={DIAMOND_LENGTH} color="#3b2438" opacity={0.62} radius={7000} fadeIn={1.5} fadeOut={2} />}
      <group visible={since !== null}>
        <sprite ref={halo} scale={[9000, 9000, 1]} renderOrder={2}>
          <spriteMaterial map={glow} color="#ff9a4a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
        </sprite>
        <sprite ref={sun} scale={[(SUN_R / 0.6) * 2 * 28000, (SUN_R / 0.6) * 2 * 28000, 1]} renderOrder={3}>
          <spriteMaterial map={disc} color={[1.6, 1.45, 1.2]} transparent opacity={0} depthWrite={false} toneMapped={false} fog={false} />
        </sprite>
        <sprite ref={flare} renderOrder={10}>
          <spriteMaterial map={star} color={[2, 1.85, 1.6]} transparent opacity={0} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
        </sprite>
      </group>
    </group>
  );
}

/** The wooded ridges that close in the lake on either side, and the lower hills behind the court. */
function Foothills() {
  const geo = useMemo(() => {
    const rand = rng(55);
    const parts: THREE.BufferGeometry[] = [];
    const add = (yaw: number, dist: number, r: number, h: number) => {
      const lump = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      lump.scale(r, h, r * (0.7 + rand() * 0.6));
      lump.rotateY(rand() * Math.PI);
      // `yaw` is measured from north, clockwise toward the east.
      lump.translate(Math.sin(yaw) * dist, LAKE_Y - 4, -Math.cos(yaw) * dist);
      parts.push(lump);
    };
    for (const side of [-1, 1]) {
      // Ridges on each side of the mountain, leaving the view north across the lake open.
      for (let i = 0; i < 13; i++) {
        const yaw = side * (0.62 + rand() * 1.5) + (side < 0 ? -0.12 : 0);
        add(yaw, 2300 + rand() * 2600, 700 + rand() * 900, 260 + rand() * 520);
      }
    }
    for (let i = 0; i < 16; i++) add(Math.PI + (rand() - 0.5) * 2.4, 3200 + rand() * 3200, 900 + rand() * 1200, 300 + rand() * 500);
    return mergeGeometries(parts);
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#4c6a57" roughness={1} />
    </mesh>
  );
}

/** A band of morning mist lying on the water, as a ring around the court so it shows from every side. */
function Mist({ radius, y, height, opacity }: { radius: number; y: number; height: number; opacity: number }) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.55, "rgba(255,255,255,0.9)");
    g.addColorStop(0.8, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  return (
    <mesh position-y={y + height / 2}>
      <cylinderGeometry args={[radius, radius, height, 72, 1, true]} />
      <meshBasicMaterial map={map} color="#f4f7fb" transparent opacity={opacity} depthWrite={false} side={THREE.BackSide} fog={false} />
    </mesh>
  );
}

/** The land as one flat sheet whose north edge follows the shore, `offset` metres out into the lake. */
function landGeometry(offset: number) {
  const shape = new THREE.Shape();
  const reach = 9000;
  // Drawn in the x–y plane with y = -z, then laid flat.
  shape.moveTo(-reach, -reach);
  shape.lineTo(reach, -reach);
  for (let x = reach; x >= -reach; x -= Math.abs(x) < 400 ? 4 : 60) shape.lineTo(x, -(shoreAt(x) - offset));
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  // Texture coordinates in metres, so the ground texture can repeat.
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 14, uv.getY(i) / 14);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

const TIMBER = "#7c5b3c";

/** A small timber hut with a gabled roof, for storing nets and paddles. Its door faces +z. */
function Hut({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const boards = useMemo(() => plankTexture(TIMBER, 1, 5, 41), []);
  const shingles = useMemo(() => plankTexture("#4a4744", 6, 1, 43), []);
  const w = 4.4;
  const d = 3.4;
  const wallH = 2.5;
  const rise = 1.25;
  const slope = Math.atan2(rise, w / 2);
  const rafter = Math.hypot(w / 2, rise) + 0.5;
  const gable = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [rise]);
  const wood = <Surface surface="wood" metres={[w, wallH]} turned map={boards} roughness={0.9} />;
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={0.1} receiveShadow castShadow>
        <boxGeometry args={[w + 1.4, 0.2, d + 2.2]} />
        <Surface surface="wood" metres={[w + 1.4, d + 2.2]} turned color="#8d6f4f" map={boards} roughness={0.9} />
      </mesh>
      <mesh position-y={0.2 + wallH / 2} castShadow receiveShadow>
        <boxGeometry args={[w, wallH, d]} />
        {wood}
      </mesh>
      {[d / 2, -d / 2].map((z) => (
        <mesh key={z} geometry={gable} position={[0, 0.2 + wallH, z]} rotation-y={z < 0 ? Math.PI : 0}>
          {/* A shape's texture coordinates are its own, in metres. */}
          <Surface surface="wood" metres={1} turned map={boards} roughness={0.9} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[(side * w) / 4, 0.2 + wallH + rise / 2 + 0.06, 0]} rotation-z={-side * slope} castShadow>
          <boxGeometry args={[rafter, 0.09, d + 0.9]} />
          <meshStandardMaterial map={shingles} roughness={0.85} />
        </mesh>
      ))}
      {/* Door, window and a porch post on each side of the step. */}
      <mesh position={[-0.7, 0.2 + 1.0, d / 2 + 0.01]}>
        <planeGeometry args={[0.95, 2.0]} />
        <meshStandardMaterial color="#4f3a28" roughness={0.8} />
      </mesh>
      <mesh position={[0.95, 0.2 + 1.45, d / 2 + 0.01]}>
        <planeGeometry args={[1.1, 0.85]} />
        <meshStandardMaterial color="#2c3a40" roughness={0.15} metalness={0.4} emissive="#ffd9a0" emissiveIntensity={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (w / 2 + 0.2), 0.2 + wallH / 2, d / 2 + 0.85]} castShadow>
          <boxGeometry args={[0.12, wallH, 0.12]} />
          <meshStandardMaterial color="#5f452e" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** A plank jetty running out into the lake, with a rowing boat tied alongside. It runs toward -z. */
function Jetty({ position, length }: { position: [number, number, number]; length: number }) {
  const boards = useMemo(() => plankTexture("#8a6b4b", 1, length / 0.3, 47), [length]);
  const posts = useMemo(() => Array.from({ length: Math.floor(length / 3) + 1 }, (_, i) => -i * 3), [length]);
  const hull = useMemo(() => {
    // A shallow boat hull: half an ellipsoid, open at the top.
    const geo = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    geo.scale(0.72, 0.5, 2.0);
    return geo;
  }, []);
  return (
    <group position={position}>
      <mesh position={[0, 0.3, -length / 2]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.08, length]} />
        <Surface surface="wood" metres={[1.5, length]} turned map={boards} roughness={0.9} />
      </mesh>
      {posts.flatMap((z) =>
        [-0.7, 0.7].map((x) => (
          <mesh key={`${x}${z}`} position={[x, -0.3, z]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 1.9, 8]} />
            <meshStandardMaterial color="#5c4631" roughness={0.95} />
          </mesh>
        )),
      )}
      <group position={[1.75, LAKE_Y - position[1] + 0.32, -length + 3.4]} rotation-y={0.12}>
        <mesh geometry={hull}>
          <meshStandardMaterial color="#b9442f" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
        {[-0.7, 0.6].map((z) => (
          <mesh key={z} position={[0, -0.06, z]}>
            <boxGeometry args={[1.3, 0.04, 0.24]} />
            <meshStandardMaterial color="#c9a674" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Lichened boulders, as one mesh. Each entry is x, z, size. */
function Rocks({ items }: { items: [number, number, number][] }) {
  const geo = useMemo(() => {
    const rand = rng(88);
    return mergeGeometries(
      items.map(([x, z, s]) => {
        const rock = new THREE.IcosahedronGeometry(1, 1);
        const p = rock.attributes.position;
        // Knock the sphere out of round. Vertices at the same spot must move together, or the faces split apart.
        for (let i = 0; i < p.count; i++) {
          const key = Math.sin(p.getX(i) * 12.9 + p.getY(i) * 78.2 + p.getZ(i) * 37.7) * 43758.5;
          const f = 0.82 + (key - Math.floor(key)) * 0.36;
          p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f);
        }
        rock.scale(s * (0.9 + rand() * 0.5), s * (0.5 + rand() * 0.3), s * (0.8 + rand() * 0.5));
        rock.rotateY(rand() * Math.PI);
        rock.translate(x, s * 0.18, z);
        rock.computeVertexNormals();
        return rock;
      }),
    );
  }, [items]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color="#85868a" roughness={0.95} flatShading />
    </mesh>
  );
}

const ROCKS: [number, number, number][] = [
  [-7.2, -15.5, 0.7],
  [-5.9, -16.3, 0.4],
  [7.4, -17.8, 0.85],
  [8.7, -17.0, 0.45],
  [-16.5, -22.5, 1.1],
  [-3.2, -24.5, 0.9],
  [3.8, -25.6, 0.6],
  [13.5, -24.2, 1.2],
  [-9.5, 11.5, 0.5],
  [9.0, 12.4, 0.6],
  [-22, -19, 0.8],
  [20.5, -21.5, 0.7],
];

const onShore = (x: number, z: number) => z > shoreAt(x) + 4;
const offCourt = (x: number, z: number) => Math.abs(x) > surroundHalfW + 2.2 || Math.abs(z) > surroundHalfL + 2.2;

/** Somewhere on the lake in front of the terrace, for a ring on the water. */
const rippleSpot = (): [number, number] => {
  const x = -60 + Math.random() * 120;
  return [x, shoreAt(x) - 4 - Math.random() * 55];
};

/** Where grass blades grow: the terrace, but not the court, the gravel path or under the hut. */
const meadowFuji = (x: number, z: number) =>
  onShore(x, z) &&
  (Math.abs(x) > surroundHalfW + 0.6 || Math.abs(z) > surroundHalfL + 0.6) &&
  !(x > 5.1 && x < 12.1 && z > -1.1 && z < 1.1) &&
  !(x > 9.9 && x < 12.1 && z > -6.3 && z < 32) &&
  !(x > 6 && x < 16.5 && z > -14.5 && z < -4.5);

// ---- people out on a spring morning ----

const LAKE_LOOKS = {
  hikerA: { shirt: "#c4473a", legs: "#3b4048", skin: "#e8c2a0", hat: "#3b4048", bag: "#2f4a5e", sleeves: true },
  hikerB: { shirt: "#2f6f8f", legs: "#6b6150", skin: "#e8c2a0", longHair: true, hat: "#e9e1cc", bag: "#a6462f", sleeves: true },
  old: { shirt: "#8a8f7a", legs: "#4a4e57", skin: "#e2b48c", hair: "#c4c2bd", sleeves: true },
  oldB: { shirt: "#d9c7a8", legs: "#5b5048", skin: "#e8c2a0", hair: "#b8b6b0", sleeves: true },
  mum: { shirt: "#f0d6dc", legs: "#56606e", skin: "#ecc9a6", longHair: true, sleeves: true },
  kid: { shirt: "#f2c230", legs: "#3f6fa8", skin: "#ecc9a6", size: 0.58, hat: "#e8483c" },
  angler: { shirt: "#6f7d5a", legs: "#3a3e45", skin: "#d9ac84", hat: "#c9b994", sleeves: true },
} satisfies Record<string, Look>;

/** A walk along the shore, beyond the trees to the right. */
const SHORE_WALK: [number, number, number][] = [16, 30, 45, 62].map((x) => [x, 0, shoreAt(x) + 5]);

/** A lakeside terrace on a clear spring morning: cherry trees in bloom, a timber hut, and Mount Fuji across the water. */
/** Metres of lake one tile of the ripple pattern covers. */
const RIPPLE_TILE = 16;
const LAKE_R = 30000;

/**
 * The lake: a mirror of the mountain and sky, broken up by small wind ripples that drift across
 * it. Near the shore the ripples wobble the reflection and catch the sun in glints; far off they
 * are finer than a pixel and average out, so the mountain's reflection stays clean, as on a calm
 * morning.
 */
function Lake() {
  const normals = useTexture("/assets/shared/water/normals.webp");
  const ripples = useMemo(() => {
    const t = normals.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, [normals]);
  const geometry = useMemo(() => {
    const g = new THREE.CircleGeometry(LAKE_R, 72);
    // The reflector samples its ripples with the mesh's own uv, so the uv itself carries the repeat.
    const uv = g.attributes.uv;
    const k = (LAKE_R * 2) / RIPPLE_TILE;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k);
    return g;
  }, []);
  const flow = useRef({ value: new THREE.Vector2() });
  const material = useRef<THREE.MeshStandardMaterial>(null);

  // Drift the ripples in two directions at once: in the reflection, through a uniform patched into
  // the reflector's shader, and in the lighting, through the texture's own offset.
  useLayoutEffect(() => {
    const m = material.current;
    if (!m) return;
    // The reflector's own patch, from its class: an effect that runs twice must not wrap its own wrapper.
    const base = (Object.getPrototypeOf(m) as THREE.Material).onBeforeCompile.bind(m);
    m.onBeforeCompile = (shader, renderer) => {
      base(shader, renderer);
      shader.uniforms.rippleFlow = flow.current;
      shader.fragmentShader = shader.fragmentShader
        .replace("uniform float mixContrast;", "uniform float mixContrast;\nuniform vec2 rippleFlow;")
        .replace(
          "vec4 normalColor = texture2D(normalMap, vUv * normalScale);",
          `vec4 normalColor = 0.5 * ( texture2D(normalMap, vUv + rippleFlow) + texture2D(normalMap, vUv * 0.71 - rippleFlow.yx * 1.3) );`,
        )
        .replace("normal_uv = coord.xy + coord.z * my_normal.xz * 0.05;", "normal_uv = coord.xy + coord.z * my_normal.xz * 0.012;");
    };
    m.customProgramCacheKey = () => "lake-ripples";
    m.needsUpdate = true;
  }, []);
  useFrame((_, dt) => {
    const f = flow.current.value;
    f.x += dt * 0.018;
    f.y += dt * 0.011;
    material.current?.normalMap?.offset.copy(f);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={LAKE_Y} geometry={geometry}>
      <MeshReflectorMaterial
        // The reflector is a standard material underneath, which is all this needs of it.
        ref={material as never}
        color="#7397b8"
        resolution={1024}
        blur={[180, 50]}
        mixBlur={0.5}
        mixStrength={1.05}
        mixContrast={1}
        mirror={0.72}
        depthScale={0}
        roughness={0.12}
        metalness={0.1}
        normalMap={ripples}
        normalScale={new THREE.Vector2(0.18, 0.18)}
      />
    </mesh>
  );
}

export function FujiScene() {
  const grass = useMemo(() => mottledTexture("#6c9756", "#88ad63", "#557f47", 1, 61), []);
  const shingle = useMemo(() => mottledTexture("#a59c8c", "#c2bbac", "#877e70", 1, 63), []);
  const gravel = useMemo(() => mottledTexture("#b7ae9e", "#d0c9bb", "#978e7f", 3, 65), []);
  const lawn = useMemo(() => landGeometry(0), []);
  const beach = useMemo(() => landGeometry(4.5), []);

  const cherries: Placement[] = useMemo(
    () => [
      { x: -10.2, z: -14.5, s: 1.05, r: 0.4 },
      { x: -13.5, z: -3.5, s: 1.2, r: 2.2 },
      { x: -11.5, z: 8.5, s: 1.0, r: 4.1 },
      { x: 9.2, z: -16.5, s: 0.95, r: 1.3 },
      { x: 17.5, z: -12, s: 1.15, r: 3.0 },
      { x: 15, z: 6.5, s: 1.1, r: 5.2 },
      { x: -24, z: -13, s: 1.2, r: 0.9 },
      { x: 4, z: 19, s: 1.1, r: 2.6 },
      { x: -8, z: 21, s: 1.0, r: 1.7 },
    ],
    [],
  );
  const pines: Placement[] = useMemo(
    () => [
      { x: -19, z: -17.5, s: 1.0, r: 0.7 },
      { x: 24.5, z: -17, s: 1.1, r: 3.6 },
      { x: -20, z: 4, s: 0.95, r: 2.2 },
      { x: 21, z: 14, s: 1.0, r: 5.0 },
    ],
    [],
  );
  const cedars = useMemo(
    () => scatter(91, 150, { x: [-190, 190], z: [-40, 210] }, (x, z) => onShore(x, z) && Math.hypot(x, z * 0.8) > 27 && (Math.abs(x) > 34 || z > 22), [0.8, 1.35]),
    [],
  );
  const tufts = useMemo(
    () => scatter(93, 170, { x: [-30, 30], z: [-30, 26] }, (x, z) => onShore(x, z) && offCourt(x, z) && !(x > 5 && x < 13 && Math.abs(z) < 1.4), [0.7, 1.5]),
    [],
  );
  const bushes = useMemo(
    () => scatter(95, 26, { x: [-32, 32], z: [-26, 28] }, (x, z) => onShore(x, z) && Math.hypot(x, z * 0.7) > 13 && Math.abs(x - 11) > 3, [0.8, 1.5]),
    [],
  );

  return (
    <group>
      {/* The lake, still enough to mirror the mountain, with a light breeze rippling it near the shore. */}
      <Lake />

      {/* The shore: a strip of shingle at the waterline, and the grass terrace above it. */}
      <mesh geometry={beach} position-y={LAKE_Y + 0.12} receiveShadow>
        <Surface surface="gravel" metres={14} map={shingle} roughness={1} />
      </mesh>
      <mesh geometry={lawn} position-y={-0.03} receiveShadow>
        <Surface surface="grass" metres={14} map={grass} roughness={1} {...layerOffset(LAYER.ground)} />
      </mesh>

      {/* A gravel path from the gate to the hut and away through the trees. */}
      {(
        [
          [8.6, 0, 6.4, 1.7],
          [11, -2.6, 1.7, 6.9],
          [11, 16, 1.7, 30.3],
        ] as const
      ).map(([x, z, w, d], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, -0.015 + i * 0.001, z]} receiveShadow>
          <planeGeometry args={[w, d]} />
          {/* Where two runs overlap, the later one stays on top. */}
          <Surface surface="gravel" metres={[w, d]} map={gravel} roughness={1} {...layerOffset(LAYER.path + i * 0.3)} />
        </mesh>
      ))}
      <Hut position={[11, 0, -9.4]} />
      <Bench position={[-8.6, 0, -13.2]} rotationY={Math.PI} wood="#8a6a4a" />
      <Bench position={[7.6, 0, 4.2]} rotationY={-Math.PI / 2} wood="#8a6a4a" />
      <Jetty position={[-15.5, 0, shoreAt(-15.5) + 2]} length={15} />
      <Rocks items={ROCKS} />

      {/* People: an old couple on the bench, someone at the end of the jetty, a mother and child at the water, hikers on the shore. */}
      <OnBench
        position={[-8.6, 0, -13.2]}
        rotationY={Math.PI}
        people={[
          { look: LAKE_LOOKS.old, x: -0.42 },
          { look: LAKE_LOOKS.oldB, x: 0.4 },
        ]}
      />
      <Person position={[-15.2, 0.34 - SEAT, shoreAt(-15.5) + 2 - 14.75]} facing={Math.PI} look={LAKE_LOOKS.angler} activity="sit" seed={4} />
      <Person position={[3.5, 0, shoreAt(3.5) + 3]} facing={Math.PI + 0.2} look={LAKE_LOOKS.mum} activity="chat" seed={6} />
      <Person position={[4.3, 0, shoreAt(4.3) + 2.6]} facing={Math.PI - 0.3} look={LAKE_LOOKS.kid} activity="stand" seed={8} />
      <Stroll points={SHORE_WALK} speed={0.9} offset={12} pause={10} members={[{ side: -0.35, look: LAKE_LOOKS.hikerA }, { side: 0.35, look: LAKE_LOOKS.hikerB }]} />

      <Plants kind="cherry" items={cherries} />
      <Plants kind="pine" items={pines} />
      <Plants kind="cedar" items={cedars} shadows={false} />
      <Plants kind="shrub" items={bushes} />
      <Plants kind="grass" items={tufts} shadows={false} />
      <Petals trees={cherries} />
      <Ripples y={LAKE_Y} spot={rippleSpot} />
      <Meadow seed={97} area={{ x: [-34, 34], z: [-30, 30] }} keep={meadowFuji} colors={["#4f7a3f", "#93b866"]} y={-0.03} />

      <MountFuji />
      <Foothills />
      <Mist radius={1500} y={LAKE_Y + 6} height={170} opacity={0.42} />
      <Mist radius={2600} y={LAKE_Y + 40} height={300} opacity={0.32} />
    </group>
  );
}
