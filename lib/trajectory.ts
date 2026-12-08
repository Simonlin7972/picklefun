import { COURT } from "./court";

export type V3 = [number, number, number];

export const G = 9.81;

/** One stretch of free flight: the ball follows a parabola from p0 for `duration` seconds. */
export type Segment = { p0: V3; v0: V3; duration: number };

export function at(s: Segment, t: number): V3 {
  const c = Math.min(Math.max(t, 0), s.duration);
  return [
    s.p0[0] + s.v0[0] * c,
    s.p0[1] + s.v0[1] * c - 0.5 * G * c * c,
    s.p0[2] + s.v0[2] * c,
  ];
}

export function velocityAt(s: Segment, t: number): V3 {
  return [s.v0[0], s.v0[1] - G * t, s.v0[2]];
}

export const endOf = (s: Segment): V3 => at(s, s.duration);

/** A shot from `from` to `to` that peaks `apex` metres above the ground. */
export function arc(from: V3, to: V3, apex: number): Segment {
  const top = Math.max(apex, from[1] + 0.05, to[1] + 0.05);
  const up = Math.sqrt((2 * (top - from[1])) / G);
  const down = Math.sqrt((2 * (top - to[1])) / G);
  const T = up + down;
  return {
    p0: from,
    v0: [(to[0] - from[0]) / T, G * up, (to[2] - from[2]) / T],
    duration: T,
  };
}

/**
 * The ball coming up off the court after `prev` lands. `restitution` is how much
 * vertical speed survives, `grip` how much horizontal speed. Without a `duration`
 * the bounce runs until the ball lands again.
 */
export function bounce(prev: Segment, restitution: number, grip: number, duration?: number): Segment {
  const p = endOf(prev);
  const v = velocityAt(prev, prev.duration);
  const vy = Math.abs(v[1]) * restitution;
  return {
    p0: [p[0], COURT.ballR, p[2]],
    v0: [v[0] * grip, vy, v[2] * grip],
    duration: duration ?? (2 * vy) / G,
  };
}

/** A segment that starts at `p0` with velocity `v0` and ends when the ball reaches the ground. */
export function fall(p0: V3, v0: V3): Segment {
  const h = Math.max(p0[1] - COURT.ballR, 0);
  const duration = (v0[1] + Math.sqrt(v0[1] * v0[1] + 2 * G * h)) / G;
  return { p0, v0, duration };
}
