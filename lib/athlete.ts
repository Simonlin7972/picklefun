import { COURT } from "./court";
import type { PlayerKey } from "./rally";
import type { V3 } from "./trajectory";

/*
 * How a player's body moves: a library of poses, the swing for each kind of
 * shot, and the leg angles for standing, crouching and running. Pure maths;
 * components/scene/Athlete.tsx turns a pose into joint rotations.
 *
 * Poses are written in the player's own frame, as [right, up, forward] in
 * metres from the point between their feet.
 */

export type Stroke = "serve" | "drive" | "dink" | "volley" | "smash";
/** Forehand or backhand. */
export type Wing = "fore" | "back";
/** +1 faces +z (the far team), -1 faces -z (the near team). */
export type Facing = 1 | -1;

/** Body measurements in metres, shared by the pose maths and the mesh. */
export const RIG = {
  thigh: 0.45,
  shin: 0.44,
  /** Height of the ankle joint above the sole. */
  ankle: 0.075,
  hipX: 0.095,
  spineY: 0.06,
  chestY: 0.38,
  shoulderX: 0.185,
  shoulderY: 0.02,
  upperArm: 0.31,
  forearm: 0.28,
  /** From the wrist to the middle of the paddle face. */
  paddle: 0.29,
} as const;

/** Where the ball meets the paddle, relative to the player's feet, as [right, forward]. */
const REACH: Record<Stroke, Record<Wing, [number, number]>> = {
  serve: { fore: [0.42, 0.5], back: [0.42, 0.5] },
  drive: { fore: [0.72, 0.45], back: [-0.62, 0.48] },
  dink: { fore: [0.38, 0.62], back: [-0.3, 0.62] },
  volley: { fore: [0.42, 0.62], back: [-0.3, 0.62] },
  smash: { fore: [0.28, 0.32], back: [0.28, 0.32] },
};

/** Where a player stands to hit a ball at `contact` with the given stroke. */
export function standFor(facing: Facing, contact: V3, stroke: Stroke, wing: Wing): V3 {
  const [r, f] = REACH[stroke][wing];
  return [contact[0] + facing * r, 0, contact[2] - facing * f];
}

/** Where the paddle meets a ball at height `y` for a player standing at `stand`: the inverse of standFor. */
export function contactFor(facing: Facing, stand: V3, stroke: Stroke, wing: Wing, y: number): V3 {
  const [r, f] = REACH[stroke][wing];
  return [stand[0] - facing * r, y, stand[2] + facing * f];
}

/** A best guess at the stroke from where the ball is met. */
export function inferStroke(contact: V3): Stroke {
  if (contact[1] > 1.75) return "smash";
  if (Math.abs(contact[2]) < COURT.nvz + 0.9) return contact[1] < 0.6 ? "dink" : "volley";
  return "drive";
}

export type Pose = {
  /** Paddle wrist. */
  hand: V3;
  /** Along the paddle, from the handle to the tip. */
  axis: V3;
  /** Out of the hitting face. */
  face: V3;
  /** The direction the paddle elbow points. */
  elbow: V3;
  /** The other hand, and where its elbow points. */
  free: V3;
  freeElbow: V3;
  /** Knee bend in radians. */
  crouch: number;
  /** Upper body tipped forward, in radians. */
  lean: number;
  /** Upper body tipped to the right, in radians. */
  side: number;
  /** Shoulders turned to the right, in radians. */
  twist: number;
  /** Feet off the ground, in metres. */
  hop: number;
  /** Left foot forward (+) or back (-), as a hip angle in radians. */
  stagger: number;
};

// ---- vector helpers ----

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const lerp3 = (a: V3, b: V3, u: number): V3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
function norm(x: number, y: number, z: number): V3 {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}
const unit = (a: V3) => norm(a[0], a[1], a[2]);

/** Turns direction `a` toward direction `b` at a steady rate. */
function slerp(a: V3, b: V3, u: number): V3 {
  const w = Math.acos(clamp(dot(a, b), -1, 1));
  const s = Math.sin(w);
  if (s < 1e-3) return unit(add(lerp3(a, b, u), [0, 1e-3, 0]));
  return add(scale(a, Math.sin((1 - u) * w) / s), scale(b, Math.sin(u * w) / s));
}

/** Blends two poses. `bulge` pushes the paddle hand off the straight line between them, most at the middle. */
export function mixPose(a: Pose, b: Pose, u: number, bulge?: V3): Pose {
  const hand = lerp3(a.hand, b.hand, u);
  return {
    hand: bulge ? add(hand, scale(bulge, Math.sin(Math.PI * u))) : hand,
    axis: slerp(a.axis, b.axis, u),
    face: slerp(a.face, b.face, u),
    elbow: slerp(a.elbow, b.elbow, u),
    free: lerp3(a.free, b.free, u),
    freeElbow: slerp(a.freeElbow, b.freeElbow, u),
    crouch: mix(a.crouch, b.crouch, u),
    lean: mix(a.lean, b.lean, u),
    side: mix(a.side, b.side, u),
    twist: mix(a.twist, b.twist, u),
    hop: mix(a.hop, b.hop, u),
    stagger: mix(a.stagger, b.stagger, u),
  };
}

// ---- the pose library ----

/** On the balls of the feet, knees bent, paddle up in front: waiting for the ball. */
export const READY: Pose = {
  hand: [0.14, 1.0, 0.4],
  axis: norm(0.08, 0.85, 0.5),
  face: norm(0, -0.25, 1),
  elbow: norm(0.55, -1, -0.25),
  free: [-0.17, 0.98, 0.36],
  freeElbow: norm(-0.55, -1, -0.25),
  crouch: 0.6,
  lean: 0.2,
  side: 0,
  twist: 0,
  hop: 0,
  stagger: 0.05,
};

/** Standing between rallies, paddle held loosely. */
export const IDLE: Pose = {
  hand: [0.28, 0.93, 0.18],
  axis: norm(0.15, -0.25, 0.95),
  face: norm(-1, 0.2, 0),
  elbow: norm(0.3, -1, -0.3),
  free: [-0.26, 0.9, 0.05],
  freeElbow: norm(-0.3, -1, -0.4),
  crouch: 0.12,
  lean: 0.04,
  side: 0,
  twist: 0,
  hop: 0,
  stagger: 0,
};

type Timing = { prep: number; back: number; follow: number; recover: number };

const TIMING: Record<Stroke, Timing> = {
  serve: { prep: 0.35, back: 0.42, follow: 0.4, recover: 0.5 },
  drive: { prep: 0.28, back: 0.36, follow: 0.34, recover: 0.42 },
  dink: { prep: 0.25, back: 0.32, follow: 0.3, recover: 0.38 },
  volley: { prep: 0.15, back: 0.2, follow: 0.18, recover: 0.32 },
  smash: { prep: 0.3, back: 0.45, follow: 0.38, recover: 0.5 },
};

/** The key poses of one swing: before it starts, at the top of the backswing, at contact and at the end. */
type Swing = { pre: Pose; back: Pose; hit: Pose; follow: Pose; bulgeIn?: V3; bulgeOut?: V3 };

/** Bend the knees more, and tip forward more, the lower the ball. */
const crouchFor = (y: number) => clamp(0.45 + (1.0 - y) * 1.5, 0.35, 1.5);
const leanFor = (y: number) => clamp(0.18 + (1.0 - y) * 0.45, 0.1, 0.55);
/** Paddle wrist for the paddle face to meet the ball at `c`. */
const wristAt = (c: V3, axis: V3): V3 => add(c, scale(axis, -RIG.paddle));

function swingFor(stroke: Stroke, wing: Wing, c: V3, base: Pose): Swing {
  const y = c[1];
  const P = (o: Partial<Pose>): Pose => ({ ...base, ...o });

  if (stroke === "serve") {
    // Underhand: the paddle swings back low, through below the waist, and up to finish high.
    const hold: V3 = [c[0], c[1] - 0.075, c[2]];
    const axis = norm(0.12, -0.6, 0.8);
    const body = { crouch: crouchFor(y) * 0.75, lean: 0.22, stagger: 0.3 };
    const hit = P({ ...body, hand: wristAt(c, axis), axis, face: norm(0, 0.5, 0.85), elbow: norm(0.4, -1, 0), twist: 0.05, free: [-0.32, 0.95, 0.3] });
    return {
      pre: P({ ...body, hand: [0.34, 0.92, 0.12], axis: norm(0.15, -0.5, 0.85), face: norm(0, 0.4, 0.9), elbow: norm(0.4, -1, -0.2), twist: 0.1, free: hold, freeElbow: norm(-0.4, -1, -0.2) }),
      back: P({ ...body, hand: [0.36, 0.72, -0.4], axis: norm(0.1, -0.9, -0.45), face: norm(0, -0.4, 0.9), elbow: norm(0.4, -1, 0), twist: 0.45, free: hold, freeElbow: norm(-0.4, -1, -0.2) }),
      hit,
      follow: P({ ...body, hand: [0.02, 1.45, 0.42], axis: norm(-0.2, 0.85, 0.45), face: norm(0, -0.45, 0.9), elbow: norm(0.5, -0.4, 0.6), twist: -0.3, free: [-0.38, 0.92, 0.05] }),
      bulgeIn: [0, -0.08, 0],
    };
  }

  if (stroke === "smash") {
    // Turn sideways, paddle dropped behind the back, free hand pointing at the ball; then reach up and snap down.
    const axis = norm(0.05, 0.72, 0.7);
    return {
      pre: base,
      back: P({ hand: [0.32, 1.5, -0.22], axis: norm(0.05, -0.8, -0.6), face: norm(0, -0.6, 0.8), elbow: norm(1, 0.6, -0.2), free: [-0.2, 2.0, 0.4], freeElbow: norm(-0.6, 0, -0.6), crouch: 0.45, lean: -0.22, twist: 0.65, side: -0.15, stagger: -0.2, hop: 0 }),
      hit: P({ hand: wristAt(c, axis), axis, face: norm(0, -0.55, 0.8), elbow: norm(0.9, 0.1, -0.4), free: [-0.35, 1.2, 0.3], freeElbow: norm(-0.6, -1, -0.3), crouch: 0.3, lean: 0.12, twist: -0.05, side: -0.08, stagger: -0.15, hop: y > 2.3 ? 0.12 : 0 }),
      follow: P({ hand: [-0.22, 0.85, 0.38], axis: norm(-0.3, -0.65, 0.7), face: norm(0, 0.73, 0.68), elbow: norm(0.5, -0.6, 0.6), free: [-0.35, 0.9, -0.05], crouch: 0.55, lean: 0.45, twist: -0.55, side: 0.05, stagger: -0.1, hop: 0 }),
    };
  }

  const fore = wing === "fore";
  const s = fore ? 1 : -1;
  const body = { crouch: crouchFor(y), lean: leanFor(y) };

  if (stroke === "drive") {
    // Unit turn, low-to-high swing, finish over the opposite shoulder.
    const tilt = clamp((y - 0.95) * 0.9, -0.5, 0.3);
    const axis = norm(0.8 * s, tilt, 0.5);
    const top = Math.max(0.85, y + 0.1);
    return {
      pre: base,
      back: fore
        ? P({ ...body, hand: [0.55, top, -0.38], axis: norm(0.3, 0.25, -0.9), face: norm(0.95, 0.1, -0.25), elbow: norm(0.6, -1, -0.4), twist: 0.8, free: [-0.05, 1.2, 0.45], stagger: 0.22 })
        : P({ ...body, hand: [-0.42, top, -0.12], axis: norm(-0.35, 0.3, -0.88), face: norm(-0.95, 0.1, -0.25), elbow: norm(0.2, -1, 0.5), twist: -0.85, free: [-0.32, top - 0.02, -0.02], stagger: -0.22 }),
      hit: P({ ...body, hand: wristAt(c, axis), axis, face: norm(0, 0.12, 1), elbow: fore ? norm(0.6, -1, -0.4) : norm(-0.2, -1, 0.2), twist: 0.12 * s, side: 0.08 * s, free: fore ? [-0.32, 1.0, 0.15] : [-0.5, 1.0, -0.2], stagger: 0.22 * s }),
      follow: fore
        ? P({ crouch: body.crouch * 0.7, lean: body.lean * 0.6, hand: [-0.28, 1.42, 0.22], axis: norm(-0.45, 0.7, -0.5), face: norm(-0.7, 0, 0.7), elbow: norm(0.4, -0.2, 1), twist: -0.6, free: [-0.42, 1.0, -0.12], stagger: 0.22 })
        : P({ crouch: body.crouch * 0.7, lean: body.lean * 0.6, hand: [0.45, 1.38, 0.28], axis: norm(0.5, 0.75, -0.2), face: norm(0.6, 0, 0.8), elbow: norm(0.6, -0.3, 0.6), twist: 0.4, free: [-0.5, 0.95, -0.3], stagger: -0.22 }),
      bulgeIn: [0, -0.05, 0.12],
      bulgeOut: [0, 0, 0.15],
    };
  }

  if (stroke === "dink") {
    // Knees down, paddle head low and face open, a short lift through the ball.
    const axis = norm(0.22 * s, -0.6, 0.77);
    const hit = P({ hand: wristAt(c, axis), axis, face: norm(0, 0.65, 0.75), elbow: fore ? norm(0.5, -1, -0.2) : norm(-0.2, -1, 0.2), free: fore ? [-0.45, 0.9, 0.25] : [-0.5, 0.9, 0.05], crouch: crouchFor(y) + 0.15, lean: leanFor(y) + 0.12, twist: 0.05 * s, stagger: 0.15 * s });
    return {
      pre: base,
      back: { ...hit, hand: add(hit.hand, [0.04 * s, 0.04, -0.22]), axis: norm(0.2 * s, -0.8, 0.55), twist: 0.2 * s },
      hit,
      follow: { ...hit, hand: add(hit.hand, [-0.02 * s, 0.18, 0.3]), axis: norm(0.12 * s, -0.2, 0.97), face: norm(0, 0.97, 0.2), twist: -0.05 * s, crouch: hit.crouch * 0.9 },
    };
  }

  // Volley: paddle up in front, a short punch with almost no backswing.
  const lift = clamp(y - 1.0, -0.55, 0.7);
  const axis = norm(0.45 * s, 0.35 + lift, 0.6);
  const hit = P({ hand: wristAt(c, axis), axis, face: norm(0, 0, 1), elbow: fore ? norm(0.7, -1, -0.1) : norm(0, -1, 0.5), free: fore ? [-0.25, 1.05, 0.35] : [-0.35, 1.05, 0.3], crouch: crouchFor(y) * 0.9 + 0.15, lean: 0.2, twist: 0.08 * s, stagger: 0.1 * s });
  return {
    pre: base,
    back: { ...hit, hand: add(hit.hand, [0.06 * s, 0.06, -0.2]), axis: norm(0.4 * s, 0.75 + lift * 0.3, 0.25), twist: 0.3 * s },
    hit,
    follow: { ...hit, hand: add(hit.hand, [-0.04 * s, -0.06, 0.16]), twist: -0.05 * s },
  };
}

/** A world point in a player's own frame, for a player standing at `stand` facing `facing`. */
function toLocal(facing: Facing, stand: V3, p: V3): V3 {
  return [-facing * (p[0] - stand[0]), p[1], facing * (p[2] - stand[2])];
}

/**
 * The body pose at time t: the swing for whichever hit is coming up or just
 * happened, or `base` when no hit is near.
 */
export function poseAt(keys: PlayerKey[], t: number, facing: Facing, base: Pose): Pose {
  for (const k of keys) {
    if (!k.contact || !k.stroke) continue;
    const time = TIMING[k.stroke];
    const tc = k.t;
    const s1 = tc - time.back;
    const s0 = s1 - time.prep;
    const s3 = tc + time.follow;
    const s4 = s3 + time.recover;
    if (t >= s4) continue;

    const c = toLocal(facing, k.stand, k.contact);
    const sw = swingFor(k.stroke, k.wing ?? "fore", c, base);
    let pose: Pose;
    if (t <= s0) pose = sw.pre;
    else if (t < s1) pose = mixPose(sw.pre, sw.back, smooth((t - s0) / time.prep));
    // Accelerate into the ball, then let the paddle slow down through the finish.
    else if (t < tc) {
      const u = (t - s1) / time.back;
      pose = mixPose(sw.back, sw.hit, u * u, sw.bulgeIn);
    } else if (t < s3) {
      const u = (t - tc) / time.follow;
      pose = mixPose(sw.hit, sw.follow, 1 - (1 - u) * (1 - u), sw.bulgeOut);
    } else pose = mixPose(sw.follow, base, smooth((t - s3) / time.recover));

    if (k.stroke === "serve") {
      // The free hand holds the ball until the paddle is about to meet it.
      const hold: V3 = [c[0], c[1] - 0.075, c[2]];
      pose = { ...pose, free: lerp3(hold, pose.free, smooth((t - (tc - 0.06)) / 0.22)) };
    }
    return pose;
  }
  return base;
}

// ---- legs ----

/** How the legs are moving: the stride phase and the speed forward and to the right, in the player's frame. */
export type Gait = { phase: number; forward: number; right: number };

export type LegAngles = {
  /** Thigh swung forward, in radians. */
  flex: number;
  /** Knee bend, in radians. */
  knee: number;
  /** Ankle rotation that keeps the foot flat: the sum of all three is zero. */
  ankle: number;
  /** Leg swung out to the side, in radians. */
  spread: number;
};

/** Leg angles for a pose and gait, and the hip height that keeps the lower foot on the ground. */
export function legsFor(p: Pose, g: Gait): { hip: number; left: LegAngles; right: LegAngles } {
  const run = clamp(g.forward * 0.15, -0.45, 0.45);
  const shuffle = clamp(Math.abs(g.right) * 0.11, 0, 0.3);
  const sin = Math.sin(g.phase);
  const cos = Math.cos(g.phase);
  const leg = (sign: 1 | -1): LegAngles => {
    const flex = p.crouch * 0.5 + p.stagger * sign + run * sin * sign;
    const knee = p.crouch + Math.abs(run) * 1.5 * Math.max(0, -cos * sign) + shuffle * 1.6 * Math.max(0, sin * sign);
    return { flex, knee, ankle: flex - knee, spread: 0.06 + shuffle * (0.5 + 0.5 * sin * sign) };
  };
  const left = leg(1);
  const right = leg(-1);
  const reach = (l: LegAngles) => (RIG.thigh * Math.cos(l.flex) + RIG.shin * Math.cos(l.flex - l.knee)) * Math.cos(l.spread);
  return { hip: Math.max(reach(left), reach(right)) + RIG.ankle + p.hop, left, right };
}
