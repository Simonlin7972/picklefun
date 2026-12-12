import { COURT } from "../court";
import { calledScore, newGame, newSinglesGame, rallyWon, receiverOf, serverOnRight, standOf, type Game, type Slot, type Team } from "../scoring";
import { judgeLanding, verdict, type ServeSide, type Verdict } from "../serve";
import type { V3 } from "../trajectory";
import { Drills, FAULT_PAUSE, IN_KITCHEN, KITCHEN_LINE, serveIntent, volleyChance, type CallCode } from "./drills";
import { aimFor, between, LEVELS, sideOf, solveIn, type Level, type Mode, type Seat, type Side, type Tune } from "./practice";
import { contactOn, solveShot, WINDOW, type Contact, type Intent, type Shot, type Swipe } from "./shot";

/**
 * The match: a whole game by the real rules, to 7 or 11 and two clear, singles or doubles,
 * against the practice game's opponent at any of its difficulties. Only the serving side scores
 * (lib/scoring.ts keeps the score and who serves from where); the serve, the two-bounce rule and
 * the kitchen are judged as in the levels. No power shots, no multiplier, no lives: it is played
 * as the real thing.
 *
 * Your side is team A on the near half, the opponents team B on the far half.
 */

export type MatchTo = 7 | 11;
export const MATCH_TO: MatchTo[] = [7, 11];
export type MatchSpec = { to: MatchTo; mode: Mode; level: Level };

/** How a match went, for the results: rallies, faults and errors on each side. */
export type Tally = {
  /** Points played, and the most hits in one. */
  points: number;
  longest: number;
  /** Your serves, and how many were good. */
  serves: number;
  servesIn: number;
  /** Your faults by kind: a bad serve, a volley before the ball had bounced, a volley from the kitchen. */
  faults: { serve: number; bounce: number; kitchen: number };
  /** Your balls hit out or into the net, missed or swung at and missed. */
  errors: number;
  /** The opponents' errors, and their faulted serves. */
  theirErrors: number;
  theirFaults: number;
};

const emptyTally = (): Tally => ({ points: 0, longest: 0, serves: 0, servesIn: 0, faults: { serve: 0, bounce: 0, kitchen: 0 }, errors: 0, theirErrors: 0, theirFaults: 0 });

/** Who plays where: a team's two players, by their slot in lib/scoring.ts. */
const SEATS: Record<Team, [Seat, Seat]> = { A: ["near", "nearMate"], B: ["far", "farMate"] };

/** Pause after a point won or lost before the next serve; a fault is told for longer (FAULT_PAUSE). */
const POINT_PAUSE = 1.6;
/** A beat more before the results, once the match is won. */
const LAST_PAUSE = 0.8;
/** The opponent holds the ball this long before serving, while the score is called: long enough to read it. */
const SERVE_WAIT = 1.4;
/** Before the first serve: the coin toss is shown. */
const FIRST_WAIT = 1.8;
/** How often the opponent faults a serve. */
const SERVE_FAULT: Record<Level, number> = { easy: 0.08, normal: 0.04, hard: 0.015 };
/** A long point: the crowd cheers it, whoever wins it. */
const LONG_POINT = 6;

/** A ruling that decides a point: a level's ruling, against you or (with `them`) against the opponent. */
type MatchCall = { code: CallCode; verdict?: Verdict; them?: boolean };

/** Judges a serve by where it lands, from either side: the far side's is turned round to look like the near side's. */
export function judgeServe(team: Team, side: ServeSide, shot: Shot): Verdict {
  if (shot.outcome === "net") return verdict("net");
  const [x, , z] = shot.land;
  return team === "A" ? judgeLanding(side, [x, z]) : judgeLanding(side, [-x, -z]);
}

export class Match extends Drills {
  /** The match being played, or null for the practice game or a level. */
  match: MatchSpec | null = null;
  /** The score, and who serves from where. */
  board: Game = newSinglesGame();
  /** The points played so far, counting the one in play, so the screen can tell each one. */
  pointNo = 0;
  /** Points played, faults and errors. */
  tally: Tally = emptyTally();
  /** Game time the match started and ended, for its length. */
  startedAt = 0;
  endedAt = 0;
  /** Who won the coin toss and served first. */
  first: Team = "A";

  /** Hits so far in the point in play, serve included. */
  private shots = 0;
  /** Which ball of the point your last hit was: 1 the serve, 2 the return, and so on. */
  private yours = 0;
  /** The point in play is decided; the ball still flies, but nothing more counts. */
  private pointDone = true;
  /** The faults explained in full this match, by kind (a serve's by why it was bad); after that only their name shows. */
  private told = new Set<string>();
  /** Where the opponent's server holds the ball before serving, and when they serve. */
  private held: V3 | null = null;
  private serveAt: number | null = null;
  /** The game time of the last update. */
  private t = 0;

  /** The practice game, as the start screen and the practice play it. */
  begin(now: number, seed?: number, tune?: Tune) {
    this.match = null;
    super.begin(now, seed, tune);
  }

  /** A level. */
  play(...args: Parameters<Drills["play"]>) {
    this.match = null;
    super.play(...args);
  }

  /** Starts a match: a coin toss for who serves first, and the first serve shortly after `now`. */
  startMatch(spec: MatchSpec, now: number, seed?: number) {
    this.setMode(spec.mode);
    super.begin(now, seed, LEVELS[spec.level]);
    this.arcade = false;
    this.match = spec;
    this.first = this.r() < 0.5 ? "A" : "B";
    this.board = spec.mode === "singles" ? newSinglesGame(this.first, spec.to) : newGame(this.first, { A: 0, B: 0 }, spec.to);
    this.tally = emptyTally();
    this.told = new Set();
    this.pointNo = 0;
    this.pointDone = true;
    this.held = null;
    this.serveAt = null;
    this.call = null;
    this.lives = 0;
    this.t = now;
    this.startedAt = now;
    this.endedAt = now;
    this.seatAll();
    this.restartAt = now + FIRST_WAIT;
    this.changed();
  }

  /** The score as it is called before the next serve: three numbers in doubles, two in singles. */
  get called(): number[] {
    return calledScore(this.board);
  }

  /** Your serve is tossed and waiting for your swipe. */
  get tossed(): boolean {
    return this.serving !== null;
  }

  /** Whether your side is serving. */
  get yourServe(): boolean {
    return this.board.serving === "A";
  }

  /** Where the seat of `team`'s player in `slot` is. */
  private seatOf(team: Team, slot: Slot): Seat {
    return SEATS[team][this.mode === "singles" ? 0 : slot];
  }

  /** Who serves next, and who receives. */
  get server(): Seat {
    return this.seatOf(this.board.serving, this.board.server);
  }
  get returner(): Seat {
    return this.seatOf(this.board.serving === "A" ? "B" : "A", receiverOf(this.board));
  }

  /** Everyone to where the score puts them for the serve. */
  private seatAll() {
    const slots: Slot[] = this.mode === "singles" ? [0] : [0, 1];
    for (const team of ["A", "B"] as Team[])
      for (const slot of slots) {
        const seat = this.seatOf(team, slot);
        const p = standOf(this.board, team, slot);
        this.pos[seat] = p;
        this.home[seat] = p;
        this.keys[seat] = [];
      }
    this.homed = {};
  }

  ball(now: number): V3 {
    if (this.match && this.held && this.replayAt(now) === null) return this.held;
    return super.ball(now);
  }

  update(now: number) {
    if (this.match) {
      this.t = now;
      if (this.serveAt !== null && now >= this.serveAt) {
        this.serveAt = null;
        this.serveTheirs(now);
      }
      // Your serve let fall without a swing: toss it again rather than lose the point for it.
      const c = this.contact;
      if (this.serving && c && !this.swung && now > c.at + WINDOW) this.toss(now, this.receiver, this.serving);
    }
    super.update(now);
  }

  /** The next point: its server serves, you with a toss, the opponent after holding the ball a moment. */
  protected start(now: number) {
    if (!this.match) return super.start(now);
    this.restartAt = null;
    this.aimMark = null;
    this.replay = null;
    this.feedback = null;
    this.call = null;
    if (this.board.winner) return this.finishMatch(now);
    this.pointDone = false;
    this.dead = false;
    this.shots = 0;
    this.yours = 0;
    this.streak = 0;
    this.serving = null;
    this.pointNo += 1;
    this.seatAll();
    const side: ServeSide = serverOnRight(this.board) ? "right" : "left";
    const seat = this.server;
    if (this.yourServe) {
      this.toss(now, seat, side);
    } else {
      const p = this.pos[seat];
      this.shot = null;
      this.contact = null;
      this.held = [p[0] - 0.3, 0.95, p[2] + 0.45];
      this.serveAt = now + SERVE_WAIT;
    }
    this.changed();
  }

  /** The opponent's serve: deep into the right service court, or now and then a fault. */
  private serveTheirs(now: number) {
    const seat = this.server;
    const p = this.pos[seat];
    const from: V3 = [p[0] - 0.3, 0.75, p[2] + 0.45];
    const side: ServeSide = serverOnRight(this.board) ? "right" : "left";
    this.held = null;
    // The receiver's court is on the same side as the receiver.
    const sign = Math.sign(this.pos[this.returner][0]) || 1;
    const r = this.r;
    let shot: Shot | null = null;
    if (r() < SERVE_FAULT[this.match!.level]) {
      const intent: Intent =
        r() < 0.5
          ? { kind: "drive", depth: between(r, 3.5, 5), aim: aimFor(from, sign * 1.5, 4.5), clearance: -between(r, 0.1, 0.25) }
          : { kind: "drive", depth: COURT.halfL + between(r, 0.4, 1.0), aim: aimFor(from, sign * 1.5, COURT.halfL), clearance: 0.8 };
      shot = solveShot(from, intent, 1);
      if (shot.outcome === "in") shot = solveShot(from, { ...intent, depth: COURT.halfL + 1.2, clearance: 0.9 }, 1);
    } else {
      for (let i = 0; i < 6 && !shot; i++) {
        const tx = sign * between(r, 0.7, COURT.halfW - 0.6);
        const depth = between(r, COURT.nvz + 1.6, COURT.halfL - 0.7);
        const s = solveIn(from, { kind: "drive", depth, aim: aimFor(from, tx, depth), clearance: between(r, 0.5, 0.85) + this.tune.float });
        if (s && judgeServe("B", side, s).ok) shot = s;
      }
      shot ??= solveShot(from, { kind: "drive", depth: COURT.halfL - 1.5, aim: aimFor(from, sign * 1.5, COURT.halfL - 1.5), clearance: 0.7 }, 1);
    }
    this.servedFrom = side;
    this.keys[seat] = [{ t: now, stand: p, contact: from, stroke: "dink", wing: "fore" }];
    this.sounds.push({ type: "hit", strength: 0.55, pan: from[0] / COURT.halfW });
    this.launch("far", shot, now);
  }

  protected launch(hitter: Side, shot: Shot, at: number) {
    if (!this.match) return super.launch(hitter, shot, at);
    this.shots += 1;
    super.launch(hitter, shot, at);
    // The serve and the return must bounce before they are hit: the opponent lets a high one drop.
    const c = this.contact;
    if (hitter === "near" && shot.outcome === "in" && c?.volley && this.shots <= 2) {
      const after = contactOn({ ...shot, kind: "drive" });
      this.later = [];
      this.meet(after, at + after.t);
    }
  }

  /**
   * The chances at a ball coming to you: in the air, then after the bounce. The serve is always
   * let bounce; any other ball may be volleyed, and the rules say whether that was allowed.
   */
  protected chances(shot: Shot, bounced: Contact, you: V3): Contact[] {
    if (!this.match) return super.chances(shot, bounced, you);
    const after = bounced.volley ? contactOn({ ...shot, kind: "drive" }) : bounced;
    if (this.shots <= 1) return [after];
    const air = bounced.volley ? bounced : volleyChance(shot, after, you);
    return air ? [air, after] : [after];
  }

  /** After the return, its side comes up to the kitchen line; otherwise everyone moves as in practice. */
  protected readyAt(seat: Seat, contact: V3): V3 | null {
    if (!this.match) return super.readyAt(seat, contact);
    const returning = this.board.serving === "A" ? "far" : "near";
    if (this.shots !== 2 || sideOf(seat) !== returning) return null;
    const z = (returning === "near" ? 1 : -1) * (KITCHEN_LINE + 0.15);
    const x = this.mode === "singles" ? contact[0] * 0.4 : this.home[seat][0];
    return [x, 0, z];
  }

  protected intentOf(s: Swipe, dt: number | null): Intent {
    if (this.match && this.serving) return serveIntent(s, dt);
    return super.intentOf(s, dt);
  }

  swipe(s: Swipe, now: number): "ignored" | "whiff" | "hit" {
    if (!this.match) return super.swipe(s, now);
    const c = this.contact;
    if (this.pointDone || !c || !this.toYou || this.swung) return super.swipe(s, now);
    const serving = this.serving;
    // The ball this hit would be: the return and the third ball must have bounced first, and no volley from the kitchen.
    const n = this.shots + 1;
    const foul: CallCode | null = !c.volley || serving ? null : n <= 3 ? "bounce" : Math.abs(c.pos[2]) < IN_KITCHEN ? "kitchen" : null;
    const result = super.swipe(s, now);
    if (result !== "hit") return result;
    this.yours = this.shots;
    if (serving) {
      this.servedFrom = serving;
      this.serving = null;
      if (this.aimMark && this.shot) this.aimMark = { ...this.aimMark, outcome: judgeServe("A", serving, this.shot).ok ? "in" : "out" };
    }
    if (foul) {
      this.verdictAt = null;
      this.pointTo("B", { code: foul });
    }
    return result;
  }

  /** Your ball comes down: a serve must land in the right court, any other ball in. */
  protected judge(shot: Shot) {
    if (!this.match) return super.judge(shot);
    if (!this.feedback || this.pointDone) return;
    this.feedback = { ...this.feedback, outcome: shot.outcome };
    if (this.yours === 1) {
      const v = judgeServe("A", this.servedFrom, shot);
      this.tally.serves += 1;
      if (v.ok) this.tally.servesIn += 1;
      else return this.pointTo("B", { code: "serve", verdict: v });
    } else if (shot.outcome !== "in") {
      this.tally.errors += 1;
      return this.pointTo("B");
    }
    this.changed();
  }

  /** You missed the ball, or swung and missed it. */
  protected lose() {
    if (!this.match) return super.lose();
    if (this.pointDone) return;
    this.serving = null;
    this.tally.errors += 1;
    this.pointTo("B");
  }

  /** The opponent's ball is dead out or in the net: a faulted serve, or an error in the rally. */
  protected win() {
    if (!this.match) return super.win();
    if (this.pointDone || !this.shot) return;
    if (this.shots === 1) {
      this.tally.theirFaults += 1;
      return this.pointTo("A", { code: "serve", verdict: judgeServe("B", this.servedFrom, this.shot), them: true });
    }
    this.tally.theirErrors += 1;
    this.say({ grade: "winner", kind: null, outcome: this.shot.outcome, points: 0, mult: 1 });
    this.pointTo("A");
  }

  /** The point goes to `team`, with the ruling that decided it if it was a fault. */
  private pointTo(team: Team, call?: MatchCall) {
    if (this.pointDone || !this.match) return;
    this.pointDone = true;
    this.dead = true;
    this.contact = null;
    this.later = [];
    this.verdictAt = null;
    this.serving = null;
    this.serveAt = null;
    this.held = null;
    this.board = rallyWon(this.board, team);
    this.tally.points += 1;
    this.tally.longest = Math.max(this.tally.longest, this.shots);
    if (call) {
      if (!call.them && call.code in this.tally.faults) this.tally.faults[call.code as keyof Tally["faults"]] += 1;
      // Each fault is explained in full the first time in a match; after that only its name shows.
      const kind = call.verdict ? `${call.code}:${call.verdict.code}` : call.code;
      const brief = this.told.has(kind);
      this.told.add(kind);
      this.feedback = null;
      this.call = { id: this.calls++, ok: false, code: call.code, points: 0, verdict: call.verdict, them: call.them, brief };
    }
    if (team === "A") this.wonAt = this.t;
    const won = this.board.winner;
    if (won) this.sounds.push({ type: "crowd", mood: won === "A" ? "roar" : "aww" });
    else if (this.shots >= LONG_POINT) this.sounds.push({ type: "crowd", mood: team === "A" ? "cheer" : "aww" });
    else if (team === "A") this.sounds.push({ type: "crowd", mood: "ooh" });
    this.restartAt = this.t + (call ? FAULT_PAUSE : POINT_PAUSE) + (won ? LAST_PAUSE : 0);
    this.changed();
  }

  /** The match is won: no more serves. */
  private finishMatch(now: number) {
    this.over = true;
    this.endedAt = now;
    this.restartAt = null;
    this.contact = null;
    this.changed();
  }

}

/** Whether the next rally can win the game: the serving side is a point from winning it. */
export function gamePoint(g: Game): boolean {
  if (g.winner) return false;
  const us = g.score[g.serving] + 1;
  return us >= g.winAt && us - g.score[g.serving === "A" ? "B" : "A"] >= 2;
}
