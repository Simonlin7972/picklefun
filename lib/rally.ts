import { inferStroke, standFor, type Facing, type Stroke, type Wing } from "./athlete";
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

/** Where a player stands at time t. With `contact` set, the player also hits the ball there at t. */
export type PlayerKey = { t: number; stand: V3; contact?: V3; stroke?: Stroke; wing?: Wing };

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
  /** A second player on a side, for the examples that show all four doubles players. */
  partners?: Partial<Record<Side, PlayerKey[]>>;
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
  near: { zh: "你", en: "You", ja: "あなた", vi: "Bạn", es: "Tú", ko: "나" },
  far: { zh: "對手", en: "Opponent", ja: "相手", vi: "Đối thủ", es: "Rival", ko: "상대" },
};

/** The near player faces -z, toward the far side; the far player faces +z. */
export const facingOf = (side: Side): Facing => (side === "near" ? -1 : 1);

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

/** The key for a player who hits the ball at `contact` at time t, standing where that stroke needs them. */
export function hitKey(side: Side, t: number, contact: V3, stroke: Stroke = inferStroke(contact), wing: Wing = "fore"): PlayerKey {
  return { t, stand: standFor(facingOf(side), contact, stroke, wing), contact, stroke, wing };
}

export function ballAt(rally: Pick<Rally, "beats" | "hold">, t: number): V3 {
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

/** Where a player is at time t: at each key on time, gliding between them. */
export function standAt(keys: PlayerKey[], t: number): V3 {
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
  return pos;
}

/** The ball path of each beat as line points, with the step in which that beat starts. */
export function beatPaths(rally: Rally, perBeat = 24): { points: V3[]; step: number }[] {
  return rally.beats.map((b) => ({
    points: Array.from({ length: perBeat + 1 }, (_, i) => at(b.seg, (b.seg.duration * i) / perBeat)),
    step: stepAt(rally, b.t0 + 1e-4),
  }));
}
