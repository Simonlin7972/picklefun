import { at, type Segment, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

/** "near" is the side closest to the default camera (z > 0) and faces the far side. */
export type Side = "near" | "far";

export type Beat = { seg: Segment; t0: number };

export type Step = {
  t0: number;
  t1: number;
  title: Bilingual;
  desc: Bilingual;
  tone?: "ok" | "fault";
};

export type Marker = {
  /** The marker appears once playback reaches this step. */
  step: number;
  pos: V3;
  kind: "bounce" | "ok" | "fault";
  label: Bilingual;
};

/** Where a player stands at time t. With `reach` set, the player also hits the ball at t. */
export type PlayerKey = { t: number; stand: V3; reach?: number };

export type Rally = {
  beats: Beat[];
  duration: number;
  /** Ball position before the first hit. */
  hold: V3;
  steps: Step[];
  markers: Marker[];
  players: Partial<Record<Side, PlayerKey[]>>;
  pathColor: string;
  /** True draws the whole ball path up front (an aim line); false reveals it step by step. */
  fullPath: boolean;
  /** Tags shown over the players. Defaults to server (near) and receiver (far). */
  roles?: Partial<Record<Side, Bilingual>>;
};

/** One example a chapter can play, chosen from a list. */
export type Demo = {
  id: string;
  label: Bilingual;
  /** Whether the example ends well or in a fault. */
  tone: "ok" | "fault";
  build: () => Rally;
};

/** The roles for examples that are about one player rather than about serving. */
export const YOU_AND_OPPONENT: Rally["roles"] = {
  near: { zh: "你", en: "You" },
  far: { zh: "對手", en: "Opponent" },
};

// Mannequin proportions, shared by the pose maths here and the Player mesh.
export const BODY = { shoulderY: 1.35, arm: 0.75, armX: 0.25 } as const;

/** Lays segments end to end, starting at `start` seconds. */
export function sequence(start: number, segs: Segment[]): Beat[] {
  let t = start;
  return segs.map((seg) => {
    const beat = { seg, t0: t };
    t += seg.duration;
    return beat;
  });
}

export const beatEnd = (b: Beat) => b.t0 + b.seg.duration;

/** The key for a player who hits the ball at `contact` at time t. */
export function hitKey(side: Side, t: number, contact: V3): PlayerKey {
  const cos = Math.min(Math.max((BODY.shoulderY - contact[1]) / BODY.arm, -1), 1);
  const reach = Math.acos(cos);
  const forward = BODY.arm * Math.sin(reach);
  // The paddle arm is on the player's right, and each side faces the other.
  const stand: V3 =
    side === "near"
      ? [contact[0] - BODY.armX, 0, contact[2] + forward]
      : [contact[0] + BODY.armX, 0, contact[2] - forward];
  return { t, stand, reach };
}

export function ballAt(rally: Rally, t: number): V3 {
  const { beats } = rally;
  if (beats.length === 0 || t < beats[0].t0) return rally.hold;
  let beat = beats[0];
  for (const b of beats) {
    if (b.t0 <= t) beat = b;
    else break;
  }
  return at(beat.seg, t - beat.t0);
}

export function stepAt(rally: Rally, t: number): number {
  let index = 0;
  rally.steps.forEach((s, i) => {
    if (s.t0 <= t) index = i;
  });
  return index;
}

const smooth = (u: number) => {
  const c = Math.min(Math.max(u, 0), 1);
  return c * c * (3 - 2 * c);
};
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

const ARM_IDLE = 0.25;
const ARM_BACK = -0.9;
const ARM_FOLLOW = 0.8;

/** Arm angle in radians, measured forward from hanging straight down. */
function armAt(keys: PlayerKey[], t: number): number {
  for (const k of keys) {
    if (k.reach === undefined) continue;
    const dt = t - k.t;
    if (dt < -0.35 || dt > 0.4) continue;
    if (dt < -0.12) return mix(ARM_IDLE, ARM_BACK, smooth((dt + 0.35) / 0.23));
    if (dt < 0) return mix(ARM_BACK, k.reach, smooth((dt + 0.12) / 0.12));
    if (dt < 0.14) return mix(k.reach, k.reach + ARM_FOLLOW, smooth(dt / 0.14));
    return mix(k.reach + ARM_FOLLOW, ARM_IDLE, smooth((dt - 0.14) / 0.26));
  }
  return ARM_IDLE;
}

export function playerPose(keys: PlayerKey[], t: number): { pos: V3; arm: number } {
  let pos = keys[0].stand;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t < a.t) break;
    // Recover from the last shot, then get set a beat before the next one.
    const start = a.t + 0.25;
    const end = Math.max(b.t - 0.15, start + 0.1);
    const u = smooth((t - start) / (end - start));
    pos = [mix(a.stand[0], b.stand[0], u), 0, mix(a.stand[2], b.stand[2], u)];
  }
  if (t >= keys[keys.length - 1].t) pos = keys[keys.length - 1].stand;
  return { pos, arm: armAt(keys, t) };
}

/** The ball path of each beat as line points, with the step in which that beat starts. */
export function beatPaths(rally: Rally, perBeat = 24): { points: V3[]; step: number }[] {
  return rally.beats.map((b) => ({
    points: Array.from({ length: perBeat + 1 }, (_, i) => at(b.seg, (b.seg.duration * i) / perBeat)),
    step: stepAt(rally, b.t0 + 1e-4),
  }));
}
