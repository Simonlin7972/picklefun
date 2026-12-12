"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GameClock } from "@/lib/game/clock";
import { REPLAY, type Practice, type Replay, type Seat } from "@/lib/game/practice";
import { ballOn, type Shot } from "@/lib/game/shot";
import { CHARGED, SPECIALS, type Special } from "@/lib/game/special";
import { COURT, netHeight } from "@/lib/court";
import { playPowerLand, playPowerShot, playWarp } from "@/lib/sound";
import { endOf, type V3 } from "@/lib/trajectory";
import { Ball } from "../scene/Ball";
import { emitImpact } from "../scene/impacts";

/*
 * What a power shot looks like, beyond the trail behind the ball: the moments of its flight
 * (struck, over the net, blinked away, split, landed), each with its own burst of light, sparks,
 * rings, lightning or scorch, and its sound; the copies of a split ball; the glow round you and
 * your paddle while the meter is full.
 *
 * Everything runs on the game's clock, so a hit-stop freezes it and slow motion slows it, and a
 * replay plays it all again.
 */

/** A moment in a power shot's flight, at game time `at`. */
export type Beat = {
  kind: "launch" | "net" | "warp" | "split" | "decoy" | "land";
  special: Special;
  at: number;
  pos: V3;
  /** For the blink, where the ball comes back; for the launch, which way it flies. */
  to?: V3;
  dir?: V3;
  /** Played again in a replay: the sounds come quieter. */
  replay?: boolean;
};

/** When `t` seconds after a shot was struck happens again in the replay, as game time. */
const replayTime = (r: Replay, t: number) => r.start + (t - r.from) / REPLAY.speed;

/** The moments of a power shot struck at game time `at`. */
export function beatsOf(special: Special, shot: Shot, at: number, from: V3): Beat[] {
  const beats: Beat[] = [];
  const f0 = shot.segs[0];
  const len = Math.hypot(...f0.v0) || 1;
  beats.push({ kind: "launch", special, at, pos: from, dir: f0.v0.map((v) => v / len) as V3 });
  // Where it crosses the net, the net shudders: not for the shot that goes round it.
  if (special !== "post") {
    let t0 = 0;
    for (const f of shot.segs.slice(0, shot.flights ?? 1)) {
      if (f.v0[2] < 0 && f.p0[2] > 0) {
        const tn = -f.p0[2] / f.v0[2];
        if (tn < f.duration) {
          beats.push({ kind: "net", special, at: at + t0 + tn, pos: ballOn(shot, t0 + tn) });
          break;
        }
      }
      t0 += f.duration;
    }
  }
  if (shot.warp) beats.push({ kind: "warp", special, at: at + shot.warp.t, pos: shot.warp.from, to: shot.warp.to });
  if (shot.decoys?.length) {
    beats.push({ kind: "split", special, at: at + shot.decoys[0].at, pos: ballOn(shot, shot.decoys[0].at) });
    for (const d of shot.decoys) beats.push({ kind: "decoy", special, at: at + d.at + d.segs[0].duration, pos: endOf(d.segs[0]) });
  }
  beats.push({ kind: "land", special, at: at + shot.landT, pos: shot.land });
  return beats;
}

/** The same moments, played again in a replay. */
export function replayBeats(r: Replay): Beat[] {
  return beatsOf(r.special, r.shot, r.shotAt, ballOn(r.shot, 0))
    .filter((b) => b.at >= r.from && b.at <= r.to)
    .map((b) => ({ ...b, at: replayTime(r, b.at), replay: true }));
}

const MAX_SPARKS = 420;
const MAX_QUADS = 900;

type Spark = { life: number; max: number; grav: number; drag: number; size: number };

/** The sparks, smoke and embers: a pool of points that fly, fall, slow and fade. */
class Sparks {
  pos = new Float32Array(MAX_SPARKS * 3);
  vel = new Float32Array(MAX_SPARKS * 3);
  col = new Float32Array(MAX_SPARKS * 3);
  alpha = new Float32Array(MAX_SPARKS);
  size = new Float32Array(MAX_SPARKS);
  meta: Spark[] = Array.from({ length: MAX_SPARKS }, () => ({ life: 0, max: 1, grav: 0, drag: 0, size: 0 }));
  next = 0;
  private c = new THREE.Color();

  emit(
    n: number,
    at: V3,
    o: { color: string; speed: number; size: number; life: number; up?: number; dir?: V3; spread?: number; grav?: number; drag?: number; radius?: number },
  ) {
    this.c.set(o.color);
    for (let k = 0; k < n; k++) {
      const i = this.next;
      this.next = (this.next + 1) % MAX_SPARKS;
      // A random direction, leaning along `dir` if there is one.
      let x = Math.random() * 2 - 1;
      let y = Math.random() * 2 - 1;
      let z = Math.random() * 2 - 1;
      const l = Math.hypot(x, y, z) || 1;
      x /= l;
      y /= l;
      z /= l;
      if (o.dir) {
        const s = o.spread ?? 0.5;
        x = o.dir[0] + x * s;
        y = o.dir[1] + y * s;
        z = o.dir[2] + z * s;
      }
      const sp = o.speed * (0.4 + Math.random() * 0.6);
      const r = o.radius ?? 0;
      this.pos.set([at[0] + x * r, at[1] + Math.abs(y) * r * 0.3, at[2] + z * r], i * 3);
      this.vel.set([x * sp, y * sp + (o.up ?? 0), z * sp], i * 3);
      this.col.set([this.c.r, this.c.g, this.c.b], i * 3);
      const m = this.meta[i];
      m.max = o.life * (0.6 + Math.random() * 0.4);
      m.life = m.max;
      m.grav = o.grav ?? 0;
      m.drag = o.drag ?? 1.5;
      m.size = o.size * (0.6 + Math.random() * 0.6);
    }
  }

  step(dt: number) {
    for (let i = 0; i < MAX_SPARKS; i++) {
      const m = this.meta[i];
      if (m.life <= 0) {
        this.alpha[i] = 0;
        continue;
      }
      m.life -= dt;
      const k = Math.exp(-m.drag * dt);
      const j = i * 3;
      this.vel[j] *= k;
      this.vel[j + 1] = this.vel[j + 1] * k - m.grav * dt;
      this.vel[j + 2] *= k;
      this.pos[j] += this.vel[j] * dt;
      this.pos[j + 1] = Math.max(0.01, this.pos[j + 1] + this.vel[j + 1] * dt);
      this.pos[j + 2] += this.vel[j + 2] * dt;
      const u = Math.max(m.life / m.max, 0);
      this.alpha[i] = u;
      this.size[i] = m.size * (0.4 + 0.6 * u);
    }
  }
}

/** A jagged line of light: a bolt, the crackle round the ball, a crack in the court. */
type Streak = { points: V3[]; width: number; color: string; at: number; dur: number; ground?: boolean; flicker?: boolean };
/** A ring of light spreading from `pos`: flat on the court, or square to `normal`. */
type Ring = { pos: V3; at: number; dur: number; r0: number; r1: number; color: string; normal?: V3; arc?: boolean; spin?: number };
/** A glare of light at `pos`. */
type Glare = { pos: V3; at: number; dur: number; size: number; color: string };
/** A dark scorch on the court. */
type Scorch = { pos: V3; at: number; dur: number; size: number };

/** Everything the power shots have set going: what is scheduled, and what is showing. */
export class PowerFx {
  beats: Beat[] = [];
  sparks = new Sparks();
  streaks: Streak[] = [];
  rings: Ring[] = [];
  glares: Glare[] = [];
  scorches: Scorch[] = [];
  /** Where each of your players holds their paddle, as last drawn. */
  paddles: Partial<Record<Seat, V3>> = {};
  /** The shake the moments call for, picked up by the camera. */
  readonly kick: (amount: number) => void;
  /** Fewer sparks on a weak device; no flashes for those who asked for less motion. */
  readonly thin: boolean;
  readonly calm: boolean;

  constructor(o: { kick: (amount: number) => void; thin: boolean; calm: boolean }) {
    this.kick = o.kick;
    this.thin = o.thin;
    this.calm = o.calm;
  }

  schedule(beats: Beat[]) {
    this.beats.push(...beats);
    this.beats.sort((a, b) => a.at - b.at);
  }

  clear() {
    this.beats = [];
  }

  private n(count: number) {
    return Math.max(1, Math.round(count * (this.thin ? 0.5 : 1)));
  }

  /** A moment's light and sound, as it happens. */
  fire(b: Beat, now: number) {
    const { color, color2 } = SPECIALS[b.special];
    const pan = b.pos[0] / COURT.halfW;
    const vol = b.replay ? 0.55 : 1;
    const s = this.sparks;
    if (b.kind === "launch") {
      playPowerShot(b.special, pan, vol);
      if (!this.calm) this.glares.push({ pos: b.pos, at: now, dur: 0.22, size: 1.6, color: "#ffffff" });
      s.emit(this.n(34), b.pos, { color, speed: 5, size: 0.09, life: 0.6, dir: b.dir, spread: 0.9, grav: 3 });
      if (color2) s.emit(this.n(24), b.pos, { color: color2, speed: 5, size: 0.09, life: 0.6, dir: b.dir, spread: 0.9, grav: 3 });
      // A hard one breaks the sound barrier: a ring square to its flight.
      if (["rocket", "duo", "thunder", "erne", "split", "meteor"].includes(b.special) && b.dir)
        this.rings.push({ pos: b.pos, at: now, dur: 0.35, r0: 0.15, r1: 1.3, color: "#ffffff", normal: b.dir });
      if (b.special === "tweener") this.rings.push({ pos: [b.pos[0], 0.03, b.pos[2]], at: now, dur: 0.6, r0: 0.3, r1: 1.4, color, arc: true, spin: 9 });
    } else if (b.kind === "net") {
      emitImpact({ kind: "net", strength: 0.6, pos: [b.pos[0], netHeight(b.pos[0]) - 0.12, 0], vel: [0, 0, -7] });
      s.emit(this.n(10), b.pos, { color, speed: 2, size: 0.06, life: 0.4 });
    } else if (b.kind === "warp") {
      playWarp(pan);
      for (const p of [b.pos, b.to!]) {
        if (!this.calm) this.glares.push({ pos: p, at: now, dur: 0.3, size: 1.3, color });
        s.emit(this.n(26), p, { color, speed: 3.5, size: 0.08, life: 0.5 });
        this.rings.push({ pos: p, at: now, dur: 0.4, r0: 0.05, r1: 0.8, color, normal: [0, 0, 1] });
      }
    } else if (b.kind === "split") {
      if (!this.calm) this.glares.push({ pos: b.pos, at: now, dur: 0.25, size: 1.4, color });
      s.emit(this.n(30), b.pos, { color, speed: 3, size: 0.07, life: 0.6 });
    } else if (b.kind === "decoy") {
      // A copy comes down and is gone in a puff.
      s.emit(this.n(22), b.pos, { color: "#e8eefc", speed: 1.6, size: 0.12, life: 0.7, up: 0.6, drag: 3 });
    } else {
      this.land(b, now, color, color2, pan, vol);
    }
  }

  private land(b: Beat, now: number, color: string, color2: string | undefined, pan: number, vol: number) {
    const s = this.sparks;
    const p = b.pos;
    const ground: V3 = [p[0], 0.02, p[2]];
    playPowerLand(b.special, pan, vol);
    this.rings.push({ pos: ground, at: now, dur: 0.7, r0: 0.2, r1: 2.4, color });
    switch (b.special) {
      case "thunder": {
        this.kick(0.3);
        // A bolt from the sky onto the spot, and the court cracks.
        this.streaks.push({ points: bolt([p[0] + 0.6, 14, p[2] - 0.8], ground, 14, 0.55), width: 0.12, color: "#f3e8ff", at: now, dur: 0.3, flicker: !this.calm });
        this.streaks.push({ points: bolt([p[0] + 0.3, 7, p[2] - 0.3], [p[0] + 1.4, 3, p[2] - 0.6], 5, 0.35), width: 0.05, color, at: now, dur: 0.24 });
        for (const crack of cracks(ground, 8, 1.6)) this.streaks.push({ points: crack, width: 0.035, color, at: now, dur: 1.6, ground: true });
        if (!this.calm) this.glares.push({ pos: [p[0], 0.4, p[2]], at: now, dur: 0.35, size: 3.2, color: "#e9dcff" });
        s.emit(this.n(40), ground, { color: "#d9cbb5", speed: 2.4, size: 0.18, life: 1.1, up: 1.2, drag: 2.5, grav: 1.5, radius: 0.3 });
        s.emit(this.n(30), ground, { color, speed: 4, size: 0.07, life: 0.6, up: 2, grav: 6 });
        break;
      }
      case "meteor": {
        this.kick(0.34);
        this.scorches.push({ pos: ground, at: now, dur: 2.2, size: 1.3 });
        for (const crack of cracks(ground, 10, 1.9)) this.streaks.push({ points: crack, width: 0.04, color: "#ffb36b", at: now, dur: 1.8, ground: true });
        this.rings.push({ pos: ground, at: now, dur: 0.9, r0: 0.4, r1: 3.6, color: "#ffb36b" });
        if (!this.calm) this.glares.push({ pos: [p[0], 0.5, p[2]], at: now, dur: 0.4, size: 3.6, color: "#ffd2a0" });
        s.emit(this.n(60), ground, { color: "#ff7a1f", speed: 5, size: 0.11, life: 0.9, up: 3, grav: 7 });
        s.emit(this.n(30), ground, { color, speed: 3.5, size: 0.09, life: 0.8, up: 2.5, grav: 6 });
        s.emit(this.n(36), ground, { color: "#5a4a40", speed: 1.4, size: 0.3, life: 1.8, up: 0.9, drag: 2, radius: 0.4 });
        break;
      }
      case "rocket":
      case "duo":
      case "erne": {
        this.kick(b.special === "erne" ? 0.18 : 0.22);
        this.scorches.push({ pos: ground, at: now, dur: 1.5, size: 0.7 });
        if (color2) this.rings.push({ pos: ground, at: now + 0.06, dur: 0.7, r0: 0.2, r1: 2.0, color: color2 });
        if (b.special === "erne") for (const crack of cracks(ground, 6, 1.1)) this.streaks.push({ points: crack, width: 0.03, color, at: now, dur: 1.2, ground: true });
        s.emit(this.n(44), ground, { color, speed: 4.5, size: 0.08, life: 0.7, up: 2, grav: 7 });
        if (color2) s.emit(this.n(30), ground, { color: color2, speed: 4.5, size: 0.08, life: 0.7, up: 2, grav: 7 });
        s.emit(this.n(20), ground, { color: "#d9cbb5", speed: 1.6, size: 0.2, life: 1, up: 0.8, drag: 2.5 });
        break;
      }
      case "ghost": {
        // A wisp rises from where it died, and fades.
        s.emit(this.n(26), ground, { color, speed: 0.35, size: 0.22, life: 1.6, up: 0.9, drag: 0.8, radius: 0.15 });
        s.emit(this.n(14), ground, { color: "#ffffff", speed: 0.25, size: 0.12, life: 1.3, up: 1.2, drag: 0.6 });
        break;
      }
      case "post":
      case "tweener": {
        this.rings.push({ pos: ground, at: now, dur: 0.8, r0: 0.3, r1: 1.6, color, arc: true, spin: 10 });
        this.rings.push({ pos: ground, at: now + 0.08, dur: 0.8, r0: 0.3, r1: 1.2, color: "#ffffff", arc: true, spin: -12 });
        s.emit(this.n(30), ground, { color, speed: 3, size: 0.08, life: 0.7, up: 1.5, grav: 5 });
        break;
      }
      default: {
        s.emit(this.n(30), ground, { color, speed: 3, size: 0.08, life: 0.7, up: 1.5, grav: 5 });
      }
    }
  }
}

/** A jagged line from `a` to `b` in `n` steps, each knocked aside by up to `jag` metres. */
function bolt(a: V3, b: V3, n: number, jag: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const j = i === 0 || i === n ? 0 : jag * (1 - Math.abs(u - 0.5));
    out.push([a[0] + (b[0] - a[0]) * u + (Math.random() * 2 - 1) * j, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + (Math.random() * 2 - 1) * j]);
  }
  return out;
}

/** Cracks running out over the court from `at`: `n` of them, up to `reach` metres. */
function cracks(at: V3, n: number, reach: number): V3[][] {
  const out: V3[][] = [];
  for (let i = 0; i < n; i++) {
    let a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const len = reach * (0.5 + Math.random() * 0.5);
    const pts: V3[] = [[at[0], 0.025, at[2]]];
    const steps = 5;
    for (let k = 1; k <= steps; k++) {
      a += (Math.random() * 2 - 1) * 0.5;
      const prev = pts[pts.length - 1];
      const d = len / steps;
      pts.push([prev[0] + Math.cos(a) * d, 0.025, prev[2] + Math.sin(a) * d]);
    }
    out.push(pts);
  }
  return out;
}

/** A soft round glow, drawn once, for the glares and the paddle. */
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SPARK_VERT = `
attribute float size;
attribute float alpha;
attribute vec3 tint;
varying float vAlpha;
varying vec3 vTint;
uniform float scale;
void main() {
  vAlpha = alpha;
  vTint = tint;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = size * scale / max(-mv.z, 0.1);
  gl_Position = projectionMatrix * mv;
}`;
const SPARK_FRAG = `
varying float vAlpha;
varying vec3 vTint;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vTint * a, a);
}`;

const RINGS = 8;
const GLARES = 5;
const SCORCHES = 3;
const GHOSTS = 6;

const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _side = new THREE.Vector3();
const _cam = new THREE.Vector3();
const _z = new THREE.Vector3(0, 0, 1);
const _color = new THREE.Color();
const _flat = new THREE.Euler();

type Props = { game: Practice; clock: GameClock; fx: PowerFx };

/**
 * Draws what the power shots have set going, fires the moments as they come, and keeps the
 * glow round you while the meter is full.
 */
export function PowerEffects({ game, clock, fx }: Props) {
  const last = useRef<number | null>(null);
  const points = useRef<THREE.Points>(null);
  const quads = useRef<THREE.Mesh>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const glares = useRef<(THREE.Sprite | null)[]>([]);
  const scorches = useRef<(THREE.Mesh | null)[]>([]);
  const ghosts = useRef<(THREE.Mesh | null)[]>([]);
  const halo = useRef<THREE.Mesh>(null);
  const paddle = useRef<THREE.Sprite>(null);
  const crackle = useRef<{ at: number; pts: V3[] }>({ at: -1, pts: [] });
  const history = useRef<V3[]>([]);

  const glow = useMemo(() => glowTexture(), []);
  const sparkGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(fx.sparks.pos, 3));
    g.setAttribute("tint", new THREE.BufferAttribute(fx.sparks.col, 3));
    g.setAttribute("alpha", new THREE.BufferAttribute(fx.sparks.alpha, 1));
    g.setAttribute("size", new THREE.BufferAttribute(fx.sparks.size, 1));
    return g;
  }, [fx]);
  const sparkMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SPARK_VERT,
        fragmentShader: SPARK_FRAG,
        uniforms: { scale: { value: 600 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const quadGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_QUADS * 4 * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(MAX_QUADS * 4 * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < MAX_QUADS; i++) {
      const a = i * 4;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(index);
    return g;
  }, []);
  const arcGeo = useMemo(() => new THREE.RingGeometry(0.82, 1, 48, 1, 0, Math.PI * 1.4), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.85, 1, 64), []);

  useFrame(({ camera, size, gl }) => {
    const now = clock.now;
    const dt = last.current === null ? 0 : Math.min(Math.max(now - last.current, 0), 0.1);
    last.current = now;

    // The moments that have come.
    while (fx.beats.length && fx.beats[0].at <= now) {
      const b = fx.beats.shift()!;
      // One from long ago (a pause, a skipped replay) is let go rather than fired late.
      if (now - b.at < 0.5) fx.fire(b, now);
    }

    const s = fx.sparks;
    const ball = game.ball(now);
    const special = flyingSpecial(game, now);

    // ---- in flight: embers, mist and sparkle off the ball ----
    if (special && dt > 0) {
      const { color, color2 } = SPECIALS[special];
      if (special === "rocket" || special === "meteor") {
        s.emit(fx.thin ? 1 : 3, ball, { color: special === "meteor" ? "#ffb347" : color, speed: 0.6, size: 0.1, life: 0.45, up: 0.3, drag: 3 });
        s.emit(1, ball, { color: "#ffffff", speed: 0.3, size: 0.06, life: 0.25 });
        if (special === "meteor") s.emit(fx.thin ? 1 : 2, ball, { color: "#5a4a40", speed: 0.3, size: 0.28, life: 1.1, up: 0.4, drag: 1.5 });
      } else if (special === "ghost") s.emit(2, ball, { color, speed: 0.2, size: 0.2, life: 0.9, up: 0.2, drag: 1 });
      else if (special === "tweener") {
        const a = now * 18;
        s.emit(2, [ball[0] + Math.cos(a) * 0.18, ball[1] + Math.sin(a) * 0.18, ball[2]], { color, speed: 0.2, size: 0.07, life: 0.5 });
      } else if (special === "duo") {
        s.emit(1, ball, { color, speed: 0.6, size: 0.08, life: 0.4 });
        s.emit(1, ball, { color: color2!, speed: 0.6, size: 0.08, life: 0.4 });
      } else s.emit(1, ball, { color, speed: 0.5, size: 0.07, life: 0.4 });
    }

    // ---- the meter full: a halo under whoever is up, sparks rising round them, the paddle aglow ----
    const charged = game.charged && !game.demo && game.replayAt(now) === null;
    const up: Seat = game.toYou ? game.receiver : "near";
    const at = game.pos[up];
    const pulse = 0.5 + 0.5 * Math.sin(now * 7);
    if (halo.current) {
      halo.current.visible = charged;
      if (charged) {
        halo.current.position.set(at[0], 0.025, at[2]);
        halo.current.scale.setScalar(0.75 + 0.12 * pulse);
        (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.4 * pulse;
      }
    }
    if (charged && dt > 0 && Math.random() < (fx.thin ? 0.4 : 0.8))
      s.emit(1, [at[0], 0.1, at[2]], { color: CHARGED, speed: 0.1, size: 0.07, life: 1, up: 1.4, drag: 0.4, radius: 0.45 });
    const hand = fx.paddles[up];
    if (paddle.current) {
      paddle.current.visible = charged && !!hand;
      if (charged && hand) {
        paddle.current.position.set(...hand);
        paddle.current.scale.setScalar(0.45 + 0.2 * pulse);
        if (Math.random() < 0.5) s.emit(1, hand, { color: CHARGED, speed: 0.4, size: 0.05, life: 0.4 });
      }
    }

    // ---- sparks ----
    s.step(dt);
    if (points.current) {
      const cam = camera as THREE.PerspectiveCamera;
      sparkMat.uniforms.scale.value = (gl.domElement.height || size.height) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
      for (const name of ["position", "tint", "alpha", "size"]) (sparkGeo.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true;
    }

    // ---- lightning, cracks, and thunder's crackle round the ball ----
    fx.streaks = fx.streaks.filter((x) => now < x.at + x.dur);
    const live: { pts: V3[]; width: number; color: string; fade: number; ground?: boolean }[] = fx.streaks.map((x) => {
      const u = (now - x.at) / x.dur;
      // A bolt flickers twice as it goes; a crack fades.
      const fade = x.flicker ? (u < 0.15 || (u > 0.35 && u < 0.55) ? 1 : 0.35) * (1 - u) : (1 - u) ** 1.5;
      return { pts: x.points, width: x.width, color: x.color, fade, ground: x.ground };
    });
    const h = history.current;
    if (special) {
      if (!h.length || Math.hypot(ball[0] - h[0][0], ball[1] - h[0][1], ball[2] - h[0][2]) > 0.02) h.unshift(ball);
      if (h.length > 14) h.length = 14;
    } else h.length = 0;
    if (special === "thunder" && h.length > 2) {
      // Fresh jags every few hundredths of a second, so the crackle lives without strobing.
      if (now - crackle.current.at > 0.045 || now < crackle.current.at) {
        crackle.current = { at: now, pts: h.map((p, i) => (i === 0 ? p : ([p[0] + (Math.random() - 0.5) * 0.28, p[1] + (Math.random() - 0.5) * 0.28, p[2] + (Math.random() - 0.5) * 0.28] as V3))) };
      }
      live.push({ pts: crackle.current.pts, width: 0.025, color: "#f3e8ff", fade: 0.9 });
    }
    if (quads.current) {
      camera.getWorldPosition(_cam);
      const pos = quadGeo.getAttribute("position") as THREE.BufferAttribute;
      const col = quadGeo.getAttribute("color") as THREE.BufferAttribute;
      let q = 0;
      for (const l of live) {
        _color.set(l.color).multiplyScalar(l.fade);
        for (let i = 0; i + 1 < l.pts.length && q < MAX_QUADS; i++, q++) {
          const a = l.pts[i];
          const b = l.pts[i + 1];
          _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          if (l.ground) _side.set(-_v.z, 0, _v.x);
          else {
            _w.set(a[0], a[1], a[2]);
            _side.crossVectors(_v, _w.subVectors(_cam, _w));
          }
          _side.normalize().multiplyScalar(l.width * (l.ground ? 1 - i / l.pts.length : 1));
          const k = q * 4;
          pos.setXYZ(k, a[0] + _side.x, a[1] + _side.y, a[2] + _side.z);
          pos.setXYZ(k + 1, a[0] - _side.x, a[1] - _side.y, a[2] - _side.z);
          pos.setXYZ(k + 2, b[0] + _side.x, b[1] + _side.y, b[2] + _side.z);
          pos.setXYZ(k + 3, b[0] - _side.x, b[1] - _side.y, b[2] - _side.z);
          for (let m = 0; m < 4; m++) col.setXYZ(k + m, _color.r, _color.g, _color.b);
        }
      }
      quadGeo.setDrawRange(0, q * 6);
      quads.current.visible = q > 0;
      pos.needsUpdate = true;
      col.needsUpdate = true;
    }

    // ---- rings ----
    fx.rings = fx.rings.filter((r) => now < r.at + r.dur);
    rings.current.forEach((m, i) => {
      const r = fx.rings[i];
      if (!m) return;
      const u = r ? (now - r.at) / r.dur : -1;
      m.visible = !!r && u >= 0;
      if (!r || !m.visible) return;
      m.geometry = r.arc ? arcGeo : ringGeo;
      m.position.set(...r.pos);
      if (r.normal) m.quaternion.setFromUnitVectors(_z, _v.set(...r.normal).normalize());
      else m.quaternion.setFromEuler(_flat.set(-Math.PI / 2, 0, (r.spin ?? 0) * (now - r.at)));
      m.scale.setScalar(r.r0 + (1 - (1 - u) ** 3) * (r.r1 - r.r0));
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.color.set(r.color);
      mat.opacity = (1 - u) ** 1.5;
    });

    // ---- glares ----
    fx.glares = fx.glares.filter((g) => now < g.at + g.dur);
    glares.current.forEach((m, i) => {
      const g = fx.glares[i];
      if (!m) return;
      const u = g ? (now - g.at) / g.dur : -1;
      m.visible = !!g && u >= 0;
      if (!g || !m.visible) return;
      m.position.set(...g.pos);
      m.scale.setScalar(g.size * (0.6 + 0.6 * u));
      m.material.color.set(g.color);
      m.material.opacity = (1 - u) ** 2;
    });

    // ---- scorches ----
    fx.scorches = fx.scorches.filter((x) => now < x.at + x.dur);
    scorches.current.forEach((m, i) => {
      const x = fx.scorches[i];
      if (!m) return;
      m.visible = !!x;
      if (!x) return;
      const u = (now - x.at) / x.dur;
      m.position.set(x.pos[0], 0.012, x.pos[2]);
      m.scale.setScalar(x.size * Math.min(1, u * 8));
      (m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - u);
    });

    // ---- afterimages: the ghost and the blink leave copies of themselves behind ----
    const trailing = special === "ghost" || special === "blink" || special === "split";
    ghosts.current.forEach((m, i) => {
      if (!m) return;
      const p = h[(i + 1) * 2];
      m.visible = trailing && !!p;
      if (!m.visible || !p) return;
      m.position.set(...p);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.color.set(SPECIALS[special!].color);
      mat.opacity = 0.5 * (1 - i / GHOSTS);
    });

  });

  return (
    <>
      <points ref={points} geometry={sparkGeo} material={sparkMat} frustumCulled={false} renderOrder={7} />
      <mesh ref={quads} geometry={quadGeo} frustumCulled={false} renderOrder={7} visible={false}>
        <meshBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {Array.from({ length: RINGS }, (_, i) => (
        <mesh key={`r${i}`} ref={(m) => void (rings.current[i] = m)} geometry={ringGeo} renderOrder={6} visible={false}>
          <meshBasicMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
      {Array.from({ length: GLARES }, (_, i) => (
        <sprite key={`g${i}`} ref={(m) => void (glares.current[i] = m)} renderOrder={8} visible={false}>
          <spriteMaterial map={glow} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
      {Array.from({ length: SCORCHES }, (_, i) => (
        <mesh key={`s${i}`} ref={(m) => void (scorches.current[i] = m)} rotation-x={-Math.PI / 2} renderOrder={1} visible={false}>
          <circleGeometry args={[1, 40]} />
          <meshBasicMaterial color="#120c08" transparent depthWrite={false} />
        </mesh>
      ))}
      {Array.from({ length: GHOSTS }, (_, i) => (
        <mesh key={`a${i}`} ref={(m) => void (ghosts.current[i] = m)} renderOrder={5} visible={false}>
          <sphereGeometry args={[COURT.ballR * 2.2, 12, 8]} />
          <meshBasicMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={halo} rotation-x={-Math.PI / 2} renderOrder={5} visible={false}>
        <ringGeometry args={[0.5, 0.72, 48]} />
        <meshBasicMaterial color={CHARGED} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <sprite ref={paddle} renderOrder={8} visible={false}>
        <spriteMaterial map={glow} color={CHARGED} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <Decoys game={game} clock={clock} />
    </>
  );
}

/** The power shot whose ball is in the air at the time shown, until it has landed and run on a little. */
export function flyingSpecial(game: Practice, now: number): Special | null {
  const r = game.replayAt(now);
  if (r !== null) {
    const rp = game.replay!;
    return r >= rp.shotAt && r <= rp.shotAt + rp.shot.landT + 0.5 ? rp.special : null;
  }
  return game.special && game.shot && game.hitter === "near" && now <= game.shotAt + game.shot.landT + 0.5 ? game.special : null;
}

/** The phantom split's copies: real-looking balls that fly off the real one and vanish where they land. */
function Decoys({ game, clock }: { game: Practice; clock: GameClock }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const now = clock.now;
    const f = game.shownShot(now);
    const t = f ? game.shown(now) - f.at : -1;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const d = f?.shot.decoys?.[i];
      const live = !!d && t >= d.at && t <= d.at + d.segs[0].duration;
      g.visible = live;
      if (!live || !d) return;
      let rest = t - d.at;
      for (const seg of d.segs) {
        if (rest <= seg.duration) {
          g.position.set(seg.p0[0] + seg.v0[0] * rest, seg.p0[1] + seg.v0[1] * rest - 4.905 * rest * rest, seg.p0[2] + seg.v0[2] * rest);
          return;
        }
        rest -= seg.duration;
      }
    });
  });
  return (
    <>
      {[0, 1].map((i) => (
        <Ball
          key={i}
          ref={(g) => {
            refs.current[i] = g;
            if (g) g.visible = false;
          }}
          position={[0, -5, 0]}
        />
      ))}
    </>
  );
}
