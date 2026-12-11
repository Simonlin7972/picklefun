import { COURT } from "../court";
import { standFor, type Facing, type Stroke, type Wing } from "../athlete";
import type { PlayerKey } from "../rally";
import type { V3 } from "../trajectory";
import {
  ballOn,
  CENTRE_PULL,
  SMASH_HEIGHT,
  contactOn,
  gradeOf,
  landingsOf,
  solveShot,
  spoil,
  swipeToIntent,
  TAP,
  WINDOW,
  type Contact,
  type Grade,
  type Intent,
  type Outcome,
  type Shot,
  type ShotKind,
  type Swipe,
} from "./shot";
import { POWER, POWER_MAX, SPECIAL_MULT, specialFor, specialShot, type Special } from "./special";

/**
 * The feel prototype: you on the near side, a practice partner on the far side who returns
 * every ball that lands in. Nothing about the rules yet, only swipe, flight and timing.
 *
 * Time is in seconds on whatever clock the caller uses; the caller passes `now` in.
 */

export type Side = "near" | "far";

/** Singles, or doubles: you play both players on your side against two opponents. */
export type Mode = "singles" | "doubles";
/** Where each player stands: you and the opponent, and in doubles each one's partner. */
export type Seat = "near" | "far" | "nearMate" | "farMate";
export const sideOf = (s: Seat): Side => (s === "near" || s === "nearMate" ? "near" : "far");
const MATE: Record<Seat, Seat> = { near: "nearMate", nearMate: "near", far: "farMate", farMate: "far" };
/** In doubles each player keeps to half the court: on your side you play both, the right one and the left. */
const LANE: Record<Seat, number> = { near: 1.4, nearMate: -1.4, far: -1.4, farMate: 1.4 };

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
export type Fx = {
  type: "hit";
  grade: Grade;
  kind: ShotKind;
  combo: number;
  landsAt: number;
  outcome: Outcome;
  /** A power shot: where it comes down, for the impact. */
  special?: Special;
  land?: V3;
};

export type Feedback = {
  id: number;
  /**
   * How the hit was timed, how the rally was lost without a hit, a point won off the
   * opponent's error, or a power shot the opponent got back.
   */
  grade: Grade | "miss" | "whiff" | "winner" | "saved";
  kind: ShotKind | null;
  /** Filled in when the ball comes down: whether it was good. */
  outcome: Outcome | null;
  /** Points this hit scored, and the multiplier it was scored at. */
  points: number;
  mult: number;
  /** The power shot this was, or that won the point. */
  special?: Special;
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
export const RESTART = 1.3;
/** How fast the players run, m/s. */
const RUN = 6;
const RECOVER = 3;

export const FACING: Record<Side, Facing> = { near: -1, far: 1 };
/** Which way is each player's right, in x. */
export const RIGHT: Record<Side, 1 | -1> = { near: 1, far: -1 };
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

export const between = (r: () => number, lo: number, hi: number) => lo + (hi - lo) * r();

/** The stroke a player's body makes for a kind of shot hit at a given height. */
export function strokeFor(kind: ShotKind | null, contact: Contact | V3): Stroke {
  const pos = Array.isArray(contact) ? contact : contact.pos;
  if (kind === "smash" || (kind === null && pos[1] > 1.8)) return "smash";
  if (kind === "block") return "volley";
  if (kind === "dink" || kind === "drop" || (kind === null && pos[1] < 0.6)) return "dink";
  return "drive";
}

/** How hard the opponent is: how often they miss, how they punish a loose ball, how they aim. */
export type Tune = {
  /** Chance of an error: the first part always, plus the second times how hard the ball was to return. */
  err: [number, number];
  /** Chance they put away a ball that sits up for them. */
  attack: number;
  /** Share of their returns that are drives rather than soft shots. */
  drive: number;
  /** Chance they aim at your backhand rather than anywhere. */
  away: number;
  /** Extra height over the net on their soft shots: slower, easier balls. */
  float: number;
  /** Chance they get a power shot back, as a weak high ball. */
  save: number;
};

export type Level = "easy" | "normal" | "hard";

export const LEVELS: Record<Level, Tune> = {
  easy: { err: [0.05, 0.45], attack: 0.1, drive: 0.25, away: 0, float: 0.15, save: 0 },
  normal: { err: [0.03, 0.34], attack: 0.45, drive: 0.45, away: 0.35, float: 0, save: 0.1 },
  hard: { err: [0.015, 0.24], attack: 0.85, drive: 0.6, away: 0.75, float: -0.05, save: 0.25 },
};

/** The opponent while the start screen plays a rally by itself: an easy, long rally with the odd error. */
export const DEMO: Tune = { err: [0.03, 0.18], attack: 0.3, drive: 0.4, away: 0.25, float: 0.1, save: 0.35 };
/** On the start screen, how often your side's return is a power shot, to show them off. */
export const DEMO_SPECIAL = 0.1;
/** On the start screen, how loud the hits and bounces are against a real game. */
const DEMO_VOLUME = 0.35;
/** A swipe that makes each power shot, for the start screen's rally to play them. */
const DEMO_SWIPES: Record<Special, Swipe> = {
  thunder: { dx: 0, dy: 200, ms: 90, h: 800 },
  rocket: { dx: 30, dy: -280, ms: 130, h: 800 },
  ghost: { dx: 10, dy: -48, ms: 150, h: 800 },
  post: { dx: 240, dy: -40, ms: 140, h: 800 },
};

/** Your side on the start screen: steady, puts away a ball that sits up, never misses. */
const PARTNER: Tune = { err: [0, 0], attack: 0.5, drive: 0.4, away: 0, float: 0.05, save: 0 };

/** Points for a rally won off the opponent's error, before the combo multiplier. */
export const WINNER = 3;

/** The aim, for a hitter at `from` hitting `toward` a side, that sends the ball to `tx` across. */
export const aimFor = (from: V3, tx: number, depth: number, toward: -1 | 1 = 1) =>
  Math.atan2(-toward * (tx - from[0] * CENTRE_PULL), Math.abs(from[2] - toward * depth));

export const clampX = (x: number) => Math.max(-COURT.halfW + 0.35, Math.min(COURT.halfW - 0.35, x));

/** Solves a shot, lifting it over the net and in from short of the baseline until it goes in. */
export function solveIn(from: V3, intent: Intent, toward: -1 | 1 = 1): Shot | null {
  let shot = solveShot(from, intent, toward);
  for (let i = 0; i < 4 && shot.outcome !== "in"; i++) {
    intent = { ...intent, clearance: intent.clearance + 0.3, depth: Math.min(intent.depth, COURT.halfL - 0.4) };
    shot = solveShot(from, intent, toward);
  }
  return shot.outcome === "in" ? shot : null;
}

/**
 * A rally ball from `from`, always good: the opponent's towards you, or your partner's back
 * towards them (`toward` -1). `you` is where you stand, for an opponent who aims at your backhand.
 */
export function feed(r: () => number, from: V3, after: ShotKind | null, tune: Tune = LEVELS.normal, you?: V3, toward: -1 | 1 = 1): Shot {
  const roll = r();
  let kind: ShotKind;
  if (after === "dink" || after === "drop" || after === "block") kind = roll < 0.8 - tune.drive * 0.4 ? "dink" : "drive";
  else if (roll < tune.drive) kind = "drive";
  else if (roll < tune.drive + (1 - tune.drive) * 0.55) kind = r() < 0.5 ? "drop" : "dink";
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
  const [d0, d1, clear] = spec[kind];
  const depth = between(r, d0, d1);
  // At your backhand (your left, -x), or anywhere.
  const tx = you && r() < tune.away ? clampX(you[0] - between(r, 1.1, 2.1)) : between(r, -1.8, 1.8);
  const clearance = kind === "lob" ? clear : Math.max(clear + tune.float, 0.18);
  const intent: Intent = { kind, depth, aim: aimFor(from, tx, depth, toward), clearance };
  return solveIn(from, intent, toward) ?? solveShot(from, { ...intent, clearance: 1.2, depth: 3.5 }, toward);
}

/**
 * A ball that sits up for the opponent, put away at your feet: smashed out of the air if it is
 * high, otherwise driven flat and hard. Null if it cannot be made to go in.
 */
export function punish(r: () => number, from: V3, you: V3, toward: -1 | 1 = 1): Shot | null {
  const depth = Math.max(2.2, Math.min(Math.abs(you[2]), COURT.halfL - 0.3));
  const tx = clampX(you[0] + between(r, -0.35, 0.35));
  const kind: ShotKind = from[1] > SMASH_HEIGHT ? "smash" : "drive";
  return solveIn(from, { kind, depth, aim: aimFor(from, tx, depth, toward), clearance: 0.12 }, toward);
}

/**
 * A power shot dug out at full stretch: a high, short ball that sits up to be put away. Null
 * if it cannot be made to go in.
 */
export function rescue(r: () => number, from: V3): Shot | null {
  const depth = between(r, 2.6, 3.6);
  const tx = between(r, -1.2, 1.2);
  return solveIn(from, { kind: "lob", depth, aim: aimFor(from, tx, depth), clearance: 2.6 });
}

/** The opponent's error: into the net, long, or wide. */
export function fumble(r: () => number, from: V3): Shot {
  const roll = r();
  const wide = (r() < 0.5 ? -1 : 1) * (COURT.halfW + between(r, 0.4, 1.0));
  const intent: Intent =
    roll < 0.5
      ? { kind: "drive", depth: between(r, 3, 5), aim: aimFor(from, between(r, -1.5, 1.5), 4), clearance: -between(r, 0.08, 0.3) }
      : roll < 0.8
        ? { kind: "drive", depth: COURT.halfL + between(r, 0.5, 1.3), aim: aimFor(from, between(r, -1.5, 1.5), COURT.halfL), clearance: 0.7 }
        : { kind: "drive", depth: between(r, 3.5, 5.5), aim: aimFor(from, wide, 4.5), clearance: 0.6 };
  let shot = solveShot(from, intent, 1);
  // A miss that happens to go in is pushed long until it does not.
  for (let i = 0; i < 4 && shot.outcome === "in"; i++) shot = solveShot(from, { ...intent, depth: shot.land[2] + 1.5, clearance: 0.7 }, 1);
  return shot;
}

/**
 * How hard a ball is to return, 0 to 1: how far the opponent had to run, how hard and how
 * cleanly it was hit, how low it stays, how deep it lands.
 */
export function pressure(at: V3, kind: ShotKind | null, grade: Grade | null, run: number): number {
  const reach = Math.min(run / 3, 1);
  const hard = kind === "smash" ? 1 : kind === "drive" ? 0.6 : kind === "lob" ? 0.3 : 0.15;
  const clean = grade === "perfect" ? 1 : grade === "good" ? 0.4 : 0;
  const low = at[1] < 0.5 ? 1 : at[1] < 0.8 ? 0.5 : 0;
  const deep = Math.abs(at[2]) > COURT.halfL - 0.8 ? 1 : 0;
  return Math.min(1, 0.3 * reach + 0.25 * hard + 0.2 * clean + 0.15 * low + 0.1 * deep);
}

export class Practice {
  /** The shot in the air, and when it was struck. */
  shot: Shot | null = null;
  shotAt = 0;
  hitter: Side = "far";
  /** When and where the receiving player will meet the ball, if it is coming down in. */
  contact: (Contact & { at: number }) | null = null;
  /** Who will meet it. */
  receiver: Seat = "near";
  mode: Mode = "singles";
  /** The near player has already swung at the ball in play. */
  swung = false;
  /** When (game time) you last won a point, for the view to celebrate it; -1 before any. */
  wonAt = -1;

  pos: Record<Seat, V3> = { near: [0, 0, 5.2], far: [0, 0, -5.4], nearMate: [-1.4, 0, 5.2], farMate: [1.4, 0, -5.4] };
  keys: Record<Seat, PlayerKey[]> = { near: [], far: [], nearMate: [], farMate: [] };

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
  /** For the results: perfect hits this game, the longest run of them, the longest rally, and power shots. */
  stats = { perfect: 0, combo: 0, rally: 0, winners: 0, specials: 0 };
  /** The power meter, 0 to POWER_MAX; full, your next hit is a power shot. */
  power = 0;
  /** The start screen's rally: both sides play themselves, and nothing is scored. */
  demo = false;
  /** The power shot in the air, and whether the opponent will get it back. */
  special: Special | null = null;
  private beaten = false;
  /** How hard the opponent is. */
  tune: Tune;
  feedback: Feedback | null = null;
  /** Where the player's last shot comes down, while it is in the air. */
  aimMark: { pos: V3; outcome: Outcome } | null = null;
  /** Where the swipe your finger is still drawing would send the ball, if let go now and on time. */
  preview: { pos: V3; outcome: Outcome } | null = null;

  sounds: Sound[] = [];
  fx: Fx[] = [];

  protected r: () => number;
  protected restartAt: number | null = null;
  private landings: number[] = [];
  protected verdictAt: number | null = null;
  protected lastKind: ShotKind | null = null;
  private lastGrade: Grade | null = null;
  /** How far the opponent has to run for the ball in play. */
  private run = 0;
  /** When the opponent's error is dead, and the point is yours. */
  private winAt: number | null = null;
  protected home: Record<Seat, V3> = { ...this.pos };
  /** The last hit each player's ready spot was moved for. */
  protected homed: Partial<Record<Seat, number>> = {};
  /** Later chances at the ball coming to you, after the one in `contact`: the bounce, after a chance to volley it. */
  protected later: (Contact & { at: number })[] = [];
  /**
   * The arcade game: hits score, the meter fills, power shots go off and the crowd joins in.
   * The drills keep their own count instead.
   */
  protected arcade = true;
  private lastT = 0;
  private nextId = 1;
  private listeners = new Set<() => void>();

  constructor(seed = 1, tune: Tune = LEVELS.normal) {
    this.r = rng(seed);
    this.tune = tune;
  }

  /** The players on court. */
  get seats(): Seat[] {
    return this.mode === "doubles" ? ["near", "nearMate", "far", "farMate"] : ["near", "far"];
  }

  /** The meter is full: the next ball you hit is a power shot. */
  get charged(): boolean {
    return this.power >= POWER_MAX - 1e-9;
  }

  private charge(amount: number) {
    if (!this.arcade) return;
    this.power = Math.max(0, Math.min(POWER_MAX, this.power + amount));
  }

  /** The ball in play is coming to your side: in doubles you play whichever of your two players meets it. */
  get toYou(): boolean {
    return !this.demo && !!this.contact && this.hitter === "far" && sideOf(this.receiver) === "near";
  }

  /** Singles or doubles. Everyone goes back to their starting spot. */
  setMode(mode: Mode) {
    this.mode = mode;
    for (const seat of ["near", "nearMate", "far", "farMate"] as Seat[]) {
      const x = mode === "doubles" ? LANE[seat] : 0;
      this.pos[seat] = [x, 0, sideOf(seat) === "near" ? 5.2 : -5.4];
      this.home[seat] = this.pos[seat];
      this.keys[seat] = [];
    }
    this.homed = {};
  }

  /**
   * The start screen's rally: from `now` both sides play by themselves, with the odd power shot,
   * quietly and with nothing scored, until `begin` starts a real game.
   */
  attract(now: number, seed?: number) {
    this.begin(now, seed, DEMO);
    this.demo = true;
  }

  /** The opponent puts the first ball in play shortly after `now`. A seed changes which balls come. */
  begin(now: number, seed?: number, tune?: Tune) {
    this.demo = false;
    if (seed !== undefined) this.r = rng(seed);
    if (tune) this.tune = tune;
    this.winAt = null;
    this.wonAt = -1;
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
    this.stats = { perfect: 0, combo: 0, rally: 0, winners: 0, specials: 0 };
    this.power = 0;
    this.special = null;
    this.beaten = false;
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

  protected changed() {
    this.listeners.forEach((fn) => fn());
  }

  /** The ball's position now. */
  ball(now: number): V3 {
    if (!this.shot) return [this.pos.far[0] - 0.3, 0.95, this.pos.far[2] + 0.5];
    return ballOn(this.shot, now - this.shotAt);
  }

  /** Put a shot in the air. */
  protected launch(hitter: Side, shot: Shot, at: number) {
    this.shot = shot;
    this.shotAt = at;
    this.hitter = hitter;
    this.swung = false;
    this.landings = landingsOf(shot).map((t) => at + t);
    // A power shot is yours until it is struck back; anyone else's ball ends it.
    if (hitter === "far" || !this.special) {
      this.special = null;
      this.beaten = false;
    }
    const side: Side = hitter === "near" ? "far" : "near";
    this.later = [];
    if (shot.outcome === "in") {
      const bounced = contactOn(shot);
      const receiver = this.pick(side, bounced.pos);
      this.receiver = receiver;
      const [c, ...later] = side === "near" ? this.chances(shot, bounced, this.pos[receiver]) : [bounced];
      this.later = later.map((x) => ({ ...x, at: at + x.t }));
      this.meet(c, at + c.t);
      const stand = this.keys[receiver][0].stand;
      this.run = Math.hypot(stand[0] - this.pos[receiver][0], stand[2] - this.pos[receiver][2]);
      if (hitter === "near" && this.special) {
        const c = this.contact!;
        const { stroke, wing } = this.keys[receiver][0];
        // Against a power shot the opponent mostly lunges and comes up short.
        this.beaten = this.r() >= this.tune.save;
        if (this.beaten) {
          const p = this.pos[receiver];
          const short: V3 = [p[0] + (stand[0] - p[0]) * 0.55, 0, p[2] + (stand[2] - p[2]) * 0.55];
          this.keys[receiver] = [{ t: c.at, stand: short, contact: c.pos, stroke, wing }];
        }
      }
    } else {
      this.contact = null;
      this.restartAt = at + shot.landT + RESTART;
      // The opponent's error: the point is yours once the ball is dead.
      if (hitter === "far") this.winAt = at + shot.landT;
    }
  }

  /**
   * The moments a ball coming to you can be hit, in order: in the arcade game the one after
   * the bounce (or a high lob out of the air). The drills add a chance to volley it first.
   * Times are from when the shot was struck.
   */
  // The shot and where you stand are for the drills, which look at them.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected chances(shot: Shot, bounced: Contact, you: V3): Contact[] {
    return [bounced];
  }

  /** Makes `c`, at game time `t`, the moment the receiver meets the ball, and sends them to it. */
  private meet(c: Contact, t: number) {
    const receiver = this.receiver;
    const side = sideOf(receiver);
    this.contact = { ...c, at: t };
    const wing: Wing = (c.pos[0] - this.pos[receiver][0]) * RIGHT[side] >= -0.15 ? "fore" : "back";
    const stroke = strokeFor(null, c);
    const stand = standFor(FACING[side], c.pos, stroke, wing);
    this.keys[receiver] = [{ t, stand, contact: c.pos, stroke, wing }];
  }

  /** Who on `side` takes a ball met at `at`: in doubles the one nearer it. */
  private pick(side: Side, at: V3): Seat {
    if (this.mode === "singles") return side;
    const mate = MATE[side];
    return Math.abs(at[0] - this.pos[side][0]) <= Math.abs(at[0] - this.pos[mate][0]) ? side : mate;
  }

  /** Who on your side the opponents play at: in doubles either of your two. */
  private target(): V3 {
    return this.mode === "doubles" && this.r() < 0.5 ? this.pos.nearMate : this.pos.near;
  }

  /**
   * Follows the swipe so far, `s` measured from where the finger came down: where it would land.
   * Nothing until the finger has moved, or when no ball is coming to you.
   */
  aim(s: Swipe | null) {
    const c = this.contact;
    if (!s || this.over || !c || !this.toYou || this.swung || Math.hypot(s.dx, s.dy) / s.h < TAP) {
      this.preview = null;
      return;
    }
    const intent = this.intentOf(s, null);
    const shot = this.charged ? specialShot(specialFor(s, intent), c.pos, s, this.pos.far) : solveShot(c.pos, intent, -1);
    this.preview = { pos: shot.land, outcome: shot.outcome };
  }

  /**
   * What a swipe means: the shot meant, spoilt by timing `dt` seconds off the ideal (null for the
   * preview while the finger is still down). The levels soften or steady some of their shots.
   */
  protected intentOf(s: Swipe, dt: number | null): Intent {
    const intent = swipeToIntent(s);
    return dt === null ? intent : spoil(intent, dt);
  }

  /** The opponent puts a new ball in play. */
  protected start(now: number) {
    this.restartAt = null;
    this.aimMark = null;
    this.lastKind = "drop";
    const from: V3 = [this.pos.far[0] - 0.3, 0.75, this.pos.far[2] + 0.4];
    this.keys.far = [{ t: now, stand: this.pos.far, contact: from, stroke: "dink", wing: "fore" }];
    this.sounds.push({ type: "hit", strength: 0.45, pan: 0 });
    this.launch("far", feed(this.r, from, "drop", this.tune, this.target()), now);
  }

  protected say(f: Omit<Feedback, "id">) {
    this.feedback = { ...f, id: this.nextId++ };
    this.changed();
  }

  /** The rally is lost: the combo goes, and a ball with it. The score stays for the game. */
  protected lose() {
    if (this.over || this.demo) return;
    if (this.streak >= 3) this.sounds.push({ type: "crowd", mood: "aww" });
    this.streak = 0;
    this.perfects = 0;
    this.charge(-POWER.lose);
    this.lives -= 1;
    if (this.lives <= 0) {
      this.over = true;
      this.restartAt = null;
    }
    this.changed();
  }

  /** Your ball comes down: the rally is lost if it is not in. */
  protected judge(shot: Shot) {
    if (!this.feedback) return;
    this.feedback = { ...this.feedback, outcome: shot.outcome };
    if (shot.outcome !== "in") this.lose();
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
      if (this.feedback && this.shot) this.judge(this.shot);
    }

    const c = this.contact;
    if (c && now >= c.at && sideOf(this.receiver) === "far" && this.beaten) {
      // A power shot: the opponent cannot reach it, and the point is yours as it goes by.
      this.contact = null;
      this.beaten = false;
      this.winAt = now + 0.35;
      this.restartAt = now + 0.35 + RESTART;
    } else if (c && now >= c.at && (sideOf(this.receiver) === "far" || this.demo)) {
      // The opponents return it, or on the start screen your side does.
      const side = sideOf(this.receiver);
      const shot = side === "far" ? this.reply(c) : this.show(c, now);
      if (!shot) {
        // The drills end the point here: the opponent lets your ball go by.
        this.contact = null;
        this.restartAt = now + RESTART;
        return this.settle(now, dt);
      }
      this.sounds.push({ type: "hit", strength: shot.kind === "dink" ? 0.4 : 0.85, pan: c.pos[0] / COURT.halfW });
      this.aimMark = null;
      if (side === "near") {
        this.lastKind = shot.kind;
        this.lastGrade = "good";
      }
      this.launch(side, shot, c.at);
    } else if (c && this.toYou && !this.swung && now > c.at + WINDOW && this.later.length) {
      // Let the chance to volley it go by: the next is after the bounce.
      const [next, ...rest] = this.later;
      this.later = rest;
      this.meet(next, next.at);
    } else if (c && this.toYou && !this.swung && now > c.at + WINDOW) {
      this.swung = true;
      this.contact = null;
      this.restartAt = now + RESTART;
      this.say({ grade: "miss", kind: null, outcome: null, points: 0, mult: 1 });
      this.lose();
    }

    if (this.winAt !== null && now >= this.winAt) {
      this.winAt = null;
      this.win();
    }

    if (this.restartAt !== null && now >= this.restartAt) this.start(now);
    this.settle(now, dt);
  }

  /** The end of each update: everyone moves, and the start screen's rally keeps quiet. */
  private settle(now: number, dt: number) {
    for (const seat of this.seats) this.move(seat, now, dt);
    if (this.preview && (!this.toYou || this.swung)) this.preview = null;
    // The start screen's rally plays quietly under the music, and the crowd keeps still.
    if (this.demo)
      this.sounds = this.sounds.flatMap((x) => (x.type === "crowd" ? [] : [{ ...x, strength: x.strength * DEMO_VOLUME }]));
  }

  /** Your side's return on the start screen: a steady rally ball, now and then a power shot. */
  private show(c: Contact, now: number): Shot {
    if (this.r() < DEMO_SPECIAL) {
      const kinds: Special[] = c.pos[1] >= SMASH_HEIGHT ? ["thunder"] : ["rocket", "ghost", "post"];
      const special = kinds[Math.floor(this.r() * kinds.length)];
      const s = special === "post" && this.r() < 0.5 ? { ...DEMO_SWIPES.post, dx: -DEMO_SWIPES.post.dx } : DEMO_SWIPES[special];
      const shot = specialShot(special, c.pos, s, this.pos.far);
      this.special = special;
      this.fx.push({ type: "hit", grade: "perfect", kind: shot.kind, combo: 0, landsAt: now + shot.landT, outcome: shot.outcome, special, land: shot.land });
      return shot;
    }
    return this.assist(c);
  }

  /** Your side's return on the start screen: a ball that sits up is put away at an opponent's feet, otherwise a rally ball. */
  private assist(c: Contact): Shot {
    const loose = c.volley || (c.pos[1] >= 0.85 && Math.abs(c.pos[2]) < COURT.nvz + 1.2);
    if (loose && this.r() < PARTNER.attack) {
      const shot = punish(this.r, c.pos, this.pos[this.r() < 0.5 ? "far" : "farMate"], -1);
      if (shot) return shot;
    }
    return feed(this.r, c.pos, this.shot?.kind ?? null, PARTNER, undefined, -1);
  }

  /**
   * The opponent's answer to your ball: an error, more likely the harder it was to return; a
   * put-away if it sat up for them; otherwise a rally ball.
   */
  protected reply(c: Contact): Shot | null {
    const t = this.tune;
    if (this.special) {
      // A power shot dug out: it comes back high and soft.
      this.say({ grade: "saved", kind: null, outcome: null, points: 0, mult: multFor(this.perfects), special: this.special });
      const saved = rescue(this.r, c.pos);
      if (saved) return saved;
    }
    const miss = t.err[0] + t.err[1] * Math.pow(pressure(c.pos, this.lastKind, this.lastGrade, this.run), 1.3);
    if (this.r() < miss) return fumble(this.r, c.pos);
    // Up high, or sitting up near the net after a soft shot.
    const loose = c.volley || (c.pos[1] >= 0.85 && Math.abs(c.pos[2]) < COURT.nvz + 1.2);
    if (loose && this.r() < t.attack) {
      const shot = punish(this.r, c.pos, this.target());
      if (shot) return shot;
    }
    return feed(this.r, c.pos, this.lastKind, t, this.target());
  }

  /** You win the rally off the opponent's error. The rally count and the combo carry on. */
  private win() {
    if (this.over || !this.shot) return;
    if (this.demo) {
      this.special = null;
      return;
    }
    const special = this.special ?? undefined;
    const mult = multFor(this.perfects) * (special ? SPECIAL_MULT : 1);
    const points = WINNER * mult;
    this.score += points;
    this.best = Math.max(this.best, this.score);
    this.stats.winners += 1;
    this.wonAt = this.lastT;
    // A power shot spends the meter; a point off an error adds to it.
    if (!special) this.charge(POWER.winner);
    this.special = null;
    this.sounds.push({ type: "crowd", mood: "cheer" });
    this.say({ grade: "winner", kind: null, outcome: this.shot.outcome, points, mult, special });
  }

  /** Where a player waits after hitting at `contact`, when a drill keeps them to one spot. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected readyAt(seat: Seat, contact: V3): V3 | null {
    return null;
  }

  /** Each player runs to where they will meet the ball, or drifts back to a ready spot. */
  private move(seat: Seat, now: number, dt: number) {
    const side = sideOf(seat);
    const p = this.pos[seat];
    const key = this.keys[seat][0];
    const coming = this.contact && this.receiver === seat && key && key.t >= now;
    let target: V3;
    let speed: number;
    if (coming) {
      target = key.stand;
      const left = Math.max(key.t - now - 0.12, 0.05);
      speed = Math.min(RUN, Math.hypot(target[0] - p[0], target[2] - p[2]) / left);
    } else {
      target = this.home[seat];
      speed = key && now < key.t + 0.35 ? 0 : RECOVER;
    }
    const dx = target[0] - p[0];
    const dz = target[2] - p[2];
    const d = Math.hypot(dx, dz);
    const step = Math.min(d, speed * dt);
    if (d > 1e-4) this.pos[seat] = [p[0] + (dx / d) * step, 0, p[2] + (dz / d) * step];
    // After a hit, the ready spot is back at the baseline, or up at the kitchen line if the
    // rally has come forward. In doubles the partner moves up or back alongside, and each
    // keeps to their own half.
    if (!coming && key && now >= key.t && key.contact && this.homed[seat] !== key.t) {
      this.homed[seat] = key.t;
      const ready = this.readyAt(seat, key.contact);
      if (ready) {
        this.home[seat] = ready;
        return;
      }
      const z = SIGN[side] * (Math.abs(key.contact[2]) < 3.5 ? 2.5 : 5.3);
      if (this.mode === "singles") this.home[seat] = [key.contact[0] * 0.4, 0, z];
      else {
        const lane = LANE[seat];
        this.home[seat] = [lane + (key.contact[0] - lane) * 0.2, 0, z];
        this.home[MATE[seat]] = [this.home[MATE[seat]][0], 0, z];
      }
    }
  }

  /** A finished swipe at time `now`. */
  swipe(s: Swipe, now: number): "ignored" | "whiff" | "hit" {
    const c = this.contact;
    if (this.over || !c || !this.toYou || this.swung || !this.shot) return "ignored";
    const dt = now - c.at;
    if (dt < -IGNORE_BEFORE) return "ignored";
    const grade = gradeOf(dt);
    const intent = this.intentOf(s, null);
    const stroke = strokeFor(intent.kind, c);
    this.swung = true;

    // In doubles whichever of your two players the ball is coming to swings.
    const me = this.receiver;
    if (!grade) {
      // Swung well before the ball got there.
      const key = this.keys[me][0];
      if (key) this.keys[me] = [{ ...key, t: now, stroke }];
      this.contact = null;
      this.restartAt = this.shotAt + this.shot.segs.reduce((a, x) => a + x.duration, 0) + 0.6;
      this.say({ grade: "whiff", kind: intent.kind, outcome: null, points: 0, mult: 1 });
      this.lose();
      return "whiff";
    }

    const ball = this.ball(now);
    // A full meter makes this a power shot: it spends the meter, and timing cannot spoil it.
    const special = this.arcade && this.charged ? specialFor(s, intent) : null;
    const shot = special ? specialShot(special, ball, s, this.pos.far) : solveShot(ball, this.intentOf(s, dt), -1);
    if (special) {
      this.power = 0;
      this.stats.specials += 1;
    }
    this.special = special;
    const key = this.keys[me][0];
    this.keys[me] = [{ t: now, stand: key?.stand ?? this.pos[me], contact: ball, stroke, wing: key?.wing ?? "fore" }];
    const perfect = grade === "perfect";
    const good = shot.outcome === "in";
    this.perfects = perfect && good ? this.perfects + 1 : 0;
    const mult = multFor(this.perfects);
    const points = good && this.arcade ? (perfect ? 2 : 1) * mult : 0;

    const strength = special ? 1 : intent.kind === "smash" ? 1 : intent.kind === "drive" ? 0.9 : intent.kind === "lob" ? 0.7 : 0.4;
    // Each perfect hit in a run rings a little higher, up to a fifth above.
    const pitch = 1 + Math.min(this.perfects, 8) * 0.025;
    this.sounds.push({ type: "hit", strength: perfect ? Math.min(strength + 0.15, 1) : strength, pan: ball[0] / COURT.halfW, pitch });
    this.lastKind = intent.kind;
    this.lastGrade = grade;
    this.launch("near", shot, now);
    this.aimMark = { pos: shot.land, outcome: shot.outcome };
    this.verdictAt = now + shot.landT;
    this.fx.push({
      type: "hit",
      grade,
      kind: special ? shot.kind : intent.kind,
      combo: this.perfects,
      landsAt: now + shot.landT,
      outcome: shot.outcome,
      ...(special ? { special, land: shot.land } : {}),
    });
    if (perfect && good) this.stats.perfect += 1;
    this.stats.combo = Math.max(this.stats.combo, this.perfects);
    if (good) {
      if (!special) this.charge(POWER.hit + (perfect ? POWER.perfect : 0));
      this.streak += 1;
      this.stats.rally = Math.max(this.stats.rally, this.streak);
      this.score += points;
      this.best = Math.max(this.best, this.score);
      if (!this.arcade) {
        // The drills cheer for themselves.
      } else if (this.streak % CHEER_EVERY === 0) this.sounds.push({ type: "crowd", mood: "cheer" });
      else if (this.perfects > 0 && this.perfects % COMBO_STEP === 0) this.sounds.push({ type: "crowd", mood: "ooh" });
    }
    this.say({ grade, kind: special ? shot.kind : intent.kind, outcome: null, points, mult, special: special ?? undefined });
    return "hit";
  }
}
