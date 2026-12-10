import { IDLE, mixPose, poseAt, READY, RIG, type Facing, type Pose } from "./athlete";
import type { PlayerKey } from "./rally";
import type { V3 } from "./trajectory";

/*
 * Where each part of a player's body should be this frame: hips, feet, hands,
 * paddle and gaze. It runs lib/athlete.ts's poses through time and adds what a
 * single pose cannot: feet that stay planted until they step, weight moving
 * from foot to foot, hips turning before the shoulders, a split step when the
 * opponent hits, and eyes held on the contact point.
 *
 * Pure maths, shared by every body that can wear it (components/scene/rig/).
 * Positions are in the player's own frame, [right, up, forward] in metres from
 * the point they stand at; only the gaze is a world point.
 */

export type MotionInput = { pos: V3; keys: PlayerKey[] | null; t: number; ball: V3 | null; facing: Facing; dt: number };

export type FootPose = {
  /** Where the ankle joint goes. */
  ankle: V3;
  /** Heel lifted off the ground, the foot turning about its ball, in radians. */
  heel: number;
  /** Toes turned to the right, in radians. */
  yaw: number;
};

export type Targets = {
  /** Where the player stands, in world space, and which way they face. */
  pos: V3;
  facing: Facing;
  /** The middle of the hips. */
  pelvis: V3;
  /** Hips turned to the right, in radians. */
  hips: number;
  /** Upper body tipped forward and to the right, and shoulders turned to the right in all, in radians. */
  lean: number;
  side: number;
  twist: number;
  /** Chest rising with the breath, in radians. */
  breath: number;
  /** Left foot, then right. */
  feet: [FootPose, FootPose];
  /** Paddle wrist, paddle axis and face, paddle elbow; the free hand and its elbow. As in Pose. */
  hand: V3;
  axis: V3;
  face: V3;
  elbow: V3;
  free: V3;
  freeElbow: V3;
  /** What the eyes are on, in world space. */
  look: V3 | null;
};

type Foot = {
  /** On the ground at (x, z) in world space; y is how high a step has lifted it. */
  at: V3;
  from: V3;
  to: V3;
  /** Progress through the current step, 0 to 1, and its length in seconds and height in metres. */
  u: number;
  dur: number;
  lift: number;
  stepping: boolean;
};

/** What a player's motion remembers from frame to frame. */
export type Motion = {
  clock: number;
  seed: number;
  /** 0 standing about, 1 in the ready stance. */
  ready: number;
  last: V3 | null;
  vx: number;
  vz: number;
  /** Stride phase, for the arm swing and the bob of a run. */
  phase: number;
  feet: [Foot, Foot] | null;
  /** How long a foot has been a little out of place while standing still. */
  settle: number;
  lastBall: V3 | null;
  /** Whether the ball was last seen coming toward this player. */
  toward: boolean;
  /** Seconds into the current split step, or Infinity. */
  split: number;
};

export function createMotion(seed = 0): Motion {
  return { clock: 0, seed, ready: 0, last: null, vx: 0, vz: 0, phase: 0, feet: null, settle: 0, lastBall: null, toward: false, split: Infinity };
}

/** Hip to ankle, and the most of it a leg uses before the heel has to come up. */
const LEG = RIG.thigh + RIG.shin;
const REACH = LEG * 0.985;
/** Half the width between the feet, standing. */
const STANCE = 0.13;
/** How far the toes turn out. */
const TOE_OUT = 0.14;
/** Ankle to the ball of the foot, the pivot when the heel comes up. */
const TOE = 0.13;
/** How far ahead of the paddle hand the hips and the shoulders move through a swing, in seconds. */
const LEAD = { hips: 0.07, chest: 0.025 };
/** How long a split step takes. */
const SPLIT = 0.34;
/** How far a foot drifts from where it belongs before it steps, and when standing still, before it tidies up. */
const STEP_AT = 0.1;
const TIDY_AT = 0.05;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const smooth = (u: number) => {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
};
const unit = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** A world point in the frame of a player standing at `stand`, and back. */
export function toLocal(facing: Facing, stand: V3, p: V3): V3 {
  return [-facing * (p[0] - stand[0]), p[1], facing * (p[2] - stand[2])];
}
export function toWorld(facing: Facing, stand: V3, p: V3): V3 {
  return [stand[0] - facing * p[0], p[1], stand[2] + facing * p[2]];
}

const plant = (at: V3): Foot => ({ at: [at[0], 0, at[2]], from: at, to: at, u: 1, dur: 0.3, lift: 0, stepping: false });

/** Advances a player's motion by one frame and says where every part of the body goes. */
export function stepMotion(m: Motion, input: MotionInput): Targets {
  const { pos, keys, t, ball, facing } = input;
  const dt = clamp(input.dt, 0, 0.1);
  m.clock += dt;

  // ---- the pose, sampled a little ahead for the hips and shoulders ----

  m.ready += ((keys ? 1 : 0) - m.ready) * (1 - Math.exp(-dt * 4));
  const base: Pose = {
    ...mixPose(IDLE, READY, m.ready),
    // Standing about, the weight drifts from one foot to the other.
    weight: (1 - m.ready) * 0.4 * Math.sin(m.clock * 0.5 + m.seed * 6.3),
  };
  const sample = (lead: number) => (keys ? poseAt(keys, t + lead, facing, base) : base);
  const arm = sample(0);
  const chest = sample(LEAD.chest);
  const hips = sample(LEAD.hips);

  // ---- speed ----

  let jumped = false;
  if (dt > 0 && m.last) {
    const vx = (pos[0] - m.last[0]) / dt;
    const vz = (pos[2] - m.last[2]) / dt;
    // A jump (skipping ahead, a new rally) is not running.
    if (Math.hypot(vx, vz) > 9) {
      jumped = true;
      m.vx = m.vz = 0;
    } else {
      const k = 1 - Math.exp(-dt * 12);
      m.vx += (vx - m.vx) * k;
      m.vz += (vz - m.vz) * k;
    }
  }
  m.last = pos;
  const speed = Math.hypot(m.vx, m.vz);
  m.phase += (speed * dt * Math.PI) / 0.62;

  // ---- split step: a small hop as the opponent hits ----

  if (ball && m.lastBall && dt > 0) {
    const dx = ball[0] - m.lastBall[0];
    const dz = ball[2] - m.lastBall[2];
    const v = Math.hypot(dx, dz) / dt;
    if (v < 40) {
      const along = ((ball[2] - m.lastBall[2]) / dt) * facing;
      const toward = v > 0.5 && along < -1;
      if (toward && !m.toward && keys) m.split = 0;
      m.toward = v < 0.5 ? false : along < -1 ? true : along > 1 ? false : m.toward;
    }
  }
  m.lastBall = ball;
  m.split += dt;
  const s = m.split / SPLIT;
  const splitting = s < 1;
  const splitHop = splitting ? 0.05 * Math.sin(Math.PI * clamp(s / 0.45, 0, 1)) : 0;
  const splitSink = splitting ? Math.sin(Math.PI * clamp((s - 0.3) / 0.7, 0, 1)) : 0;
  const widen = splitting ? 0.03 * Math.sin(Math.PI * s) : 0;

  const crouch = hips.crouch + 0.28 * splitSink;
  const hop = hips.hop + splitHop;

  // ---- feet ----

  const lead = hips.stagger * 0.7;
  const w = STANCE + widen + hips.crouch * 0.015;
  const home: [V3, V3] = [
    [-w, 0, lead],
    [w, 0, -lead],
  ];
  const homeW = home.map((h) => toWorld(facing, pos, h)) as [V3, V3];

  const far = m.feet?.some((f, i) => Math.hypot(f.at[0] - homeW[i][0], f.at[2] - homeW[i][2]) > 1.6);
  if (!m.feet || jumped || far) {
    m.feet = [plant(homeW[0]), plant(homeW[1])];
    m.settle = 0;
  }
  const feet = m.feet;

  for (const f of feet) {
    if (!f.stepping) continue;
    f.u = Math.min(1, f.u + dt / f.dur);
    const e = smooth(f.u);
    f.at = [f.from[0] + (f.to[0] - f.from[0]) * e, f.lift * Math.sin(Math.PI * f.u), f.from[2] + (f.to[2] - f.from[2]) * e];
    if (f.u >= 1) {
      f.at = [f.to[0], 0, f.to[2]];
      f.stepping = false;
    }
  }

  const err = feet.map((f, i) => Math.hypot(f.at[0] - homeW[i][0], f.at[2] - homeW[i][2]));
  if (hop > 0.012) {
    // In the air the feet can go where they belong without stepping.
    const k = 1 - Math.exp(-dt * 14);
    feet.forEach((f, i) => {
      if (f.stepping) return;
      f.at = [f.at[0] + (homeW[i][0] - f.at[0]) * k, 0, f.at[2] + (homeW[i][2] - f.at[2]) * k];
    });
  } else {
    // One foot steps at a time; the next may push off as the last comes down, sooner at a sprint.
    // A foot left far behind goes at once, a quick hop-shuffle rather than a wide split.
    const overlap = speed > 3 ? 0.4 : speed > 1 ? 0.5 : 0.7;
    const free = (i: number) => !feet[i].stepping && (!feet[1 - i].stepping || feet[1 - i].u > overlap || err[i] > 0.3);
    const still = speed < 0.25 && !feet[0].stepping && !feet[1].stepping;
    m.settle = still && Math.max(...err) > TIDY_AT ? m.settle + dt : 0;
    const vr = -facing * m.vx;
    // The foot further out of place goes first; on a tie, the one on the side the player is moving to.
    const score = err.map((e, i) => e + 0.03 * Math.sign((i === 0 ? -1 : 1) * vr));
    const i = score[0] >= score[1] ? 0 : 1;
    // Faster, the feet let the body get further past them before they step, and land further ahead.
    const reachOut = Math.min(STEP_AT + speed * 0.05, 0.3);
    const due = err[i] > reachOut || m.settle > 0.4;
    if (due && free(i)) {
      const f = feet[i];
      const dur = clamp(0.3 - speed * 0.035, 0.15, 0.3);
      // Land a little ahead of where the foot belongs, allowing for the body moving on mid-step.
      const ahead = dur + (speed > 0.1 ? (reachOut * 0.6) / speed : 0);
      const to = toLocal(facing, pos, [homeW[i][0] + m.vx * ahead, 0, homeW[i][2] + m.vz * ahead]);
      // Land no more than a short reach past where the foot will belong, so strides stay compact.
      const land: V3 = [home[i][0] - facing * m.vx * dur, 0, home[i][2] + facing * m.vz * dur];
      to[0] = clamp(to[0], land[0] - 0.06, land[0] + 0.06);
      to[2] = clamp(to[2], land[2] - 0.18, land[2] + 0.18);
      // Never cross the other foot.
      const other = feet[1 - i];
      const o = toLocal(facing, pos, other.stepping ? other.to : other.at);
      to[0] = i === 0 ? Math.min(to[0], o[0] - 0.14) : Math.max(to[0], o[0] + 0.14);
      Object.assign(f, { from: [...f.at] as V3, to: toWorld(facing, pos, [to[0], 0, to[2]]), u: 0, dur, lift: 0.05 + Math.min(speed, 4) * 0.012, stepping: true });
      m.settle = 0;
    }
  }

  // ---- hips: over the feet, shifted toward the foot that takes the weight ----

  const hipYaw = hips.twist * 0.4;
  const front = lead >= 0 ? 0 : 1;
  const shift = 0.35 * hips.weight;
  const px = (home[front][0] - home[1 - front][0]) * shift;
  const pz = (home[front][2] - home[1 - front][2]) * shift;
  const bob = 0.02 * Math.min(speed / 3, 1) * (0.5 - 0.5 * Math.cos(2 * m.phase));
  const stand = LEG * Math.cos(crouch * 0.5) + RIG.ankle + hop - bob;

  const local = feet.map((f) => toLocal(facing, pos, f.at));
  const ankleY = local.map((l) => l[1] + hop + RIG.ankle);
  const c = Math.cos(hipYaw);
  const sn = Math.sin(hipYaw);
  const across = local.map((l, i) => {
    const side = (i === 0 ? -1 : 1) * RIG.hipX;
    // Hip joint, turned with the pelvis.
    return Math.hypot(l[0] - (px + side * c), l[2] - (pz - side * sn));
  });
  const reachY = across.map((d, i) => ankleY[i] + Math.sqrt(Math.max(0, REACH * REACH - d * d)));
  const py = Math.max(Math.min(stand, reachY[0], reachY[1]), stand - 0.14);

  // ---- heels: up when a leg cannot reach, and on the back foot as the weight goes forward ----

  const pivot = smooth((hips.weight - 0.3) / 0.45);
  const footPose = (i: 0 | 1): FootPose => {
    const d = across[i];
    const short = py - ankleY[i] - Math.sqrt(Math.max(0, REACH * REACH - d * d));
    const back = i !== front;
    const raise = Math.max(clamp(short, 0, 0.11), back ? TOE * Math.sin(pivot * 0.5) : 0);
    const heel = Math.asin(clamp(raise / TOE, 0, 1));
    const out = i === 0 ? -TOE_OUT : TOE_OUT;
    // A back foot up on its toes turns with the hips.
    const yaw = out + (back ? hipYaw * pivot : 0);
    return { ankle: [local[i][0], ankleY[i] + raise, local[i][2]], heel, yaw };
  };

  // ---- gaze, and the paddle's kick at contact ----

  let look = ball;
  let axis = arm.axis;
  for (const k of keys ?? []) {
    if (!k.contact) continue;
    const since = t - k.t;
    // Eyes stay on the contact point a moment after the ball has gone.
    if (since > -0.03 && since < 0.15) look = k.contact;
    if (since > 0 && since < 0.14) {
      const kick = 0.12 * Math.sin((Math.PI * since) / 0.14);
      axis = unit([axis[0] - arm.face[0] * kick, axis[1] - arm.face[1] * kick, axis[2] - arm.face[2] * kick]);
    }
  }

  const swing = Math.min(speed / 3, 1) * 0.22 * Math.sin(m.phase);

  return {
    pos,
    facing,
    pelvis: [px, py, pz],
    hips: hipYaw,
    lean: chest.lean,
    side: chest.side,
    twist: chest.twist,
    breath: 0.012 * Math.sin(m.clock * Math.PI * 2 * (0.25 + 0.15 * m.ready)),
    feet: [footPose(0), footPose(1)],
    hand: arm.hand,
    axis,
    face: arm.face,
    elbow: arm.elbow,
    free: [arm.free[0], arm.free[1], arm.free[2] + swing],
    freeElbow: arm.freeElbow,
    look,
  };
}
