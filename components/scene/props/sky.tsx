"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { rng } from "../textures";

type Vec3 = [number, number, number];

const BILLOWS = 3;

/** Puffs of cumulus, side by side in one strip: lumpy cauliflowers of soft round billows, feathered at the edge. */
function billowAtlas(seed: number) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size * BILLOWS;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = rng(seed);
  for (let cell = 0; cell < BILLOWS; cell++) {
    for (let i = 0; i < 22; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * size * 0.24;
      const x = cell * size + size / 2 + Math.cos(a) * d;
      // Fuller on top, flatter underneath, as cumulus are.
      const y = size / 2 + Math.sin(a) * d * 0.75 - size * 0.04;
      const r = size * (0.12 + rand() * 0.14);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.85)");
      g.addColorStop(0.7, "rgba(255,255,255,0.6)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A wisp of high cirrus: fine fibres drawn out along the wind. */
function streakTexture(seed: number) {
  const w = 512;
  const h = 96;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const rand = rng(seed);
  ctx.filter = "blur(2px)";
  for (let i = 0; i < 70; i++) {
    const y = h / 2 + (rand() - 0.5) * h * 0.55;
    const x0 = rand() * w * 0.5;
    const len = w * (0.25 + rand() * 0.5);
    const g = ctx.createLinearGradient(x0, 0, x0 + len, 0);
    const a = 0.08 + rand() * 0.18;
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.3, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 1 + rand() * 3;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo(x0 + len / 2, y + (rand() - 0.5) * 14, x0 + len, y + (rand() - 0.5) * 10);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type Puff = { at: Vec3; size: [number, number]; color: THREE.Color; opacity: number; map: number; tilt?: number };

/**
 * Every puff as one quad in a single geometry, so a whole sky of cloud is one draw call. The clouds
 * are kilometres off and the camera stays within metres of the origin, so each quad is turned to
 * face the origin once rather than every frame. Drawn far to near so the overlaps blend in order.
 */
function puffGeometry(puffs: Puff[], cells: number) {
  const sorted = [...puffs].sort((a, b) => Math.hypot(...b.at) - Math.hypot(...a.at));
  const position = new Float32Array(sorted.length * 12);
  const uv = new Float32Array(sorted.length * 8);
  const color = new Float32Array(sorted.length * 16);
  const index: number[] = [];
  const at = new THREE.Vector3();
  const toward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  sorted.forEach((p, i) => {
    at.set(...p.at);
    toward.copy(at).negate().normalize();
    right.crossVectors(Y, toward).normalize();
    up.crossVectors(toward, right);
    if (p.tilt) {
      right.applyAxisAngle(toward, p.tilt);
      up.applyAxisAngle(toward, p.tilt);
    }
    const [w, h] = p.size;
    const u0 = p.map / cells;
    const u1 = (p.map + 1) / cells;
    [
      [-1, -1, u0, 0],
      [1, -1, u1, 0],
      [1, 1, u1, 1],
      [-1, 1, u0, 1],
    ].forEach(([sx, sy, u, v], k) => {
      corner
        .copy(at)
        .addScaledVector(right, (sx * w) / 2)
        .addScaledVector(up, (sy * h) / 2);
      position.set([corner.x, corner.y, corner.z], (i * 4 + k) * 3);
      uv.set([u, v], (i * 4 + k) * 2);
      color.set([p.color.r, p.color.g, p.color.b, p.opacity], (i * 4 + k) * 4);
    });
    const o = i * 4;
    index.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  // Four components: the alpha carries each puff's opacity.
  g.setAttribute("color", new THREE.BufferAttribute(color, 4));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

/**
 * Banks of cloud around a low sun: soft cumulus and stratocumulus, golden on the side the sun
 * reaches and lavender-grey in shade, the banks nearest the sun darker with bright edges, and
 * high cirrus combed out across the upper sky.
 *
 * `toward` is the way the camera mostly looks, as an angle round from -z; the clouds gather there.
 */
export function Cloudscape({
  sun,
  seed = 7,
  banks = 24,
  lit = "#ffe6bd",
  shade = "#d2aea8",
  rim = "#fff7e2",
  wisps = "#ffe9cc",
  flecks = 70,
  fleck,
  band,
  opacity = 1,
}: {
  sun: Vec3;
  seed?: number;
  banks?: number;
  lit?: string;
  shade?: string;
  rim?: string;
  wisps?: string;
  /** How many small altocumulus puffs in the upper sky, and their colour (by default, pinkish lit). */
  flecks?: number;
  fleck?: string;
  /** Colour of the long low banks around the sun (by default, gold). */
  band?: string;
  /** Scales every cloud's opacity. */
  opacity?: number;
}) {
  const atlas = useMemo(() => billowAtlas(seed), [seed]);
  const streak = useMemo(() => streakTexture(seed + 9), [seed]);

  const { puffs, cirrus } = useMemo(() => {
    const rand = rng(seed);
    const s = new THREE.Vector3(...sun).normalize();
    const sunAz = Math.atan2(s.x, -s.z);
    const cLit = new THREE.Color(lit);
    const cShade = new THREE.Color(shade);
    const cRim = new THREE.Color(rim);
    const puffs: Puff[] = [];
    for (let b = 0; b < banks; b++) {
      // Most banks in the half of the sky in front; a few behind.
      const az = (rand() - 0.5) * (b < banks * 0.85 ? 2.2 : 6.2);
      const dist = 3800 + rand() * 5200;
      const base = 600 + rand() * rand() * 2600;
      const length = 500 + rand() * 1300;
      const count = 7 + Math.floor(rand() * 9);
      // How near the sun this bank sits in the sky: near it, clouds are backlit.
      const nearSun = Math.max(0, Math.cos(az - sunAz)) ** 6 * Math.max(0, 1 - Math.abs(base / dist - s.y) * 4);
      const dir = new THREE.Vector3(Math.sin(az), 0, -Math.cos(az));
      const across = new THREE.Vector3(-dir.z, 0, dir.x);
      for (let i = 0; i < count; i++) {
        const along = (rand() - 0.5) * length * 2;
        const swell = 1 - Math.abs(along) / length;
        const rise = swell * (120 + rand() * 360) * rand();
        const at = dir
          .clone()
          .multiplyScalar(dist + (rand() - 0.5) * 300)
          .addScaledVector(across, along);
        at.y = base + rise;
        const up = rise / 480;
        // Which way this puff faces the sun, measured across the bank.
        const facing = across.dot(s) * Math.sign(along) * 0.5 + 0.5;
        const t = Math.min(1, 0.45 + up * 0.4 + facing * 0.3);
        const color = cShade.clone().lerp(cLit, t * (1 - nearSun * 0.6));
        if (nearSun > 0.05) color.lerp(cRim, nearSun * (0.25 + up * 0.5));
        const width = 340 + rand() * 360 + swell * 260;
        puffs.push({ at: [at.x, at.y, at.z], size: [width * 1.5, width * 0.75], color, opacity: 0.78 + rand() * 0.2, map: Math.floor(rand() * 3) });
      }
    }
    // A higher layer of small, scattered altocumulus, catching pink light across the upper sky.
    const cFleck = fleck ? new THREE.Color(fleck) : new THREE.Color(lit).lerp(new THREE.Color("#ffc9b4"), 0.45);
    for (let i = 0; i < flecks; i++) {
      const az = (rand() - 0.5) * 2.4;
      const dist = 5500 + rand() * 4500;
      const at: Vec3 = [Math.sin(az) * dist, 2600 + rand() * 2600, -Math.cos(az) * dist];
      const width = 160 + rand() * 300;
      puffs.push({
        at,
        size: [width * 1.7, width * 0.7],
        color: cFleck
          .clone()
          .lerp(cShade, rand() * 0.25)
          .multiplyScalar(1.18),
        opacity: 0.45 + rand() * 0.35,
        map: Math.floor(rand() * 3),
      });
    }
    // High cirrus, far off and well up the sky.
    const cWisps = new THREE.Color(wisps);
    const cirrus: Puff[] = [];
    for (let i = 0; i < 9; i++) {
      const az = (rand() - 0.5) * 2.4;
      const dist = 12000 + rand() * 6000;
      const rise = 0.14 + rand() * 0.3;
      const at: Vec3 = [Math.sin(az) * dist, dist * rise, -Math.cos(az) * dist];
      const width = 3800 + rand() * 4200;
      cirrus.push({
        at,
        size: [width, width * (0.08 + rand() * 0.06)],
        color: cWisps.clone().multiplyScalar(0.9 + rand() * 0.1),
        opacity: 0.55 + rand() * 0.35,
        map: 0,
        tilt: (i % 3) * 0.06 - 0.06,
      });
    }
    // Long, thin banks low over the horizon around the sun, lit gold from below.
    const cGlow = band ? new THREE.Color(band) : new THREE.Color(rim).lerp(new THREE.Color("#ffc27a"), 0.5);
    for (let i = 0; i < 6; i++) {
      const az = sunAz + (rand() - 0.5) * 1.3;
      const dist = 9000 + rand() * 5000;
      const rise = 0.035 + rand() * 0.07;
      const at: Vec3 = [Math.sin(az) * dist, dist * rise, -Math.cos(az) * dist];
      const width = 4500 + rand() * 5000;
      cirrus.push({ at, size: [width, width * (0.05 + rand() * 0.04)], color: cGlow.clone(), opacity: 0.6 + rand() * 0.3, map: 0 });
    }
    for (const p of [...puffs, ...cirrus]) p.opacity *= opacity;
    return { puffs, cirrus };
  }, [sun, seed, banks, lit, shade, rim, wisps, flecks, fleck, band, opacity]);

  const geometries = useMemo(() => ({ puffs: puffGeometry(puffs, BILLOWS), cirrus: puffGeometry(cirrus, 1) }), [puffs, cirrus]);
  useEffect(
    () => () => {
      atlas.dispose();
      streak.dispose();
      geometries.puffs.dispose();
      geometries.cirrus.dispose();
    },
    [atlas, streak, geometries],
  );

  return (
    <group>
      {/* High cirrus first, behind the lower cloud. */}
      <mesh geometry={geometries.cirrus} frustumCulled={false} renderOrder={-2}>
        <meshBasicMaterial map={streak} vertexColors transparent depthWrite={false} fog={false} />
      </mesh>
      <mesh geometry={geometries.puffs} frustumCulled={false} renderOrder={-1}>
        <meshBasicMaterial map={atlas} vertexColors transparent depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

/** A trail of condensation behind a cruising jet: thin and bright near the engines, spreading and fading behind. */
function contrailTexture() {
  const w = 512;
  const h = 32;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  // Along x: from the plane (left) to the far end of the trail (right).
  const along = ctx.createLinearGradient(0, 0, w, 0);
  along.addColorStop(0, "rgba(255,255,255,0)");
  along.addColorStop(0.04, "rgba(255,255,255,0.9)");
  along.addColorStop(0.35, "rgba(255,255,255,0.55)");
  along.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = along;
  ctx.fillRect(0, 0, w, h);
  // Soft across its width.
  ctx.globalCompositeOperation = "destination-in";
  const across = ctx.createLinearGradient(0, 0, 0, h);
  across.addColorStop(0, "rgba(0,0,0,0)");
  across.addColorStop(0.5, "rgba(0,0,0,1)");
  across.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A trail that widens behind the plane: narrow at x = 0, `spread` times wider at x = -length. */
function contrailGeometry(length: number, width: number, spread: number) {
  const g = new THREE.PlaneGeometry(length, width, 16, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getX(i) + length / 2) / length;
    // Plane x runs from -length/2 to length/2; put the plane's end at x = 0 and the tail behind it.
    p.setXYZ(i, -t * length, 0, p.getY(i) * (1 + (spread - 1) * t));
  }
  // The texture's bright start, at u = 0, now sits at the plane.
  g.computeVertexNormals();
  return g;
}

/**
 * An airliner crossing the sky from `from` to `to` every `period` seconds: a small pale body with
 * wings and tail, navigation lights on the wingtips, a white strobe, and on approach the landing lights.
 */
export function Airliner({
  from,
  to,
  period,
  offset = 0,
  scale = 1,
  contrail,
  landingLights = false,
}: {
  from: Vec3;
  to: Vec3;
  period: number;
  offset?: number;
  scale?: number;
  /** Length of the condensation trail behind it, in metres. */
  contrail?: number;
  landingLights?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const strobe = useRef<THREE.MeshBasicMaterial>(null);
  const a = useMemo(() => new THREE.Vector3(...from), [from]);
  const b = useMemo(() => new THREE.Vector3(...to), [to]);
  const trailMap = useMemo(() => (contrail ? contrailTexture() : null), [contrail]);
  const trail = useMemo(() => (contrail ? contrailGeometry(contrail, 26, 6) : null), [contrail]);
  useEffect(
    () => () => {
      trailMap?.dispose();
      trail?.dispose();
    },
    [trailMap, trail],
  );

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = ((clock.elapsedTime + offset) % period) / period;
    g.position.lerpVectors(a, b, t);
    // Point the nose (local +x) along the way it flies.
    g.lookAt(b);
    g.rotateY(-Math.PI / 2);
    if (strobe.current) {
      const s = (clock.elapsedTime + offset) % 1.2;
      strobe.current.color.setScalar(s < 0.08 || (s > 0.2 && s < 0.28) ? 6 : 0);
    }
  });

  return (
    <group ref={group}>
      <group scale={scale}>
        {/* Fuselage, wings, tailplane and fin, about the size of a wide-body jet. */}
        <mesh rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[2.8, 50, 4, 10]} />
          <meshStandardMaterial color="#e4e6e8" roughness={0.45} metalness={0.4} fog={false} />
        </mesh>
        <mesh position={[2, -0.6, 0]} rotation-y={0.35}>
          <boxGeometry args={[9, 0.6, 58]} />
          <meshStandardMaterial color="#cfd3d6" roughness={0.5} metalness={0.4} fog={false} />
        </mesh>
        <mesh position={[-24, 0.6, 0]} rotation-y={0.4}>
          <boxGeometry args={[5, 0.4, 20]} />
          <meshStandardMaterial color="#cfd3d6" roughness={0.5} metalness={0.4} fog={false} />
        </mesh>
        <mesh position={[-24, 5.5, 0]} rotation-z={-0.45}>
          <boxGeometry args={[8, 10, 0.5]} />
          <meshStandardMaterial color="#d9dde0" roughness={0.5} metalness={0.4} fog={false} />
        </mesh>
        {/* Red on the left wingtip, green on the right, and the strobe under the belly. */}
        <mesh position={[-1, -0.4, -29]}>
          <sphereGeometry args={[0.9, 6, 4]} />
          <meshBasicMaterial color={[4, 0.2, 0.15]} toneMapped={false} fog={false} />
        </mesh>
        <mesh position={[-1, -0.4, 29]}>
          <sphereGeometry args={[0.9, 6, 4]} />
          <meshBasicMaterial color={[0.2, 4, 0.6]} toneMapped={false} fog={false} />
        </mesh>
        <mesh position={[0, -3, 0]}>
          <sphereGeometry args={[1.1, 6, 4]} />
          <meshBasicMaterial ref={strobe} color={[0, 0, 0]} toneMapped={false} fog={false} />
        </mesh>
        {landingLights && (
          <mesh position={[24, -2, 0]}>
            <sphereGeometry args={[2.2, 8, 6]} />
            <meshBasicMaterial color={[6, 5.6, 4.8]} toneMapped={false} fog={false} />
          </mesh>
        )}
        {trail && trailMap && (
          <mesh geometry={trail} position={[-30, -1, 0]}>
            <meshBasicMaterial map={trailMap} color="#fff4e4" transparent opacity={0.95} depthWrite={false} side={THREE.DoubleSide} fog={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/** A crescent moon: the lit sliver, the rest of the disc faint with earthshine. */
function crescentTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const r = size * 0.42;
  const c = size / 2;
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fill();
  const lit = document.createElement("canvas");
  lit.width = lit.height = size;
  const l = lit.getContext("2d")!;
  l.fillStyle = "#fff";
  l.beginPath();
  l.arc(c, c, r, 0, Math.PI * 2);
  l.fill();
  l.globalCompositeOperation = "destination-out";
  l.beginPath();
  l.arc(c + r * 0.42, c - r * 0.12, r * 0.98, 0, Math.PI * 2);
  l.fill();
  ctx.drawImage(lit, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A full moon: a bright disc mottled with the grey seas, darker toward the edge. */
function fullMoonTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const r = size * 0.42;
  const c = size / 2;
  const disc = ctx.createRadialGradient(c, c, 0, c, c, r);
  disc.addColorStop(0, "#ffffff");
  disc.addColorStop(0.85, "#f4f1ea");
  disc.addColorStop(1, "#d9d4ca");
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fill();
  // The maria, roughly where they lie on the near side.
  ctx.save();
  ctx.clip();
  const seas: [number, number, number][] = [
    [-0.25, -0.3, 0.26],
    [0.1, -0.35, 0.2],
    [0.3, -0.05, 0.18],
    [-0.35, 0.1, 0.22],
    [-0.05, 0.05, 0.16],
    [0.15, 0.3, 0.14],
  ];
  for (const [x, y, s] of seas) {
    const g = ctx.createRadialGradient(c + x * r, c + y * r, 0, c + x * r, c + y * r, s * r);
    g.addColorStop(0, "rgba(120,124,132,0.45)");
    g.addColorStop(1, "rgba(120,124,132,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * A moon in the evening sky, `distance` metres off along `dir`: a young crescent, or with
 * `full` the full moon, the one fading into the other.
 */
export function Moon({
  dir,
  size = 420,
  distance = 30000,
  tilt = 0,
  full = false,
}: {
  dir: Vec3;
  size?: number;
  distance?: number;
  tilt?: number;
  full?: boolean;
}) {
  const crescent = useMemo(() => crescentTexture(), []);
  const disc = useMemo(() => fullMoonTexture(), []);
  const at = useMemo(() => new THREE.Vector3(...dir).normalize().multiplyScalar(distance).toArray() as Vec3, [dir, distance]);
  useEffect(
    () => () => {
      crescent.dispose();
      disc.dispose();
    },
    [crescent, disc],
  );
  const young = useRef<THREE.SpriteMaterial>(null);
  const round = useRef<THREE.SpriteMaterial>(null);
  useFrame((_, dt) => {
    if (!young.current || !round.current) return;
    const k = Math.min(1, dt * 1.2);
    round.current.opacity += ((full ? 1 : 0) - round.current.opacity) * k;
    young.current.opacity = 1 - round.current.opacity;
  });
  return (
    <group>
      <sprite position={at} scale={[size, size, 1]} renderOrder={-3}>
        <spriteMaterial ref={young} map={crescent} color={[2.2, 2.1, 1.85]} rotation={tilt} transparent depthWrite={false} toneMapped={false} fog={false} />
      </sprite>
      <sprite position={at} scale={[size, size, 1]} renderOrder={-3}>
        <spriteMaterial ref={round} map={disc} color={[2.4, 2.35, 2.2]} opacity={0} transparent depthWrite={false} toneMapped={false} fog={false} />
      </sprite>
    </group>
  );
}
