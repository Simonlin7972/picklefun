import type { Text } from "@/lib/i18n";
import { COURT } from "../court";
import { arc, bounce, type Segment, type V3 } from "../trajectory";
import { bouncesAfter, CENTRE_PULL, solveShot, TAP, type Intent, type Shot, type Swipe } from "./shot";
import { GAME } from "../tokens";

/**
 * Finger Pickle's power shots. Returns build a meter; once it is full the next ball you hit
 * becomes the power version of the shot your swipe asks for, one the opponent can almost never
 * get back:
 *
 * - a swipe down, a smash: thunder, driven into the court so hard it bounces out of reach,
 * - a long swipe, a deep ball: the rocket, flat and fast into a far corner,
 * - a short flick or a tap, a soft ball: the ghost drop, which dies where it lands,
 * - a swipe sideways: around the post, steered outside the net post and back in.
 *
 * Everything here is from the near player's side, hitting towards -z.
 */

export type Special = "thunder" | "rocket" | "ghost" | "post";

/** The meter: this many bars, and what fills and drains them. */
export const POWER_MAX = 3;
export const POWER = {
  /** Each return that goes in: three in a row fill a bar. */
  hit: 1 / 3,
  /** On top of that, for a perfect one. */
  perfect: 0.5,
  /** A point won off the opponent's error. */
  winner: 1,
  /** A ball lost. */
  lose: 1,
};

/** A power shot's point is worth this many times a winner. */
export const SPECIAL_MULT = 3;

/** Mostly sideways, a swipe is steered around the post rather than aimed across. */
const SIDEWAYS = 1.2;

/** Which power shot a swipe asks for, given the ordinary shot it would have been. */
export function specialFor(s: Swipe, intent: Intent): Special {
  const len = Math.hypot(s.dx, s.dy) / s.h;
  if (len >= TAP && Math.abs(s.dx) > Math.abs(s.dy) * SIDEWAYS) return "post";
  if (intent.kind === "smash") return "thunder";
  if (intent.kind === "block" || intent.kind === "dink" || intent.depth < 3.2) return "ghost";
  return "rocket";
}

/** The aim, from `from`, that sends a ball `depth` past the net to `tx` across. */
const aimTo = (from: V3, tx: number, depth: number) => Math.atan2(tx - from[0] * CENTRE_PULL, Math.abs(from[2] + depth));

/** The shot, lifted over the net until it goes in; null if it cannot be. */
function landIn(from: V3, intent: Intent): Shot | null {
  for (let i = 0; i < 6; i++) {
    const shot = solveShot(from, intent, -1);
    if (shot.outcome === "in") return shot;
    intent = { ...intent, clearance: intent.clearance + 0.15, depth: Math.min(intent.depth, COURT.halfL - 0.5) };
  }
  return null;
}

/** The far side's corner the swipe leans towards, or the one away from the opponent. */
function corner(s: Swipe, them: V3 | undefined): 1 | -1 {
  if (Math.abs(s.dx) > s.h * 0.02) return s.dx > 0 ? 1 : -1;
  return them && them[0] > 0 ? -1 : 1;
}

/** Thunder: hit down hard, then up off the court and away over the far baseline. */
function thunder(from: V3, s: Swipe, them?: V3): Shot | null {
  const tx = corner(s, them) * 1.4;
  const depth = 3.6;
  const intent: Intent = { kind: "smash", depth, aim: aimTo(from, tx, depth), clearance: 0 };
  // From up high it goes straight down; from low it is driven flat instead.
  const hit = solveShot(from, intent, -1);
  const shot = hit.outcome === "in" ? hit : landIn(from, { ...intent, kind: "drive", clearance: 0.06 });
  if (!shot) return null;
  const flight = shot.segs[0];
  // It comes up faster than it went down, and keeps going.
  const kick = bounce(flight, 1.25, 1.1);
  return { ...shot, kind: "smash", segs: [flight, kick, ...bouncesAfter(kick, 2)] };
}

/** The rocket: flat and fast, deep into a far corner. */
function rocket(from: V3, s: Swipe, them?: V3): Shot | null {
  const tx = corner(s, them) * (COURT.halfW - 0.45);
  const depth = COURT.halfL - 0.55;
  return landIn(from, { kind: "drive", depth, aim: aimTo(from, tx, depth), clearance: 0.07 });
}

/** The ghost drop: just over the net and dead, barely coming up off the court. */
function ghost(from: V3, s: Swipe, them?: V3): Shot | null {
  // Away from the opponent, or where the swipe leans.
  const tx = corner(s, them) * 1.7;
  const depth = 1.25;
  const shot = landIn(from, { kind: "dink", depth, aim: aimTo(from, tx, depth), clearance: 0.12 });
  if (!shot) return null;
  const flight = shot.segs[0];
  const dead = bounce(flight, 0.12, 0.3);
  return { ...shot, segs: [flight, dead, bounce(dead, 0.3, 0.3)] };
}

/** Where the ball passes the net post, outside it and below the top of the net. */
const POST_GAP = 0.45;
const POST_Y = 0.4;

/** Around the post: out wide past the net post, low, then back in to land short in the far court. */
function post(from: V3, s: Swipe): Shot {
  const side = s.dx > 0 ? 1 : -1;
  const by: V3 = [side * (COURT.postX + POST_GAP), POST_Y, 0];
  const land: V3 = [side * (COURT.halfW - 0.55), COURT.ballR, -(COURT.nvz + 1.1)];
  const out: Segment = arc(from, by, Math.max(from[1], POST_Y) + 0.35);
  const back: Segment = arc(by, land, POST_Y + 0.25);
  return {
    kind: "drive",
    segs: [out, back, ...bouncesAfter(back)],
    outcome: "in",
    land,
    landT: out.duration + back.duration,
    flights: 2,
  };
}

/**
 * The power shot struck at `from`. `them` is where the opponent stands, so a ball the swipe
 * does not steer goes away from them. Falls back to the rocket, and that to a safe deep ball,
 * so a power shot always goes in.
 */
export function specialShot(special: Special, from: V3, s: Swipe, them?: V3): Shot {
  const shot =
    special === "post" ? post(from, s) : special === "thunder" ? thunder(from, s, them) : special === "ghost" ? ghost(from, s, them) : rocket(from, s, them);
  return shot ?? rocket(from, s, them) ?? solveShot(from, { kind: "drive", depth: 4.5, aim: 0, clearance: 1.2 }, -1);
}

/** What each power shot is called on screen, and the colour of its trail and impact. */
export const SPECIALS: Record<Special, { name: Text; color: string }> = {
  thunder: { name: { zh: "雷霆殺球", en: "Thunder Smash", ja: "サンダースマッシュ", vi: "Đập sấm sét", es: "Remate Trueno" }, color: "#b98cff" },
  rocket: { name: { zh: "火箭直球", en: "Rocket Drive", ja: "ロケットドライブ", vi: "Drive tên lửa", es: "Drive Cohete" }, color: "#ff7a1f" },
  ghost: { name: { zh: "幽靈吊球", en: "Ghost Dink", ja: "ゴーストディンク", vi: "Dink bóng ma", es: "Dink Fantasma" }, color: "#8fe9ff" },
  post: { name: { zh: "繞柱球", en: "Round the Post", ja: "ポスト回し", vi: "Vòng cột lưới", es: "Alrededor del poste" }, color: "#ffd23f" },
};

/** The colour the timing ring and the meter glow once the meter is full. */
export const CHARGED = GAME.charged;
