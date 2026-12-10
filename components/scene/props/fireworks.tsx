"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { playFirework } from "@/lib/sound";

export type Vec3 = [number, number, number];
/** A colour in linear light; above 1 glows. */
export type Rgb = [number, number, number];

export const SPARK: Record<"red" | "gold" | "green" | "blue" | "purple" | "white" | "cyan" | "pink" | "silver", Rgb> = {
  red: [3, 0.35, 0.25],
  gold: [3, 1.7, 0.45],
  green: [0.5, 3, 0.7],
  blue: [0.5, 1, 3.4],
  purple: [2, 0.55, 3],
  white: [3, 3, 3],
  cyan: [0.5, 2.6, 3.2],
  pink: [3, 0.9, 2],
  silver: [2.2, 2.4, 2.8],
};

/**
 * One shell: launched from `from` at `at` seconds into the show, it climbs for `rise` seconds
 * to `to` and bursts there into stars flying out at `speed` metres a second.
 *
 * - peony: a round ball of stars.
 * - ring: a flat ring, tilted at random.
 * - willow: slow, heavy gold stars that droop and hang.
 * - crackle: a ball whose stars end in glittering pops.
 */
export type Shell = {
  at: number;
  from: Vec3;
  to: Vec3;
  rise: number;
  kind: "peony" | "ring" | "willow" | "crackle";
  color: Rgb;
  /** A second colour for half the stars. */
  color2?: Rgb;
  speed: number;
  stars?: number;
};

/** Sparks pouring down from a line, like the waterfall off a bridge's deck: from `a` to `b`, between `at` and `at + duration`. */
export type Cascade = { at: number; duration: number; a: Vec3; b: Vec3; color: Rgb; density: number };

export type Show = { shells: Shell[]; cascades?: Cascade[] };

const GRAVITY = 9.8;

/** Where a spark is after `t` seconds, slowed by air (`drag`) and pulled down. The shader does the same. */
function flight(start: THREE.Vector3, vel: THREE.Vector3, drag: number, gravity: number, t: number, out: THREE.Vector3) {
  const f = drag > 0 ? (1 - Math.exp(-drag * t)) / drag : t;
  return out
    .copy(start)
    .addScaledVector(vel, f)
    .setY(start.y + vel.y * f - 0.5 * gravity * t * t);
}

/** The sparks of a show, laid out flat for the GPU. */
class Sparks {
  start: number[] = [];
  vel: number[] = [];
  /** Birth, lifetime, drag, gravity. */
  time: number[] = [];
  color: number[] = [];
  /** Size in metres, and whether it flickers. */
  look: number[] = [];
  add(start: THREE.Vector3, vel: THREE.Vector3, birth: number, life: number, drag: number, gravity: number, color: Rgb, size: number, flicker = 0) {
    this.start.push(start.x, start.y, start.z);
    this.vel.push(vel.x, vel.y, vel.z);
    this.time.push(birth, life, drag, gravity);
    this.color.push(color[0], color[1], color[2]);
    this.look.push(size, flicker);
  }
  /** A spark with a short tail: the same path, set off a moment later and dimmer, trails behind it. */
  trail(start: THREE.Vector3, vel: THREE.Vector3, birth: number, life: number, drag: number, gravity: number, color: Rgb, size: number, tail: number) {
    this.add(start, vel, birth, life, drag, gravity, color, size);
    for (let k = 1; k <= tail; k++) {
      const fade = 1 - k / (tail + 1);
      this.add(start, vel, birth + k * 0.035, life - k * 0.035, drag, gravity, [color[0] * fade, color[1] * fade, color[2] * fade], size * (0.5 + 0.4 * fade));
    }
  }
  get count() {
    return this.time.length / 4;
  }
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** A random direction, evenly over the sphere. */
function direction(out: THREE.Vector3) {
  const z = rand(-1, 1);
  const a = rand(0, Math.PI * 2);
  const r = Math.sqrt(1 - z * z);
  return out.set(r * Math.cos(a), z, r * Math.sin(a));
}

function addShell(sparks: Sparks, s: Shell, t0: number) {
  const from = new THREE.Vector3(...s.from);
  const to = new THREE.Vector3(...s.to);
  const burstAt = t0 + s.at + s.rise;
  // The climb: a bright head, and embers shed along the way that drift down and die.
  const climb = to.clone().sub(from).divideScalar(s.rise);
  sparks.trail(from, climb, t0 + s.at, s.rise, 0, 0, SPARK.gold, 2.2, 3);
  const p = new THREE.Vector3();
  const drift = new THREE.Vector3();
  for (let i = 0; i < 14; i++) {
    const f = i / 14;
    p.lerpVectors(from, to, f);
    drift.set(rand(-1, 1), rand(-2, 0), rand(-1, 1));
    sparks.add(p, drift, t0 + s.at + f * s.rise, rand(0.4, 0.8), 1, 3, [1.6, 0.9, 0.3], 1.2);
  }

  const n = s.stars ?? (s.kind === "willow" ? 70 : 110);
  const dir = new THREE.Vector3();
  const vel = new THREE.Vector3();
  const axis = direction(new THREE.Vector3());
  const ringA = new THREE.Vector3().crossVectors(axis, new THREE.Vector3(0.3, 1, 0.2)).normalize();
  const ringB = new THREE.Vector3().crossVectors(axis, ringA);
  for (let i = 0; i < n; i++) {
    const color = s.color2 && i % 2 ? s.color2 : s.color;
    if (s.kind === "ring") {
      const a = (i / n) * Math.PI * 2;
      dir.copy(ringA).multiplyScalar(Math.cos(a)).addScaledVector(ringB, Math.sin(a));
    } else {
      direction(dir);
    }
    vel.copy(dir).multiplyScalar(s.speed * rand(0.88, 1.08));
    if (s.kind === "willow") {
      sparks.trail(to, vel, burstAt, rand(3.2, 4.2), 2.2, GRAVITY * 0.9, SPARK.gold, 2.4, 5);
    } else {
      const life = rand(1.5, 2.2);
      sparks.trail(to, vel, burstAt, life, 1.5, GRAVITY * 0.55, color, 2.8, 3);
      if (s.kind === "crackle") {
        // Each star ends in a little pop of glitter where it burns out.
        flight(to, vel, 1.5, GRAVITY * 0.55, life, p);
        for (let k = 0; k < 3; k++) {
          sparks.add(p, direction(drift).multiplyScalar(rand(2, 6)), burstAt + life, rand(0.3, 0.6), 2, 2, SPARK.white, 1.6, 1);
        }
      }
    }
  }
}

function addCascade(sparks: Sparks, c: Cascade, t0: number) {
  const a = new THREE.Vector3(...c.a);
  const b = new THREE.Vector3(...c.b);
  const p = new THREE.Vector3();
  const vel = new THREE.Vector3();
  const total = Math.round(a.distanceTo(b) * c.density * c.duration);
  for (let i = 0; i < total; i++) {
    p.lerpVectors(a, b, Math.random());
    vel.set(rand(-0.6, 0.6), rand(-2, 0.5), rand(-0.6, 0.6));
    sparks.add(p, vel, t0 + c.at + Math.random() * c.duration, rand(2.6, 3.4), 0.25, GRAVITY * 0.85, Math.random() < 0.3 ? SPARK.white : c.color, 1.8, 1);
  }
}

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  attribute vec3 aStart;
  attribute vec3 aVel;
  attribute vec4 aTime;
  attribute vec3 aColor;
  attribute vec2 aLook;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float t = uTime - aTime.x;
    if (t < 0.0 || t > aTime.y) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }
    float drag = aTime.z;
    float f = drag > 0.0 ? (1.0 - exp(-drag * t)) / drag : t;
    vec3 p = aStart + aVel * f;
    p.y -= 0.5 * aTime.w * t * t;
    float life = t / aTime.y;
    vAlpha = 1.0 - life * life;
    if (aLook.y > 0.0) {
      // Glitter: each spark blinks on and off at its own pace.
      float seed = fract(sin(dot(aStart + aVel, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      vAlpha *= step(0.45, fract(uTime * (6.0 + seed * 9.0) + seed));
    }
    // Stars cool from white-hot through their colour as they burn.
    vColor = mix(vec3(3.0), aColor, smoothstep(0.0, 0.18, life));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(aLook.x * (1.0 - 0.45 * life) * uScale / -mv.z, 1.5);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d) * vAlpha;
    gl_FragColor = vec4(vColor * a, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * A fireworks display. Each new `show` is laid out in full the moment it arrives, every spark's
 * path written to the GPU once; the shader then moves them all, so a show costs nothing on the
 * CPU while it plays. The bangs follow each burst at the speed of sound.
 */
export function Fireworks({ show }: { show: Show | null }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const { clock, camera } = useThree();
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScale: { value: 800 } }), []);

  useEffect(() => {
    const p = points.current;
    if (!p || !show) return;
    const t0 = clock.elapsedTime;
    const sparks = new Sparks();
    show.shells.forEach((s) => addShell(sparks, s, t0));
    show.cascades?.forEach((c) => addCascade(sparks, c, t0));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(sparks.count * 3), 3));
    geo.setAttribute("aStart", new THREE.Float32BufferAttribute(sparks.start, 3));
    geo.setAttribute("aVel", new THREE.Float32BufferAttribute(sparks.vel, 3));
    geo.setAttribute("aTime", new THREE.Float32BufferAttribute(sparks.time, 4));
    geo.setAttribute("aColor", new THREE.Float32BufferAttribute(sparks.color, 3));
    geo.setAttribute("aLook", new THREE.Float32BufferAttribute(sparks.look, 2));
    const old = p.geometry;
    p.geometry = geo;
    old.dispose();

    // The bangs, timed from each burst and delayed by the distance to the camera.
    const world = new THREE.Vector3();
    // Shells that burst together make one bigger bang rather than a pile of them.
    const bangs: { at: number; shell: Shell; count: number }[] = [];
    [...show.shells]
      .sort((a, b) => a.at + a.rise - (b.at + b.rise))
      .forEach((s) => {
        const at = s.at + s.rise;
        const last = bangs[bangs.length - 1];
        if (last && at - last.at < 0.14) last.count++;
        else bangs.push({ at, shell: s, count: 1 });
      });
    const timers = bangs.map(({ at, shell, count }) =>
      window.setTimeout(() => {
        world.set(...shell.to);
        p.localToWorld(world);
        playFirework(world.distanceTo(camera.position), Math.min(1.5, (shell.kind === "willow" ? 0.8 : 1) * Math.sqrt(count)), shell.kind === "crackle");
      }, at * 1000),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [show, clock, camera]);

  useEffect(() => () => points.current?.geometry.dispose(), []);

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    const cam = state.camera as THREE.PerspectiveCamera;
    // Pixels per metre at a distance of one metre, so sparks keep their size in the world.
    m.uniforms.uScale.value = (state.size.height * state.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov ?? 50) / 2));
  });

  return (
    <points ref={points} frustumCulled={false} renderOrder={5}>
      <bufferGeometry />
      <shaderMaterial
        ref={material}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
