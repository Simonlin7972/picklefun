import { COURT } from "../court";
import { judgeLanding, verdict, type ServeSide, type Verdict } from "../serve";
import type { ChapterId } from "../store";
import { arc, at, endOf, G, type V3 } from "../trajectory";
import { aimFor, between, clampX, LEVELS, LIVES, Practice, solveIn, type Seat, type Tune } from "./practice";
import { spoil, swipeToIntent, TAP, type Contact, type Intent, type Shot, type Swipe } from "./shot";

/**
 * The levels: five short drills, each about one skill or one rule, scored with stars.
 *
 * - serve: ten serves, scored on where they land (lib/serve.ts judges them).
 * - bounce: serve, then let the return bounce before you hit the third ball.
 * - third: serve, then drop the third ball into the opponent's kitchen.
 * - dink: at the kitchen line, nothing but dinks into their kitchen, fifteen in a row.
 * - wall: at the kitchen line, block what comes; a ball dropping into the kitchen has to
 *   bounce first, as volleying it means stepping in.
 *
 * They run on the practice game's flight, swipe and timing. What they add: you serve, a ball
 * can be volleyed before its bounce (the timing ring shows on it in the air first, then moves
 * to after the bounce), and the rules that make that a fault.
 */

export type DrillId = "serve" | "bounce" | "third" | "dink" | "wall";
export const DRILL_IDS: DrillId[] = ["serve", "bounce", "third", "dink", "wall"];

export type DrillSpec = {
  /** Balls in the drill; the dink duel runs on lives instead. */
  balls: number | null;
  /** What it takes for one, two and three stars. */
  stars: [number, number, number];
  /** The 3D chapter that teaches it. */
  chapter: ChapterId;
  /** Each ball starts with your serve. */
  serve: boolean;
  /** A ball coming to you can be taken out of the air. */
  volley: boolean;
};

export const DRILLS: Record<DrillId, DrillSpec> = {
  // A serve scores 1, and 1 more each for deep and for wide: 30 at most.
  serve: { balls: 10, stars: [8, 16, 24], chapter: "serve", serve: true, volley: false },
  bounce: { balls: 10, stars: [5, 7, 9], chapter: "bounce", serve: true, volley: true },
  third: { balls: 10, stars: [5, 7, 9], chapter: "strokes", serve: true, volley: false },
  dink: { balls: null, stars: [5, 10, 15], chapter: "kitchen", serve: false, volley: false },
  wall: { balls: 10, stars: [5, 7, 9], chapter: "kitchen", serve: false, volley: true },
};

/** Stars for a score at a drill, 0 to 3. */
export const starsFor = (id: DrillId, score: number) => DRILLS[id].stars.filter((s) => score >= s).length;

/**
 * A ruling on your ball, for the screen: a serve's verdict, a fault, a target missed, or one
 * that counted. Missed and whiffed balls are told as in the arcade game.
 */
export type CallCode = "serve" | "bounce" | "kitchen" | "notKitchen" | "made";
export type Call = {
  id: number;
  ok: boolean;
  code: CallCode;
  points: number;
  verdict?: Verdict;
  /** In a match: the ruling is against the opponent, and it has been explained once already. */
  them?: boolean;
  brief?: boolean;
};

/** The opponent in the drills: never misses, so every count is yours. */
const STEADY: Tune = { ...LEVELS.normal, err: [0, 0], attack: 0, save: 0 };

/** Where the kitchen-line drills have you stand, and the baseline spot behind the service courts. */
export const KITCHEN_LINE = COURT.nvz + 0.32;
const SERVE_Z = COURT.halfL + 0.25;
/** A volley this close to the net means a foot in the kitchen. */
export const IN_KITCHEN = COURT.nvz + 0.22;
/** Pause after a fault before the next ball. */
export const FAULT_PAUSE = 2.2;
/**
 * A drop at the dinks and the third ball goes half as far for the swipe: a finger's natural
 * flick, up to a quarter of the screen, still lands in the kitchen. A long swipe still sails.
 */
const SOFTEN = 0.5;
/**
 * A serve turns half as far as the swipe: anything from a slight lean to a firm slant across
 * lands in the diagonal court, while a swipe straight ahead still goes to the wrong one.
 */
const SERVE_AIM = 0.5;
/** And timing spoils a serve half as much: the server tosses it to themselves. */
const SERVE_SPOIL = 0.5;
/** A chance to volley must come this long before the bounce, or there is only the bounce. */
const VOLLEY_LEAD = 0.55;

/** The ball's first flight reaches height `y` on its way down, or null if it never does. */
function downThrough(p0y: number, vy: number, y: number): number | null {
  const d = vy * vy - 2 * G * (y - p0y);
  return d < 0 ? null : (vy + Math.sqrt(d)) / G;
}

/** What a swipe makes of a serve: aimed half as far across, and spoilt half as much by timing `dt` off (null for the preview). */
export function serveIntent(s: Swipe, dt: number | null): Intent {
  const meant = swipeToIntent(s);
  const aimed = { ...meant, aim: meant.aim * SERVE_AIM };
  if (dt === null) return aimed;
  const off = spoil(aimed, dt);
  const ease = (a: number, b: number) => a + (b - a) * SERVE_SPOIL;
  return { ...off, aim: ease(aimed.aim, off.aim), depth: ease(aimed.depth, off.depth), clearance: ease(aimed.clearance, off.clearance) };
}

/**
 * A chance to volley a ball coming to a player at `you`, before `bounced`: where it passes them
 * in the air, or for a short ball just before it lands in front of them. Null if there is none.
 */
export function volleyChance(shot: Shot, bounced: Contact, you: V3): Contact | null {
  if (bounced.volley || (shot.flights ?? 1) !== 1) return null;
  const flight = shot.segs[0];
  const vz = flight.v0[2];
  let t: number | null = null;
  const cross = vz !== 0 ? (you[2] - flight.p0[2]) / vz : -1;
  if (cross > 0 && cross < flight.duration) {
    const y = at(flight, cross)[1];
    if (y >= 0.3 && y <= 1.9) t = cross;
  } else if (cross >= flight.duration) {
    // Short of you: met just before it lands, in front of you.
    t = downThrough(flight.p0[1], flight.v0[1], 0.6);
  }
  if (t === null || t <= 0 || t >= flight.duration || bounced.t - t < VOLLEY_LEAD) return null;
  return { t, pos: at(flight, t), volley: true };
}

/** Inside the far kitchen, and in. */
const inTheirKitchen = (shot: Shot) =>
  shot.outcome === "in" && shot.land[2] < 0 && -shot.land[2] <= COURT.nvz + COURT.ballR && Math.abs(shot.land[0]) <= COURT.halfW + COURT.ballR;

/** Which ball of the point you are playing: the serve, the third ball, or a ball in a rally. */
type Stage = "serve" | "third" | "rally";

export class Drills extends Practice {
  /** The drill being played, or null for the arcade game. */
  drill: DrillId | null = null;
  /** Balls started, and how many counted. */
  tries = 0;
  made = 0;
  /** The serve drill's points. */
  points = 0;
  /** The dink duel: good dinks in a row now, and the most. */
  dinks = 0;
  bestRun = 0;
  /** The last ruling, for the screen. */
  call: Call | null = null;

  /** The service court you serve from, while the ball is tossed and not yet struck. */
  protected serving: ServeSide | null = null;
  /** Where your last serve was from, to judge it. */
  protected servedFrom: ServeSide = "right";
  /** Which ball your last hit was. */
  private mine: Stage = "rally";
  /** A ball is being played and has not been counted yet. */
  private open = false;
  /** The point is over: the opponent lets the ball go. */
  protected dead = false;
  protected calls = 1;

  /** The score the stars are for: points at the serve, the longest run at the dinks, else balls made. */
  get count(): number {
    if (this.drill === "serve") return this.points;
    if (this.drill === "dink") return this.bestRun;
    return this.made;
  }

  /** The arcade game, as the start screen and the practice play it. */
  begin(now: number, seed?: number, tune?: Tune) {
    this.drill = null;
    this.arcade = true;
    super.begin(now, seed, tune);
  }

  /** Starts `drill`, its first ball shortly after `now`. */
  play(drill: DrillId, now: number, seed?: number) {
    this.setMode("singles");
    super.begin(now, seed, STEADY);
    this.drill = drill;
    this.arcade = false;
    this.tries = 0;
    this.made = 0;
    this.points = 0;
    this.dinks = 0;
    this.bestRun = 0;
    this.call = null;
    this.serving = null;
    this.open = false;
    this.dead = false;
    this.lives = drill === "dink" ? LIVES : 0;
    this.place();
    this.changed();
  }

  /** Everyone to their spot for the next ball. */
  private place() {
    const d = this.drill!;
    const spots: Record<"near" | "far", V3> = DRILLS[d].serve
      ? (() => {
          const s = this.tries % 2 === 0 ? 1 : -1;
          return { near: [s * 1.0, 0, SERVE_Z], far: [-s * 1.5, 0, -(COURT.halfL + 0.2)] };
        })()
      : d === "dink"
        ? { near: [0, 0, KITCHEN_LINE], far: [0, 0, -KITCHEN_LINE] }
        : { near: [0, 0, KITCHEN_LINE], far: [0, 0, -(COURT.halfL - 0.9)] };
    for (const seat of ["near", "far"] as const) {
      this.pos[seat] = spots[seat];
      this.home[seat] = spots[seat];
      this.keys[seat] = [];
    }
    this.homed = {};
  }

  private finish() {
    this.over = true;
    this.restartAt = null;
    this.contact = null;
    this.changed();
  }

  protected start(now: number) {
    if (!this.drill) return super.start(now);
    const spec = DRILLS[this.drill];
    this.restartAt = null;
    this.aimMark = null;
    this.dead = false;
    // Each ball starts with a clear screen; the dink duel's rally runs on.
    if (this.drill !== "dink" || !this.open) {
      this.call = null;
      this.feedback = null;
    }
    if (spec.balls !== null && this.tries >= spec.balls) return this.finish();
    if (this.drill !== "dink" || !this.open) this.place();
    this.tries += 1;
    this.open = true;
    if (spec.serve) this.toss(now);
    else this.feedBall(now);
    this.changed();
  }

  /**
   * You toss the ball for an underhand serve, from `side` with the player in `seat`; the timing
   * ring is where it is struck, on its way down.
   */
  protected toss(now: number, seat: Seat = "near", side: ServeSide = this.tries % 2 === 1 ? "right" : "left") {
    const p = this.pos[seat];
    const hand: V3 = [p[0] + 0.32, 0.8, p[2] - 0.45];
    const flight = arc(hand, [p[0] + 0.34, COURT.ballR, p[2] - 0.5], 1.2);
    const t = downThrough(flight.p0[1], flight.v0[1], 0.62) ?? flight.duration * 0.8;
    // The ball rests in the hand for a beat before it goes up.
    const tossAt = now + 0.7;
    this.shot = { kind: "dink", segs: [flight], outcome: "in", land: endOf(flight), landT: flight.duration };
    this.shotAt = tossAt;
    this.hitter = "far";
    this.swung = false;
    this.receiver = seat;
    this.later = [];
    const pos = at(flight, t);
    this.contact = { t, pos, volley: true, at: tossAt + t };
    this.keys[seat] = [{ t: tossAt + t, stand: p, contact: pos, stroke: "dink", wing: "fore" }];
    this.serving = side;
  }

  /** The opponent starts a ball: a dink at the dink duel; at the wall a drive at you or a drop into the kitchen. */
  private feedBall(now: number) {
    const f = this.pos.far;
    const you = this.pos.near;
    const r = this.r;
    const from: V3 = [f[0] - 0.3, this.drill === "dink" ? 0.45 : 0.8, f[2] + 0.4];
    this.keys.far = [{ t: now, stand: f, contact: from, stroke: "dink", wing: "fore" }];
    this.sounds.push({ type: "hit", strength: 0.5, pan: 0 });
    this.launch("far", this.drill === "wall" && r() < 0.55 ? this.driveAt(from, you) : this.dinkTo(from, you), now);
  }

  /** A soft ball into your kitchen. */
  private dinkTo(from: V3, you: V3): Shot {
    const r = this.r;
    const depth = between(r, 1.0, COURT.nvz - 0.3);
    const tx = clampX(you[0] + between(r, -1.2, 1.2));
    const deep = Math.abs(from[2]) > 4;
    const intent = { kind: deep ? ("drop" as const) : ("dink" as const), depth, aim: aimFor(from, tx, depth), clearance: deep ? between(r, 0.4, 0.6) : between(r, 0.22, 0.38) };
    return solveIn(from, intent) ?? solveIn(from, { ...intent, clearance: 0.6 })!;
  }

  /** A drive at your body, to be blocked out of the air. */
  private driveAt(from: V3, you: V3): Shot {
    const r = this.r;
    const depth = between(r, 4.6, 5.8);
    const tx = clampX(you[0] + between(r, -0.45, 0.45));
    return solveIn(from, { kind: "drive", depth, aim: aimFor(from, tx, depth), clearance: between(r, 0.3, 0.55) })!;
  }

  /** The return of your serve: deep and floated, at you. */
  private returnTo(from: V3, you: V3): Shot {
    const r = this.r;
    const depth = between(r, 5.3, 6.1);
    const tx = clampX(you[0] + between(r, -0.8, 0.8));
    return solveIn(from, { kind: "drive", depth, aim: aimFor(from, tx, depth), clearance: between(r, 1.0, 1.45) })!;
  }

  protected reply(c: Contact): Shot | null {
    if (!this.drill) return super.reply(c);
    if (this.dead) return null;
    if (this.drill === "dink") return this.dinkTo(c.pos, this.pos.near);
    if ((this.drill === "bounce" || this.drill === "third") && this.mine === "serve") return this.returnTo(c.pos, this.pos.near);
    return null;
  }

  /** In the drills that allow it, a chance to volley the ball first: where it passes you in the air, or for a short ball just before it lands. */
  protected chances(shot: Shot, bounced: Contact, you: V3): Contact[] {
    if (!this.drill || !DRILLS[this.drill].volley) return super.chances(shot, bounced, you);
    const air = volleyChance(shot, bounced, you);
    return air ? [air, bounced] : [bounced];
  }

  protected readyAt(seat: Seat, contact: V3): V3 | null {
    const d = this.drill;
    if (!d) return null;
    const near = seat === "near";
    if (d === "dink") return [contact[0] * 0.4, 0, near ? KITCHEN_LINE : -KITCHEN_LINE];
    if (d === "wall") return near ? [contact[0] * 0.3, 0, KITCHEN_LINE] : this.home.far;
    if (!near) return null;
    // After the serve: at the double-bounce drill you are drawn in a few steps, where the
    // return passes you in the air; at the third ball you stay back.
    if (d === "bounce") return [contact[0] * 0.4, 0, this.mine === "serve" ? 3.5 : 5.4];
    if (d === "third") return [contact[0] * 0.4, 0, 5.8];
    return this.home.near;
  }

  /** The ruling on a swing at ball `c`, before it is struck: a volley that breaks a rule. */
  private foulOf(c: Contact, stage: Stage): CallCode | null {
    if (!c.volley || stage === "serve") return null;
    if (stage === "third") return "bounce";
    if (Math.abs(c.pos[2]) < IN_KITCHEN) return "kitchen";
    return null;
  }

  swipe(s: Swipe, now: number): "ignored" | "whiff" | "hit" {
    if (!this.drill) return super.swipe(s, now);
    const c = this.contact;
    if (this.over || !c || !this.toYou || this.swung) return super.swipe(s, now);
    const stage: Stage = this.serving ? "serve" : this.mine === "serve" ? "third" : "rally";
    const foul = this.foulOf(c, stage);
    const servedFrom = this.serving;
    const result = super.swipe(s, now);
    if (result !== "hit") return result;
    this.mine = stage;
    if (servedFrom) {
      this.servedFrom = servedFrom;
      this.serving = null;
      // The mark where it lands says whether the serve is good, not only whether it is in.
      if (this.aimMark && this.shot) this.aimMark = { ...this.aimMark, outcome: this.serveVerdict(this.shot).ok ? "in" : "out" };
    }
    if (foul) {
      this.verdictAt = null;
      this.dead = true;
      this.contact = null;
      this.restartAt = now + FAULT_PAUSE;
      this.ruling(false, foul);
    }
    return result;
  }

  protected intentOf(s: Swipe, dt: number | null): Intent {
    if (!this.drill) return super.intentOf(s, dt);
    if (this.serving) return serveIntent(s, dt);
    const third = this.drill === "third" && this.mine === "serve";
    if (this.drill !== "dink" && !third) return super.intentOf(s, dt);
    // Shorter, but never so short that a swipe becomes a tap.
    const len = Math.hypot(s.dx, s.dy) / s.h;
    if (len < TAP) return super.intentOf(s, dt);
    const k = Math.max(SOFTEN, (TAP * 1.05) / len);
    return super.intentOf({ ...s, dx: s.dx * k, dy: s.dy * k }, dt);
  }

  aim(s: Swipe | null) {
    super.aim(s);
    const p = this.preview;
    if (p && this.serving && p.outcome === "in") {
      const v = judgeLanding(this.serving, [p.pos[0], p.pos[2]]);
      if (!v.ok) this.preview = { ...p, outcome: "out" };
    }
  }

  protected serveVerdict(shot: Shot, from: ServeSide = this.serving ?? this.servedFrom): Verdict {
    return shot.outcome === "net" ? verdict("net") : judgeLanding(from, [shot.land[0], shot.land[2]]);
  }

  protected judge(shot: Shot) {
    if (!this.drill) return super.judge(shot);
    if (!this.feedback) return;
    this.feedback = { ...this.feedback, outcome: shot.outcome };
    if (this.mine === "serve") {
      const v = this.serveVerdict(shot, this.servedFrom);
      if (this.drill === "serve") {
        const deep = -shot.land[2] >= COURT.halfL - 1.2;
        const wide = Math.abs(shot.land[0]) >= COURT.halfW - 0.9;
        this.ruling(v.ok, "serve", v.ok ? 1 + Number(deep) + Number(wide) : 0, v);
      } else if (!v.ok) {
        this.dead = true;
        this.ruling(false, "serve", 0, v);
      } else this.tell(true, "serve", 0, v);
    } else if (this.drill === "dink") {
      if (inTheirKitchen(shot)) {
        this.dinks += 1;
        this.bestRun = Math.max(this.bestRun, this.dinks);
        this.score = this.count;
        this.streak = this.dinks;
        if (this.dinks % 5 === 0) this.sounds.push({ type: "crowd", mood: "cheer" });
        if (this.dinks >= DRILLS.dink.stars[2]) {
          this.dead = true;
          this.restartAt = null;
          this.finish();
        }
      } else {
        // Out or in the net says so already; in but not in the kitchen is told here.
        if (shot.outcome === "in") this.tell(false, "notKitchen", 0);
        this.slip();
      }
    } else if (this.drill === "third") {
      if (inTheirKitchen(shot)) this.ruling(true, "made");
      else this.ruling(false, shot.outcome === "in" ? "notKitchen" : null);
    } else this.ruling(shot.outcome === "in", shot.outcome === "in" ? "made" : null);
    this.changed();
  }

  /**
   * Counts the ball being played, made or not, and says why with `code`. With no code it was
   * missed, whiffed, out or in the net, which the screen tells already.
   */
  private ruling(ok: boolean, code: CallCode | null, points = ok ? 1 : 0, verdict?: Verdict) {
    if (!this.open) return;
    this.open = false;
    if (ok) {
      this.made += 1;
      this.points += points;
      this.sounds.push({ type: "crowd", mood: points >= 3 ? "cheer" : "ooh" });
    } else this.dead = true;
    this.score = this.count;
    if (code) this.tell(ok, code, points, verdict);
    else this.changed();
  }

  /** Puts a ruling on screen, in place of what the swing said. */
  private tell(ok: boolean, code: CallCode, points: number, verdict?: Verdict) {
    this.feedback = null;
    this.call = { id: this.calls++, ok, code, points, verdict };
    this.changed();
  }

  /** A dink that did not count: the run starts again, and a ball is lost. */
  private slip() {
    this.dinks = 0;
    this.streak = 0;
    this.dead = true;
    this.lives -= 1;
    if (this.lives <= 0) this.finish();
    this.changed();
  }

  /** A ball missed or swung at and missed. */
  protected lose() {
    if (!this.drill) return super.lose();
    if (this.over) return;
    if (this.drill === "dink") return this.slip();
    this.serving = null;
    this.ruling(false, null);
  }
}
