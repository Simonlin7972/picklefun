import type { Text } from "@/lib/i18n";
import { COURT, netHeight } from "../court";
import { arc, bounce, type Segment, type V3 } from "../trajectory";
import { ballOn, bouncesAfter, CENTRE_PULL, SMASH_HEIGHT, solveShot, TAP, type Intent, type Shot, type Swipe } from "./shot";
import { GAME } from "../tokens";

/**
 * Finger Pickle's power shots. Returns build a meter; once it is full the next ball you hit
 * becomes a power shot, one the opponent can almost never get back. Which one depends first on
 * where you are when you hit it, then on how you swipe:
 *
 * Where you are:
 * - out past the sideline near the kitchen: the Erne, leapt into out of court and volleyed down,
 * - run back after a ball that got past you: the tweener, struck back between your legs,
 *
 * How you swipe:
 * - a zigzag: the phantom split, which turns into three balls in flight, only one of them real,
 * - sideways: around the post, steered outside the net post and back in,
 * - down, a smash: thunder, driven into the court so hard it bounces out of reach,
 * - long and slow, a lob: the meteor, sent sky-high to come down steep in a far corner,
 * - middling and slow, a drop: the blink, which vanishes over the net and comes back elsewhere,
 * - a short flick or a tap, a soft ball: the ghost drop, which dies where it lands,
 * - long and fast, a deep ball: the rocket, flat and fast into a far corner; in doubles your
 *   partner charges in to hit it with you, the team-up.
 *
 * Everything here is from the near player's side, hitting towards -z.
 */
export type Special = "thunder" | "rocket" | "ghost" | "post" | "meteor" | "blink" | "split" | "erne" | "tweener" | "duo";

/** Every power shot, in the order the help lists them. */
export const SPECIAL_IDS: Special[] = ["rocket", "ghost", "thunder", "post", "meteor", "blink", "split", "erne", "tweener", "duo"];

/** Where you are as you hit, which can make a power shot of its own. */
export type Moment = {
  /** Out past the sideline, up by the kitchen. */
  erne?: boolean;
  /** Run back after a ball that got past you, and taking it low. */
  tweener?: boolean;
  /** Playing doubles, with a partner to join in. */
  doubles?: boolean;
};

/** Out past this far inside the sideline, and up within this far of the net past the kitchen line, is an Erne. */
export const ERNE = { out: 0.7, reach: 1.8 };
/**
 * Up at the net, no further back than this past the kitchen line, and lobbed, the ball going at
 * least this high: run back at least this far (m) for a ball taken low enough to go between the legs.
 */
export const TWEENER = { up: 1.6, back: 2, lob: 2.6 };

/**
 * Where you meet the ball, how far back you ran to it from up at the net (0 if you were not up
 * there) and whether it is doubles: what that makes of a power shot.
 */
export function momentOf(contact: V3, ranBack: number, doubles: boolean): Moment {
  return {
    erne: Math.abs(contact[0]) >= COURT.halfW - ERNE.out && Math.abs(contact[2]) <= COURT.nvz + ERNE.reach,
    tweener: ranBack >= TWEENER.back && contact[1] < SMASH_HEIGHT,
    doubles,
  };
}

/** A zigzag turns back across at least this many times, each leg this far across (a share of the screen height). */
const ZIGZAG = { turns: 2, leg: 0.06 };

/** Whether the finger zigzagged: went across, back, and across again. */
export function zigzag(s: Swipe): boolean {
  const path = s.path;
  if (!path || path.length < 4) return false;
  const leg = ZIGZAG.leg * s.h;
  let dir = 0;
  let far = path[0][0];
  let turns = 0;
  for (const [x] of path) {
    if (dir === 0) {
      if (Math.abs(x - far) >= leg) {
        dir = Math.sign(x - far);
        far = x;
      }
    } else if ((x - far) * dir > 0) far = x;
    else if (Math.abs(x - far) >= leg) {
      turns += 1;
      dir = -dir;
      far = x;
    }
  }
  return turns >= ZIGZAG.turns;
}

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

/** Which power shot a swipe asks for, given the ordinary shot it would have been and where you are. */
export function specialFor(s: Swipe, intent: Intent, at: Moment = {}): Special {
  if (zigzag(s)) return "split";
  if (at.erne) return "erne";
  if (at.tweener) return "tweener";
  const len = Math.hypot(s.dx, s.dy) / s.h;
  if (len >= TAP && Math.abs(s.dx) > Math.abs(s.dy) * SIDEWAYS) return "post";
  if (intent.kind === "smash") return "thunder";
  if (intent.kind === "lob") return "meteor";
  if (intent.kind === "drop") return "blink";
  if (intent.kind === "block" || intent.kind === "dink" || intent.depth < 3.2) return "ghost";
  return at.doubles ? "duo" : "rocket";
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

/** How high the meteor goes, in metres. */
const METEOR_APEX = 6.2;

/** The meteor: sky-high, then down steep and dead into a far corner. */
function meteor(from: V3, s: Swipe, them?: V3): Shot {
  const land: V3 = [corner(s, them) * (COURT.halfW - 0.5), COURT.ballR, -(COURT.halfL - 0.7)];
  const flight = arc(from, land, METEOR_APEX);
  const dead = bounce(flight, 0.3, 0.45);
  return { kind: "drive", segs: [flight, dead, ...bouncesAfter(dead, 2)], outcome: "in", land, landT: flight.duration };
}

/**
 * The blink: a soft ball floated over the net towards one side, gone just past it, and back a
 * moment's flight away on the other side, from where it drops deep into a corner.
 */
function blink(from: V3, s: Swipe, them?: V3): Shot {
  const side = corner(s, them);
  const gone: V3 = [-side * 0.9, 1.25, -1.1];
  const back: V3 = [side * 1.5, 1.25, -1.9];
  const land: V3 = [side * (COURT.halfW - 0.6), COURT.ballR, -(COURT.halfL - 1.4)];
  const out = arc(from, gone, Math.max(from[1], gone[1]) + 0.55);
  const drop = arc(back, land, 1.6);
  return {
    kind: "drop",
    segs: [out, drop, ...bouncesAfter(drop)],
    outcome: "in",
    land,
    landT: out.duration + drop.duration,
    flights: 2,
    warp: { t: out.duration, from: gone, to: back },
  };
}

/** When the phantom split happens, seconds after it is struck, at most, and its share of the flight at most. */
const SPLIT_AT = { seconds: 0.3, share: 0.4 };

/** The phantom split: a rocket that turns into three balls, the real one and two that land nowhere. */
function split(from: V3, s: Swipe, them?: V3): Shot | null {
  const real = rocket(from, s, them);
  if (!real) return null;
  const at = Math.min(SPLIT_AT.seconds, real.segs[0].duration * SPLIT_AT.share);
  const p = ballOn(real, at);
  const side = Math.sign(real.land[0]) || 1;
  const decoys = [
    [-side * (COURT.halfW - 0.45), COURT.ballR, -(COURT.halfL - 0.55)],
    [0, COURT.ballR, -(COURT.nvz + 1.2)],
  ].map((to) => {
    const seg = arc(p, to as V3, Math.max(p[1], netHeight(0)) + 0.5);
    return { at, segs: [seg, ...bouncesAfter(seg, 1)] };
  });
  return { ...real, decoys };
}

/** The Erne: leapt into from out past the sideline, volleyed down hard across into the far kitchen corner. */
function erne(from: V3, s: Swipe, them?: V3): Shot | null {
  const out = Math.sign(from[0]) || 1;
  const depth = COURT.nvz + 0.5;
  const shot = landIn(from, { kind: "drive", depth, aim: aimTo(from, -out * (COURT.halfW - 0.5), depth), clearance: 0.05 });
  if (!shot) return rocket(from, s, them);
  const flight = shot.segs[0];
  const kick = bounce(flight, 1.05, 1.1);
  return { ...shot, segs: [flight, kick, ...bouncesAfter(kick, 2)] };
}

/** The tweener: from low behind you, a looping ball back over the net and deep into a corner. */
function tweener(from: V3, s: Swipe, them?: V3): Shot {
  const land: V3 = [corner(s, them) * (COURT.halfW - 0.6), COURT.ballR, -(COURT.halfL - 1.0)];
  const flight = arc(from, land, Math.max(3.4, from[1] + 2));
  return { kind: "drive", segs: [flight, ...bouncesAfter(flight)], outcome: "in", land, landT: flight.duration };
}

/** The team-up: the two of you hit it together, flatter and harder than a rocket, and it skids away off the court. */
function duo(from: V3, s: Swipe, them?: V3): Shot | null {
  const tx = corner(s, them) * (COURT.halfW - 0.45);
  const depth = COURT.halfL - 0.5;
  const shot = landIn(from, { kind: "drive", depth, aim: aimTo(from, tx, depth), clearance: 0.03 });
  if (!shot) return null;
  const flight = shot.segs[0];
  const skid = bounce(flight, 0.9, 1.15);
  return { ...shot, segs: [flight, skid, ...bouncesAfter(skid, 2)] };
}

const SHOTS: Record<Special, (from: V3, s: Swipe, them?: V3) => Shot | null> = {
  thunder,
  rocket,
  ghost,
  post,
  meteor,
  blink,
  split,
  erne,
  tweener,
  duo,
};

/**
 * The power shot struck at `from`. `them` is where the opponent stands, so a ball the swipe
 * does not steer goes away from them. Falls back to the rocket, and that to a safe deep ball,
 * so a power shot always goes in.
 */
export function specialShot(special: Special, from: V3, s: Swipe, them?: V3): Shot {
  return SHOTS[special](from, s, them) ?? rocket(from, s, them) ?? solveShot(from, { kind: "drive", depth: 4.5, aim: 0, clearance: 1.2 }, -1);
}

/**
 * What each power shot is called on screen, and the colour of its trail and impact; the team-up
 * has a second colour, one for each of you.
 */
export const SPECIALS: Record<Special, { name: Text; color: string; color2?: string }> = {
  thunder: { name: { zh: "雷霆殺球", en: "Thunder Smash", ja: "サンダースマッシュ", vi: "Đập sấm sét", es: "Remate Trueno", ko: "썬더 스매시" }, color: "#b98cff" },
  rocket: { name: { zh: "火箭直球", en: "Rocket Drive", ja: "ロケットドライブ", vi: "Drive tên lửa", es: "Drive Cohete", ko: "로켓 드라이브" }, color: "#ff7a1f" },
  ghost: { name: { zh: "幽靈吊球", en: "Ghost Dink", ja: "ゴーストディンク", vi: "Dink bóng ma", es: "Dink Fantasma", ko: "고스트 딩크" }, color: "#8fe9ff" },
  post: { name: { zh: "繞柱球", en: "Round the Post", ja: "ポスト回し", vi: "Vòng cột lưới", es: "Alrededor del poste", ko: "라운드 더 포스트" }, color: "#ffd23f" },
  meteor: { name: { zh: "流星高吊", en: "Meteor Lob", ja: "メテオロブ", vi: "Lob sao băng", es: "Globo Meteoro", ko: "메테오 로브" }, color: "#ff3d5a" },
  blink: { name: { zh: "閃現切球", en: "Blink Slice", ja: "ブリンクスライス", vi: "Cắt bóng dịch chuyển", es: "Corte Destello", ko: "블링크 슬라이스" }, color: "#ff5cd6" },
  split: { name: { zh: "分身球", en: "Phantom Split", ja: "分身ショット", vi: "Bóng phân thân", es: "Bola Fantasma", ko: "분신 샷" }, color: "#d6e2ff" },
  erne: { name: { zh: "Erne 飛撲", en: "Flying Erne", ja: "フライングアーニー", vi: "Erne bay người", es: "Erne Volador", ko: "플라잉 어니" }, color: "#00e0a4" },
  tweener: { name: { zh: "胯下回擊", en: "Tweener", ja: "股抜きショット", vi: "Đánh qua háng", es: "Entre Piernas", ko: "트위너" }, color: "#5b8cff" },
  duo: { name: { zh: "雙打合體技", en: "Team-Up Strike", ja: "合体ショット", vi: "Cú đánh hợp thể", es: "Golpe en Equipo", ko: "합체 샷" }, color: "#ffe066", color2: "#ff5cd6" },
};

/** The colour the timing ring and the meter glow once the meter is full. */
export const CHARGED = GAME.charged;
