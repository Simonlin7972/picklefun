import { COURT, netHeight } from "../court";
import { arc, at, bounce, endOf, fall, G, velocityAt, type Segment, type V3 } from "../trajectory";

/**
 * Finger Pickle: one swipe is one shot.
 *
 * Axes as everywhere else: x across the court, z along it (net at 0), y up. The player is
 * on the near side (z > 0) and hits towards -z; the camera stands behind them, so the
 * screen's right is +x.
 *
 * The mapping, chosen so it can be learnt without reading anything:
 * - how far you swipe is how deep the ball goes (a short flick drops it in the kitchen),
 * - how fast you swipe is how flat it flies (slow floats it up, fast drives it low),
 * - the swipe's angle is where it goes left or right,
 * - a swipe down smashes a high ball, a tap blocks it back.
 */

/**
 * A finished swipe, in CSS pixels. `dy` is positive downwards, as on screen. `h` is the screen height.
 * `path`, when the input has it, is the way the finger went, as points from where it came down: a
 * zigzag drawn with it is a power shot of its own.
 */
export type Swipe = { dx: number; dy: number; ms: number; h: number; path?: [number, number][] };

export type ShotKind = "dink" | "drop" | "drive" | "lob" | "smash" | "block";

/** What the player meant: how deep past the net, which way, and how high over it. */
export type Intent = {
  kind: ShotKind;
  /** Metres past the net where the ball should land. */
  depth: number;
  /** Radians off straight ahead; positive is to the player's right (+x). */
  aim: number;
  /** Metres above the top of the net the ball should cross it. A smash ignores this. */
  clearance: number;
};

/** Shorter than this, as a share of the screen height, a touch is a tap. */
export const TAP = 0.035;
/** Swipe lengths (share of screen height) mapped onto the shortest and longest shot. */
export const SHORT = 0.05;
export const LONG = 0.42;
/** Landing depths past the net for the shortest and the longest swipe. */
const NEAREST = 0.9;
const DEEPEST = 6.3;
/** Swipe speeds (screen heights a second) from a floated ball to a flat drive. */
export const SLOW = 1.0;
const FAST = 3.6;
/** The widest a shot can be aimed. */
const MAX_AIM = 0.6;
/** Contact at least this high (m) can be smashed; below it a downward swipe goes into the net. */
export const SMASH_HEIGHT = 1.3;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export function swipeToIntent(s: Swipe): Intent {
  const len = Math.hypot(s.dx, s.dy) / s.h;
  if (len < TAP) return { kind: "block", depth: 3.2, aim: 0, clearance: 0.45 };

  const aim = clamp(Math.atan2(s.dx, Math.abs(s.dy)), -MAX_AIM, MAX_AIM);
  if (s.dy > 0 && s.dy > Math.abs(s.dx) * 0.6) {
    return { kind: "smash", depth: 4.6, aim, clearance: 0 };
  }

  const speed = len / (Math.max(s.ms, 16) / 1000);
  const reach = clamp((len - SHORT) / (LONG - SHORT), 0, 1);
  const pace = clamp((speed - SLOW) / (FAST - SLOW), 0, 1);
  const depth = lerp(NEAREST, DEEPEST, reach);
  // Slow: a soft float, or a lob when it is also long. Fast: flat over the net.
  const high = 0.32 + reach * 3.3;
  const low = 0.1 + reach * 0.3;
  const clearance = lerp(high, low, pace);

  let kind: ShotKind;
  if (clearance > 2) kind = "lob";
  else if (depth < COURT.nvz + 0.2) kind = "dink";
  else if (pace >= 0.5) kind = "drive";
  else kind = "drop";
  return { kind, depth, aim, clearance };
}

export type Grade = "perfect" | "good" | "early" | "late";

/** Seconds either side of the ideal contact for each grade; past WINDOW the paddle misses. */
export const PERFECT = 0.07;
export const GOOD = 0.15;
export const WINDOW = 0.28;

/** How well timed a hit `dt` seconds after the ideal moment was, or null for a miss. */
export function gradeOf(dt: number): Grade | null {
  const a = Math.abs(dt);
  if (a > WINDOW) return null;
  if (a <= PERFECT) return "perfect";
  if (a <= GOOD) return "good";
  return dt < 0 ? "early" : "late";
}

/**
 * Bad timing spoils the shot: early pulls it left, late pushes it right, and late also
 * leaves it short and low. 0 at perfect, 1 at the edge of the window.
 */
export function spoil(intent: Intent, dt: number): Intent {
  const err = clamp((Math.abs(dt) - PERFECT) / (WINDOW - PERFECT), 0, 1);
  if (err === 0) return intent;
  const dir = dt < 0 ? -1 : 1;
  return {
    ...intent,
    aim: intent.aim + dir * err * 0.32,
    depth: intent.depth + (dt < 0 ? 0.7 : -0.9) * err,
    clearance: Math.max(intent.clearance - (dt > 0 ? 0.3 : 0) * err, -0.3),
  };
}

/** How much of the hitter's offset from the centre line a straight shot keeps. */
export const CENTRE_PULL = 0.4;

export type Outcome = "in" | "net" | "out";

export type Shot = {
  kind: ShotKind;
  /** The flight, then bounces, back to back. */
  segs: Segment[];
  outcome: Outcome;
  /** Where the ball first comes down: on the court, or at the foot of the net. */
  land: V3;
  /** Seconds after contact until it gets there. */
  landT: number;
  /**
   * How many of the segments are the flight before the first landing: one, unless the ball
   * is steered, as a shot around the net post is.
   */
  flights?: number;
  /** A ball that vanishes in flight and comes back elsewhere: when (seconds after it was struck), from where, to where. */
  warp?: { t: number; from: V3; to: V3 };
  /** Copies of the ball that split off it in flight, each from `at` seconds after it was struck: only one ball is real. */
  decoys?: { at: number; segs: Segment[] }[];
};

/** How much bounce a ball keeps off the court, upwards and along it. */
export const RESTITUTION = 0.62;
export const GRIP = 0.62;

/** The ball's flight after it lands, as a few smaller and smaller bounces. */
export function bouncesAfter(seg: Segment, n = 3): Segment[] {
  const out: Segment[] = [];
  let prev = seg;
  for (let i = 0; i < n; i++) {
    prev = bounce(prev, RESTITUTION * (1 - i * 0.12), GRIP);
    out.push(prev);
  }
  return out;
}

/** Height at which a flight crosses the net, or null if it never does. */
function atNet(s: Segment): V3 | null {
  if (s.v0[2] === 0) return null;
  const t = -s.p0[2] / s.v0[2];
  return t > 0 && t < s.duration ? at(s, t) : null;
}

/**
 * The arc from `from` to `to` that crosses the net at height `h`, so the same swipe clears
 * the net by the same amount from the baseline as from the kitchen line. The crossing rises
 * with the arc's peak, so the peak is found by halving.
 */
function over(from: V3, to: V3, h: number): Segment {
  let lo = Math.max(from[1], to[1]) + 0.05;
  let hi = 15;
  const crossing = (apex: number) => atNet(arc(from, to, apex))?.[1] ?? h;
  if (crossing(lo) >= h) return arc(from, to, lo);
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (crossing(mid) < h) lo = mid;
    else hi = mid;
  }
  return arc(from, to, hi);
}

/**
 * The shot struck from `from` towards the side `toward` (-1 is the far side, +1 the near),
 * and how it ends.
 */
export function solveShot(from: V3, intent: Intent, toward: -1 | 1): Shot {
  const tz = toward * intent.depth;
  const dist = Math.abs(from[2] - tz);
  // Aim is to the hitter's right: +x for the near player, -x for the far one. Straight ahead
  // from out wide drifts back towards the middle, as a real player's would, so a straight
  // swipe from the sideline stays in.
  const tx = from[0] * CENTRE_PULL + Math.tan(intent.aim) * dist * -toward;
  const to: V3 = [tx, COURT.ballR, tz];
  // A smash goes down from where it is struck; everything else is aimed over the net.
  const flight = intent.kind === "smash" ? arc(from, to, from[1] + 0.02) : over(from, to, netHeight(0) + intent.clearance);

  // Does it clear the net? Check the height where it crosses z = 0.
  const p = atNet(flight);
  if (p && p[1] < netHeight(p[0]) + COURT.ballR) {
    const tn = -flight.p0[2] / flight.v0[2];
    const upTo: Segment = { ...flight, duration: tn };
    const v = velocityAt(flight, tn);
    // It drops dead off the net, back on the hitter's side.
    const drop = fall([p[0], p[1], -toward * 0.06], [v[0] * 0.05, Math.min(v[1], 0) * 0.2, -toward * 0.4]);
    return { kind: intent.kind, segs: [upTo, drop, ...bouncesAfter(drop, 2)], outcome: "net", land: endOf(drop), landT: tn + drop.duration };
  }

  const land = endOf(flight);
  const inside = Math.abs(land[0]) <= COURT.halfW + COURT.ballR && Math.abs(land[2]) <= COURT.halfL + COURT.ballR && Math.sign(land[2]) === toward;
  return { kind: intent.kind, segs: [flight, ...bouncesAfter(flight)], outcome: inside ? "in" : "out", land, landT: flight.duration };
}

/** Where along a shot's path (seconds after it was struck) someone receiving it would best hit it. */
export type Contact = { t: number; pos: V3; volley: boolean };

/** Hit at least this high after a bounce; a lower peak is taken at its top. */
const LOW = 0.35;
/** Above this, wait for the ball to come down to it. */
const HIGH = 1.15;
/** A lob this high is smashed out of the air, at this height. */
const SMASH_AT = 2.3;

/** The moment to meet a shot: out of the air if it is a high lob, otherwise after its first bounce. */
export function contactOn(shot: Shot): Contact {
  const n = shot.flights ?? 1;
  const flight = shot.segs[n - 1];
  const up = shot.segs[n];
  // When the last part of the flight began.
  const before = shot.segs.slice(0, n - 1).reduce((a, x) => a + x.duration, 0);
  const peak = flight.p0[1] + (flight.v0[1] * flight.v0[1]) / (2 * G);
  if (shot.kind === "lob" && peak > SMASH_AT + 0.4) {
    // Coming down through SMASH_AT.
    const vy = flight.v0[1];
    const t = (vy + Math.sqrt(vy * vy - 2 * G * (SMASH_AT - flight.p0[1]))) / G;
    return { t: before + t, pos: at(flight, t), volley: true };
  }
  const top = up.v0[1] / G;
  const topY = up.p0[1] + (up.v0[1] * up.v0[1]) / (2 * G);
  let t: number;
  if (topY <= LOW) t = top;
  else if (topY <= HIGH) t = top + 0.04;
  else {
    const vy = up.v0[1];
    t = (vy + Math.sqrt(vy * vy - 2 * G * (HIGH - up.p0[1]))) / G;
  }
  t = Math.min(t, up.duration * 0.9);
  return { t: before + flight.duration + t, pos: at(up, t), volley: false };
}

/** Where the ball is `t` seconds after a shot was struck, through its bounces, resting after the last. */
export function ballOn(shot: Shot, t: number): V3 {
  let rest = t;
  for (const s of shot.segs) {
    if (rest <= s.duration) return at(s, rest);
    rest -= s.duration;
  }
  const last = shot.segs[shot.segs.length - 1];
  const p = endOf(last);
  // Rolling to a stop.
  const v = velocityAt(last, last.duration);
  const roll = Math.min(rest, 1.2);
  const k = roll - (roll * roll) / 2.4;
  return [p[0] + v[0] * 0.5 * k, COURT.ballR, p[2] + v[2] * 0.5 * k];
}

/** When each landing of a shot happens (seconds after it was struck), for the bounce sounds. */
export function landingsOf(shot: Shot): number[] {
  const out: number[] = [];
  let t = 0;
  const flights = shot.flights ?? 1;
  shot.segs.forEach((s, i) => {
    t += s.duration;
    // The net shot's first segment ends at the net, not on the ground; a steered flight's
    // early parts end in the air.
    if (!(shot.outcome === "net" && i === 0) && i >= flights - 1) out.push(t);
  });
  return out;
}
