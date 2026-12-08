import { COURT } from "./court";
import { contactFor, type Stroke, type Wing } from "./athlete";
import { beatEnd, hitKey, sequence, type Beat, type PlayerKey, type Side } from "./rally";
import { otherTeam, PLAYERS, playerName, sideOf, standOf, targetCourt, type Game, type Team } from "./scoring";
import { arc, at, bounce, endOf, fall, G, type Segment, type V3 } from "./trajectory";

const { halfW, halfL, nvz, ballR: r } = COURT;
/** Where a player waits at the kitchen line, measured from the net. */
const READY = nvz + 0.45;
/** Shots aim this far inside the sidelines. */
const EDGE = halfW - 0.5;
const WIND_UP = 0.6;
/** How fast a player covers the court between shots, in metres per second. */
const RUN = 4.2;

/** How a rally ends: the loser hits into the net or out, or the winner hits a ball nobody reaches. */
export type Ending = "net" | "out" | "winner";

/** What a rally should show. Anything left out is picked at random. `smash` ends a winner with an overhead put-away. */
export type RallyPlan = { winner: Team; ending?: Ending; shots?: number; smash?: boolean };

export type MatchRally = {
  id: number;
  beats: Beat[];
  duration: number;
  /** Ball position before the serve. */
  hold: V3;
  /** Where each of the four players is, and when they hit, by player name. */
  players: Record<string, PlayerKey[]>;
  winner: Team;
  /** Each shot's path from the moment it is hit, so the scene can draw the one in the air. */
  shots: { t: number; points: V3[]; last: boolean }[];
  ending: {
    kind: Ending;
    /** When the rally is decided: the ball hits the net, lands out, or lands for a winner. */
    t: number;
    /** The spot on the court to mark. */
    pos: V3;
    /** The player who hit the last shot. */
    by: string;
    /** True when the serve itself decided the rally. */
    serve: boolean;
    /** True when the winner was an overhead smash. */
    smash: boolean;
    shots: number;
  };
};

/** A small seeded random generator, so a scenario plays the same rally every time. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sideKey = (t: Team): Side => (t === "A" ? "near" : "far");
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);


/** A player's keyframes as the rally is built, and where they go back to between shots. */
type Mover = { team: Team; name: string; home: V3; keys: PlayerKey[] };

const lastKey = (m: Mover) => m.keys[m.keys.length - 1];

function addKey(m: Mover, k: PlayerKey) {
  m.keys.push({ ...k, t: Math.max(k.t, lastKey(m).t + 0.05) });
}

/** Stays put until `from`, then moves to `to`, taking as long as the distance needs. */
function moveTo(m: Mover, from: number, to: V3) {
  const here = lastKey(m).stand;
  const dist = Math.hypot(to[0] - here[0], to[2] - here[2]);
  addKey(m, { t: from, stand: here });
  addKey(m, { t: from + 0.4 + dist / RUN, stand: to });
}

type Kind = "serve" | "deep" | "drop" | "dink" | "drive" | "popup";

/**
 * Builds a doubles rally from the current score: the server serves to the diagonal
 * receiver, the ball goes back and forth, and the rally ends the way `plan` asks.
 * Players follow the usual pattern: the receiving team comes to the kitchen line
 * after the return, and the serving team after its third shot drop.
 */
export function buildMatchRally(g: Game, plan: RallyPlan, id: number): MatchRally {
  const rand = seeded(id * 7919 + 17);
  const between = (lo: number, hi: number) => lo + (hi - lo) * rand();
  const serving = g.serving;
  const receiving = otherTeam(serving);
  const loser = otherTeam(plan.winner);
  const ending: Ending = plan.ending ?? (rand() < 0.4 ? "winner" : rand() < 0.5 ? "net" : "out");

  // Odd shots are the serving team's. The last shot is the loser's mistake, or the winner's winner.
  const teamOfShot = (i: number) => (i % 2 === 1 ? serving : receiving);
  let n = plan.shots ?? 2 + Math.floor(rand() * 7);
  if (teamOfShot(n) !== (ending === "winner" ? plan.winner : loser)) n += 1;
  // A smash needs a pop-up to hit, and both teams up at the net.
  const smash = ending === "winner" && (plan.smash ?? (n >= 5 && rand() < 0.45));
  if (smash && n < 5) n += 2;

  const movers: Record<string, Mover> = {};
  for (const { team, slot } of PLAYERS) {
    const home = standOf(g, team, slot);
    const name = playerName(team, slot);
    movers[name] = { team, name, home, keys: [{ t: 0, stand: home }] };
  }
  const teamMovers = (t: Team) => Object.values(movers).filter((m) => m.team === t);
  // Partners split the court down the middle, so whoever covers that half takes the ball.
  const coverer = (t: Team, x: number) =>
    teamMovers(t).reduce((a, b) => (Math.abs(b.home[0] - x) < Math.abs(a.home[0] - x) ? b : a));

  const server = movers[playerName(serving, g.server)];
  let hitter = server;
  let contact = contactFor(serving === "A" ? -1 : 1, server.home, "serve", "fore", 0.74);
  /** Whether the ball about to be hit is taken out of the air. */
  let inAir = false;
  const hold = contact;
  let t = WIND_UP;
  const segs: Segment[] = [];
  const shotStarts: { t: number; seg: number }[] = [];
  let end: MatchRally["ending"] | null = null;

  for (let i = 1; i <= n; i++) {
    const team = hitter.team;
    const opp = otherTeam(team);
    const sh = sideOf(team);
    const so = sideOf(opp);

    const last = i === n;
    const kind: Kind | null = last
      ? null
      : i === 1
        ? "serve"
        : i === 2
          ? "deep"
          : i === 3
            ? "drop"
            : smash && i === n - 1
              ? "popup"
              : rand() < 0.62
                ? "dink"
                : "drive";
    // The swing follows the ball: overhead when it is high, a volley out of the air,
    // a soft lift for drops and dinks, a full drive otherwise.
    const nearNet = Math.abs(contact[2]) < nvz + 0.9 && contact[1] < 0.7;
    const stroke: Stroke =
      i === 1
        ? "serve"
        : contact[1] > 1.75
          ? "smash"
          : inAir
            ? "volley"
            : kind === "dink" || kind === "drop" || kind === "popup" || (last && nearNet)
              ? "dink"
              : "drive";
    const wing: Wing = stroke === "serve" || stroke === "smash" || rand() < 0.65 ? "fore" : "back";

    // Get set a moment before the ball arrives, then swing.
    if (lastKey(hitter).t < t - 0.9) addKey(hitter, { t: t - 0.9, stand: lastKey(hitter).stand });
    addKey(hitter, hitKey(sideKey(team), t, contact, stroke, wing));
    shotStarts.push({ t, seg: segs.length });

    if (last || !kind) {
      end = finish(i === 1);
      break;
    }

    // The receiver follows the return to the net; the serving team follows its third shot.
    if (i === 2) hitter.home = [hitter.home[0], 0, sh * READY];
    if (i === 3) {
      for (const m of teamMovers(team)) {
        m.home = [m.home[0], 0, sh * READY];
        if (m !== hitter) moveTo(m, t + 0.2, m.home);
      }
    }
    moveTo(hitter, t + 0.25, hitter.home);

    const aimed = teamMovers(opp)[rand() < 0.5 ? 0 : 1];
    const x = clamp(aimed.home[0] + between(-0.7, 0.7), -EDGE, EDGE);
    let land: V3;
    let apex: number;
    if (kind === "serve") {
      const c = targetCourt(g);
      land = [c.x + between(-0.8, 0.8), r, c.z + between(-1.1, 1.1)];
      apex = 2.2;
    } else if (kind === "deep") {
      land = [x, r, so * (halfL - between(0.9, 2.0))];
      apex = 2.6;
    } else if (kind === "drop") {
      land = [x, r, so * between(0.7, 1.6)];
      apex = 2.3;
    } else if (kind === "dink") {
      land = [x, r, so * between(0.6, 1.5)];
      apex = between(1.15, 1.35);
    } else if (kind === "popup") {
      // A defensive ball that floats up and comes down just behind a player at the net.
      land = [clamp(aimed.home[0] + between(-0.3, 0.3), -EDGE, EDGE), r, aimed.home[2] + so * between(1.3, 1.8)];
      apex = between(3.4, 3.9);
    } else {
      land = [x, r, so * (nvz + between(1.2, 2.4))];
      apex = 1.25;
    }
    const flight = arc(contact, land, apex);

    if (kind === "popup") {
      // Taken out of the air on the way down, well above head height.
      let tt = flight.v0[1] / G;
      while (tt < flight.duration && at(flight, tt)[1] > 2.4) tt += 0.01;
      segs.push({ ...flight, duration: tt });
      contact = at(flight, tt);
      t += tt;
      inAir = true;
      hitter = coverer(opp, contact[0]);
      continue;
    }

    // A hard ball at players on the kitchen line is volleyed; anything else bounces first.
    const volleyAt = (so * (nvz + 0.1) - contact[2]) / flight.v0[2];
    const volleyY = volleyAt > 0 && volleyAt < flight.duration ? at(flight, volleyAt)[1] : -1;
    let next: V3;
    if (kind === "drive" && volleyY > 0.45 && volleyY < 1.6) {
      segs.push({ ...flight, duration: volleyAt });
      next = at(flight, volleyAt);
      t += volleyAt;
      inAir = true;
    } else {
      const up = bounce(flight, 0.6, 0.55, kind === "dink" || kind === "drop" ? 0.32 : 0.42);
      segs.push(flight, up);
      next = endOf(up);
      t += flight.duration + up.duration;
      inAir = false;
    }
    hitter = coverer(opp, next[0]);
    contact = next;
  }

  /** The last shot, hit by `hitter` at `contact` at time `t`. */
  function finish(serve: boolean): MatchRally["ending"] {
    const team = hitter.team;
    const opp = otherTeam(team);
    const sh = sideOf(team);
    const so = sideOf(opp);
    const base = { kind: ending, by: hitter.name, serve, shots: n, smash: false };

    if (ending === "net") {
      const x = clamp(contact[0] * 0.6 + between(-0.8, 0.8), -EDGE, EDGE);
      const onNet: V3 = [x, between(0.4, 0.7), sh * 0.04];
      const shot = arc(contact, onNet, Math.max(contact[1], onNet[1]) + (serve ? 0.5 : 0.35));
      // The net stops it dead, and it drops on the hitter's side.
      segs.push(shot, fall(onNet, [shot.v0[0] * 0.1, 0, sh * 0.6]));
      return { ...base, t: t + shot.duration, pos: [x, 0, sh * 0.35] };
    }

    if (ending === "out") {
      let land: V3;
      if (serve) land = [targetCourt(g).x + between(-0.8, 0.8), r, so * (halfL + between(0.5, 1.2))];
      else if (rand() < 0.6) land = [clamp(contact[0] * 0.3 + between(-1.5, 1.5), -EDGE, EDGE), r, so * (halfL + between(0.5, 1.4))];
      else land = [(rand() < 0.5 ? -1 : 1) * (halfW + between(0.5, 1.1)), r, so * between(nvz + 1, halfL - 1.5)];
      const shot = arc(contact, land, serve ? 2.6 : between(2.3, 3.0));
      segs.push(shot, bounce(shot, 0.55, 0.6));
      return { ...base, t: t + shot.duration, pos: [land[0], 0, land[2]] };
    }

    const defenders = teamMovers(opp);
    const gapFrom = (cand: V3) => Math.min(...defenders.map((m) => Math.hypot(m.home[0] - cand[0], m.home[2] - cand[2])));

    if (smash) {
      // Hit hard and steeply down, into the widest gap in front of the opponents.
      let land: V3 = [0, r, so * (nvz + 1)];
      let best = -1;
      for (let k = 0; k < 8; k++) {
        const cand: V3 = [between(-EDGE, EDGE), r, so * between(nvz + 0.4, nvz + 2.6)];
        if (gapFrom(cand) > best) {
          best = gapFrom(cand);
          land = cand;
        }
      }
      const T = 0.42;
      const v0: V3 = [(land[0] - contact[0]) / T, (land[1] - contact[1] + 0.5 * G * T * T) / T, (land[2] - contact[2]) / T];
      const shot: Segment = { p0: contact, v0, duration: T };
      const first = bounce(shot, 0.6, 0.65);
      segs.push(shot, first, bounce(first, 0.5, 0.6));
      const chaser = coverer(opp, land[0]);
      const from = lastKey(chaser).stand;
      moveTo(chaser, t + 0.05, [from[0] + (land[0] - from[0]) * 0.3, 0, from[2] + (land[2] - from[2]) * 0.3]);
      return { ...base, smash: true, t: t + T, pos: [land[0], 0, land[2]] };
    }

    // A winner goes where nobody is: deep over players at the net, short in front of players at the back.
    const atNet = Math.abs(defenders[0].home[2]) < nvz + 1;
    let land: V3 = [0, r, so * halfL * 0.5];
    if (serve) {
      const c = targetCourt(g);
      land = [c.x + (rand() < 0.5 ? -1 : 1) * (c.w / 2 - 0.45), r, c.z + so * (c.d / 2 - 0.5)];
    } else {
      let best = -1;
      for (let k = 0; k < 8; k++) {
        const z = atNet ? between(halfL - 2.5, halfL - 0.6) : between(nvz + 0.6, nvz + 3);
        const cand: V3 = [between(-EDGE, EDGE), r, so * z];
        const gap = gapFrom(cand);
        if (gap > best) {
          best = gap;
          land = cand;
        }
      }
    }
    const shot = arc(contact, land, serve ? 2.3 : atNet ? 4.2 : 1.6);
    const first = bounce(shot, 0.55, 0.6);
    segs.push(shot, first, bounce(first, 0.45, 0.6));
    // The nearest defender chases it but cannot get there.
    const chaser = coverer(opp, land[0]);
    const from = lastKey(chaser).stand;
    moveTo(chaser, t + 0.1, [from[0] + (land[0] - from[0]) * 0.55, 0, from[2] + (land[2] - from[2]) * 0.55]);
    return { ...base, t: t + shot.duration, pos: [land[0], 0, land[2]] };
  }

  const beats = sequence(WIND_UP, segs);
  const shots = shotStarts.map((s, i) => {
    const until = shotStarts[i + 1]?.seg ?? segs.length;
    const points = segs.slice(s.seg, until).flatMap((seg) => Array.from({ length: 17 }, (_, k) => at(seg, (seg.duration * k) / 16)));
    return { t: s.t, points, last: i === shotStarts.length - 1 };
  });

  return {
    id,
    beats,
    duration: beatEnd(beats[beats.length - 1]) + 0.6,
    hold,
    players: Object.fromEntries(Object.values(movers).map((m) => [m.name, m.keys])),
    winner: plan.winner,
    shots,
    ending: end!,
  };
}
