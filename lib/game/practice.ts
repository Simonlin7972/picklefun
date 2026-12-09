import { COURT } from "../court";
import { standFor, type Facing, type Stroke, type Wing } from "../athlete";
import type { PlayerKey } from "../rally";
import type { V3 } from "../trajectory";
import {
  ballOn,
  contactOn,
  gradeOf,
  landingsOf,
  solveShot,
  spoil,
  swipeToIntent,
  WINDOW,
  type Contact,
  type Grade,
  type Intent,
  type Outcome,
  type Shot,
  type ShotKind,
  type Swipe,
} from "./shot";

/**
 * The feel prototype: you on the near side, a practice partner on the far side who returns
 * every ball that lands in. Nothing about the rules yet, only swipe, flight and timing.
 *
 * Time is in seconds on whatever clock the caller uses; the caller passes `now` in.
 */

export type Side = "near" | "far";

export type Sound =
  | { type: "hit"; strength: number; pan: number; /** Pitch multiplier: the combo climbs in pitch. */ pitch?: number }
  | { type: "bounce" | "net"; strength: number; pan: number }
  | { type: "crowd"; mood: Mood };

/** The crowd's reaction: a gasp at a run of perfect hits, a cheer at a long rally, a groan at losing one. */
export type Mood = "ooh" | "cheer" | "aww";

/**
 * Something the screen should make felt, for the scene to pick up: a hit lands with a stop and
 * a shake, a smash plays in slow motion, a hot ball leaves a trail.
 */
export type Fx = { type: "hit"; grade: Grade; kind: ShotKind; combo: number; landsAt: number; outcome: Outcome };

export type Feedback = {
  id: number;
  /** How the hit was timed, or how the rally was lost without a hit. */
  grade: Grade | "miss" | "whiff";
  kind: ShotKind | null;
  /** Filled in when the ball comes down: whether it was good. */
  outcome: Outcome | null;
  /** Points this hit scored, and the multiplier it was scored at. */
  points: number;
  mult: number;
};

/** Perfect hits in a row for each step up in the multiplier. */
export const COMBO_STEP = 3;
/** The score multiplier for a run of perfect hits. */
export const multFor = (perfects: number) => Math.min(1 + Math.floor(perfects / COMBO_STEP), 3);
/** A long rally: the crowd cheers every this many returns. */
export const CHEER_EVERY = 5;
/** Balls you can lose before the game is over. */
export const LIVES = 3;

/** Before the ideal moment by more than this, a swipe is ignored rather than a swing and a miss. */
const IGNORE_BEFORE = 0.55;
/** Pause before the partner puts a new ball in play. */
const RESTART = 1.3;
/** How fast the players run, m/s. */
const RUN = 6;
const RECOVER = 3;

const FACING: Record<Side, Facing> = { near: -1, far: 1 };
/** Which way is each player's right, in x. */
const RIGHT: Record<Side, 1 | -1> = { near: 1, far: -1 };
const SIGN: Record<Side, 1 | -1> = { near: 1, far: -1 };

/** Small, seedable random numbers, so a test can replay a session. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r: () => number, lo: number, hi: number) => lo + (hi - lo) * r();

/** The stroke a player's body makes for a kind of shot hit at a given height. */
export function strokeFor(kind: ShotKind | null, contact: Contact | V3): Stroke {
  const pos = Array.isArray(contact) ? contact : contact.pos;
  if (kind === "smash" || (kind === null && pos[1] > 1.8)) return "smash";
  if (kind === "block") return "volley";
  if (kind === "dink" || kind === "drop" || (kind === null && pos[1] < 0.6)) return "dink";
  return "drive";
}

/** The partner's return, from `from` towards the near side, always good. */
export function feed(r: () => number, from: V3, after: ShotKind | null): Shot {
  const roll = r();
  let kind: ShotKind;
  if (after === "dink" || after === "drop" || after === "block") kind = roll < 0.75 ? "dink" : "drive";
  else if (roll < 0.5) kind = "drive";
  else if (roll < 0.75) kind = roll < 0.62 ? "drop" : "dink";
  else kind = "lob";

  const spec: Record<ShotKind, [number, number, number]> = {
    // depth from, depth to, clearance over the net
    dink: [1.0, 1.9, between(r, 0.25, 0.4)],
    drop: [2.6, 3.6, 0.5],
    drive: [4.6, 6.0, between(r, 0.55, 0.8)],
    lob: [4.5, 5.5, 3.6],
    smash: [4.6, 5.6, 0],
    block: [3, 3.6, 0.45],
  };
  const [d0, d1, clearance] = spec[kind];
  const depth = between(r, d0, d1);
  const tx = between(r, -1.8, 1.8);
  const dist = Math.abs(from[2] - depth);
  // The far player's right is -x, so aiming at +x is aiming to their left.
  const intent: Intent = { kind, depth, aim: Math.atan2(-(tx - from[0]), dist), clearance };
  let shot = solveShot(from, intent, 1);
  for (let i = 0; i < 4 && shot.outcome !== "in"; i++) {
    intent.clearance += 0.3;
    intent.depth = Math.min(intent.depth, COURT.halfL - 0.4);
    shot = solveShot(from, intent, 1);
  }
  return shot;
}

export class Practice {
  /** The shot in the air, and when it was struck. */
  shot: Shot | null = null;
  shotAt = 0;
  hitter: Side = "far";
  /** When and where the receiving player will meet the ball, if it is coming down in. */
  contact: (Contact & { at: number }) | null = null;
  /** The near player has already swung at the ball in play. */
  swung = false;

  pos: Record<Side, V3> = { near: [0, 0, 5.2], far: [0, 0, -5.4] };
  keys: Record<Side, PlayerKey[]> = { near: [], far: [] };

  /** Returns in a row that landed in. */
  streak = 0;
  /** Points this game: a return is 1, a perfect one 2, times the combo multiplier. */
  score = 0;
  best = 0;
  /** Perfect returns in a row. */
  perfects = 0;
  /** Balls left to lose. Each miss, swing and miss, net or out costs one; at none the game is over. */
  lives = LIVES;
  over = false;
  /** For the results: perfect hits this game, the longest run of them, and the longest rally. */
  stats = { perfect: 0, combo: 0, rally: 0 };
  feedback: Feedback | null = null;
  /** Where the player's last shot comes down, while it is in the air. */
  aimMark: { pos: V3; outcome: Outcome } | null = null;

  sounds: Sound[] = [];
  fx: Fx[] = [];

  private r: () => number;
  private restartAt: number | null = null;
  private landings: number[] = [];
  private verdictAt: number | null = null;
  private lastKind: ShotKind | null = null;
  private home: Record<Side, V3> = { near: [0, 0, 5.2], far: [0, 0, -5.4] };
  private lastT = 0;
  private nextId = 1;
  private listeners = new Set<() => void>();

  constructor(seed = 1) {
    this.r = rng(seed);
  }

  /** The partner puts the first ball in play shortly after `now`. A seed changes which balls come. */
  begin(now: number, seed?: number) {
    if (seed !== undefined) this.r = rng(seed);
    this.shot = null;
    this.contact = null;
    this.aimMark = null;
    this.feedback = null;
    this.landings = [];
    this.verdictAt = null;
    this.streak = 0;
    this.score = 0;
    this.perfects = 0;
    this.lives = LIVES;
    this.over = false;
    this.stats = { perfect: 0, combo: 0, rally: 0 };
    this.restartAt = now + 0.6;
    this.changed();
  }

  /** The player ends the game early: no more balls, and the one in play is let go. */
  end() {
    if (this.over) return;
    this.over = true;
    this.restartAt = null;
    this.contact = null;
    this.changed();
  }

  /** Called when the score or the feedback changes. */
  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private changed() {
    this.listeners.forEach((fn) => fn());
  }

  /** The ball's position now. */
  ball(now: number): V3 {
    if (!this.shot) return [this.pos.far[0] - 0.3, 0.95, this.pos.far[2] + 0.5];
    return ballOn(this.shot, now - this.shotAt);
  }

  /** Put a shot in the air. */
  private launch(hitter: Side, shot: Shot, at: number) {
    this.shot = shot;
    this.shotAt = at;
    this.hitter = hitter;
    this.swung = false;
    this.landings = landingsOf(shot).map((t) => at + t);
    const receiver: Side = hitter === "near" ? "far" : "near";
    if (shot.outcome === "in") {
      const c = contactOn(shot);
      this.contact = { ...c, at: at + c.t };
      const wing: Wing = (c.pos[0] - this.pos[receiver][0]) * RIGHT[receiver] >= -0.15 ? "fore" : "back";
      const stroke = strokeFor(null, c);
      const stand = standFor(FACING[receiver], c.pos, stroke, wing);
      this.keys[receiver] = [{ t: at + c.t, stand, contact: c.pos, stroke, wing }];
    } else {
      this.contact = null;
      this.restartAt = at + shot.landT + RESTART;
    }
  }

  /** The partner puts a new ball in play. */
  private start(now: number) {
    this.restartAt = null;
    this.aimMark = null;
    this.lastKind = "drop";
    const from: V3 = [this.pos.far[0] - 0.3, 0.75, this.pos.far[2] + 0.4];
    this.keys.far = [{ t: now, stand: this.pos.far, contact: from, stroke: "dink", wing: "fore" }];
    this.sounds.push({ type: "hit", strength: 0.45, pan: 0 });
    this.launch("far", feed(this.r, from, "drop"), now);
  }

  private say(f: Omit<Feedback, "id">) {
    this.feedback = { ...f, id: this.nextId++ };
    this.changed();
  }

  /** The rally is lost: the combo goes, and a ball with it. The score stays for the game. */
  private lose() {
    if (this.over) return;
    if (this.streak >= 3) this.sounds.push({ type: "crowd", mood: "aww" });
    this.streak = 0;
    this.perfects = 0;
    this.lives -= 1;
    if (this.lives <= 0) {
      this.over = true;
      this.restartAt = null;
    }
    this.changed();
  }

  update(now: number) {
    const dt = Math.min(Math.max(now - this.lastT, 0), 0.1);
    this.lastT = now;

    while (this.landings.length && now >= this.landings[0]) {
      const t = this.landings.shift()!;
      const p = this.shot ? ballOn(this.shot, t - this.shotAt) : ([0, 0, 0] as V3);
      const first = this.shot && t - this.shotAt <= this.shot.landT + 1e-6;
      this.sounds.push({ type: first && this.shot?.outcome === "net" ? "net" : "bounce", strength: first ? 1 : 0.5, pan: p[0] / COURT.halfW });
    }

    if (this.verdictAt !== null && now >= this.verdictAt) {
      this.verdictAt = null;
      if (this.feedback && this.shot) {
        this.feedback = { ...this.feedback, outcome: this.shot.outcome };
        if (this.shot.outcome !== "in") this.lose();
        this.changed();
      }
    }

    const c = this.contact;
    if (c && this.hitter === "near" && now >= c.at) {
      // The partner never misses.
      const shot = feed(this.r, c.pos, this.lastKind);
      this.sounds.push({ type: "hit", strength: shot.kind === "dink" ? 0.4 : 0.85, pan: c.pos[0] / COURT.halfW });
      this.aimMark = null;
      this.launch("far", shot, c.at);
    } else if (c && this.hitter === "far" && !this.swung && now > c.at + WINDOW) {
      this.swung = true;
      this.contact = null;
      this.restartAt = now + RESTART;
      this.say({ grade: "miss", kind: null, outcome: null, points: 0, mult: 1 });
      this.lose();
    }

    if (this.restartAt !== null && now >= this.restartAt) this.start(now);

    this.move("near", now, dt);
    this.move("far", now, dt);
  }

  /** Each player runs to where they will meet the ball, or drifts back to a ready spot. */
  private move(side: Side, now: number, dt: number) {
    const p = this.pos[side];
    const key = this.keys[side][0];
    const coming = this.contact && this.hitter !== side && key && key.t >= now;
    let target: V3;
    let speed: number;
    if (coming) {
      target = key.stand;
      const left = Math.max(key.t - now - 0.12, 0.05);
      speed = Math.min(RUN, Math.hypot(target[0] - p[0], target[2] - p[2]) / left);
    } else {
      target = this.home[side];
      speed = key && now < key.t + 0.35 ? 0 : RECOVER;
    }
    const dx = target[0] - p[0];
    const dz = target[2] - p[2];
    const d = Math.hypot(dx, dz);
    const step = Math.min(d, speed * dt);
    if (d > 1e-4) this.pos[side] = [p[0] + (dx / d) * step, 0, p[2] + (dz / d) * step];
    // After a hit, the ready spot is back at the baseline, or up at the kitchen line if the
    // rally has come forward.
    if (!coming && key && now >= key.t && key.contact) {
      const forward = Math.abs(key.contact[2]) < 3.5;
      this.home[side] = [key.contact[0] * 0.4, 0, SIGN[side] * (forward ? 2.5 : 5.3)];
    }
  }

  /** A finished swipe at time `now`. */
  swipe(s: Swipe, now: number): "ignored" | "whiff" | "hit" {
    const c = this.contact;
    if (this.over || !c || this.hitter !== "far" || this.swung || !this.shot) return "ignored";
    const dt = now - c.at;
    if (dt < -IGNORE_BEFORE) return "ignored";
    const grade = gradeOf(dt);
    const intent = swipeToIntent(s);
    const stroke = strokeFor(intent.kind, c);
    this.swung = true;

    if (!grade) {
      // Swung well before the ball got there.
      const key = this.keys.near[0];
      if (key) this.keys.near = [{ ...key, t: now, stroke }];
      this.contact = null;
      this.restartAt = this.shotAt + this.shot.segs.reduce((a, x) => a + x.duration, 0) + 0.6;
      this.say({ grade: "whiff", kind: intent.kind, outcome: null, points: 0, mult: 1 });
      this.lose();
      return "whiff";
    }

    const ball = this.ball(now);
    const shot = solveShot(ball, spoil(intent, dt), -1);
    const key = this.keys.near[0];
    this.keys.near = [{ t: now, stand: key?.stand ?? this.pos.near, contact: ball, stroke, wing: key?.wing ?? "fore" }];
    const perfect = grade === "perfect";
    const good = shot.outcome === "in";
    this.perfects = perfect && good ? this.perfects + 1 : 0;
    const mult = multFor(this.perfects);
    const points = good ? (perfect ? 2 : 1) * mult : 0;

    const strength = intent.kind === "smash" ? 1 : intent.kind === "drive" ? 0.9 : intent.kind === "lob" ? 0.7 : 0.4;
    // Each perfect hit in a run rings a little higher, up to a fifth above.
    const pitch = 1 + Math.min(this.perfects, 8) * 0.025;
    this.sounds.push({ type: "hit", strength: perfect ? Math.min(strength + 0.15, 1) : strength, pan: ball[0] / COURT.halfW, pitch });
    this.lastKind = intent.kind;
    this.launch("near", shot, now);
    this.aimMark = { pos: shot.land, outcome: shot.outcome };
    this.verdictAt = now + shot.landT;
    this.fx.push({ type: "hit", grade, kind: intent.kind, combo: this.perfects, landsAt: now + shot.landT, outcome: shot.outcome });
    if (perfect && good) this.stats.perfect += 1;
    this.stats.combo = Math.max(this.stats.combo, this.perfects);
    if (good) {
      this.streak += 1;
      this.stats.rally = Math.max(this.stats.rally, this.streak);
      this.score += points;
      this.best = Math.max(this.best, this.score);
      if (this.streak % CHEER_EVERY === 0) this.sounds.push({ type: "crowd", mood: "cheer" });
      else if (this.perfects > 0 && this.perfects % COMBO_STEP === 0) this.sounds.push({ type: "crowd", mood: "ooh" });
    }
    this.say({ grade, kind: intent.kind, outcome: null, points, mult });
    return "hit";
  }
}
