/**
 * Taking turns on one court for a group of 4 to 16 (docs/rotation-plan.md, rule B):
 *
 * - The winning pair stays on; the losers go to the back of the queue.
 * - A pair that wins twice in a row comes off too: losers queue first, the winners behind them.
 * - Those coming on are the front of the queue. They are paired so no one has the partner they
 *   just had; when two come on as such a pair, the second swaps with the next in line who sat
 *   out the last game (never someone who just played, so no one is on for three in a row).
 * - The pair coming on serves first. A game that was stopped counts for no one: both pairs queue.
 *
 * The next lineup is never stored. It is worked out from the queue and the pair holding the
 * court, so a match that was started and dropped before its first rally changes nothing.
 */
import type { Team } from "./scoring";
import type { WinAt } from "./scoreboard";

export type Pair = [string, string];

export type Player = {
  id: string;
  name: string;
  /** Went home: kept for the night's results, never put on court again. */
  left: boolean;
};

export type RotationGame = { matchId: string; A: Pair; B: Pair; winner: Team | null };

export type Session = {
  id: string;
  startedAt: string;
  players: Player[];
  /** Player ids waiting to play, front of the queue first. Holders are not in it. */
  waiting: string[];
  /** Waiting players sitting out for now; they keep their place in the queue. */
  resting: string[];
  /** The pair that won the last game and stays on, with how many games in a row it has won. */
  holder: { pair: Pair; streak: number } | null;
  /** Each player's partner in their last game. */
  lastPartner: Record<string, string>;
  games: RotationGame[];
  /** The game being played now, as the lineup it started with. */
  playing: { matchId: string; A: Pair; B: Pair } | null;
  /** A next lineup set by hand with swap(); used as long as everyone in it is still free. */
  manual?: Lineup | null;
  winAt: WinAt;
};

export type Lineup = {
  /** Team A is the pair that stays on, when there is one. */
  A: Pair;
  B: Pair;
  firstServing: Team;
  /** Games in a row team A has won coming into this one; 0 when both pairs are coming on. */
  streak: number;
};

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 16;
/** A pair that wins this many games in a row comes off. */
export const WIN_STREAK_CAP = 2;

export function startSession(names: string[], winAt: WinAt, id: string, now: string): Session {
  const players = names.map((name, i) => ({ id: `p${i + 1}`, name, left: false }));
  return {
    id,
    startedAt: now,
    players,
    waiting: players.map((p) => p.id),
    resting: [],
    holder: null,
    lastPartner: {},
    games: [],
    playing: null,
    winAt,
  };
}

const samePair = (p: Pair, q: Pair) => p.includes(q[0]) && p.includes(q[1]);
const repeat = (s: Session, p: Pair) => s.lastPartner[p[0]] === p[1];

/** Who plays next, or null when too few players are free. */
export function lineup(s: Session): Lineup | null {
  const free = s.waiting.filter((id) => !s.resting.includes(id));
  const m = s.manual;
  if (m) {
    const comingOn = s.holder ? m.B : [...m.A, ...m.B];
    const holderKept = s.holder ? samePair(s.holder.pair, m.A) : true;
    if (holderKept && comingOn.every((id) => free.includes(id))) return { ...m, streak: s.holder?.streak ?? 0 };
  }
  if (s.holder) {
    if (free.length < 2) return null;
    let pair: Pair = [free[0], free[1]];
    if (repeat(s, pair)) {
      // Swap the second for the next in line who sat out the last game, so no one plays three in a row.
      const justPlayed = new Set(s.games.length ? [...s.games.at(-1)!.A, ...s.games.at(-1)!.B] : []);
      const swap = free.slice(2).find((id) => !justPlayed.has(id) && s.lastPartner[free[0]] !== id);
      if (swap) pair = [free[0], swap];
    }
    return { A: s.holder.pair, B: pair, firstServing: "B", streak: s.holder.streak };
  }
  if (free.length < 4) return null;
  // The four at the front come on; of the three ways to pair them, the first with no repeat partner.
  const [a, b, c, d] = free;
  const options: [Pair, Pair][] = [
    [[a, b], [c, d]],
    [[a, c], [b, d]],
    [[a, d], [b, c]],
  ];
  const [A, B] = options.find(([p, q]) => !repeat(s, p) && !repeat(s, q)) ?? options[0];
  return { A, B, firstServing: "A", streak: 0 };
}

/**
 * Swaps two waiting players, in the queue and in the next lineup, and keeps that lineup as set.
 * The pair staying on cannot be swapped: they won their place.
 */
export function swap(s: Session, a: string, b: string): Session {
  const movable = (id: string) => s.waiting.includes(id) && !s.resting.includes(id);
  if (a === b || !movable(a) || !movable(b)) return s;
  const flip = (id: string) => (id === a ? b : id === b ? a : id);
  const waiting = s.waiting.map(flip);
  const l = lineup(s);
  const manual = l ? { ...l, A: l.A.map(flip) as Pair, B: l.B.map(flip) as Pair } : null;
  return { ...s, waiting, manual };
}

export function begin(s: Session, matchId: string, l: Lineup): Session {
  return { ...s, playing: { matchId, A: l.A, B: l.B } };
}


/** Files the game that was being played: `winner` is null when it was stopped. */
export function record(s: Session, winner: Team | null): Session {
  if (!s.playing) return s;
  const { matchId, A, B } = s.playing;
  const onCourt = [...A, ...B];
  let waiting = s.waiting.filter((id) => !onCourt.includes(id));
  let holder: Session["holder"] = null;

  if (!winner) {
    waiting = [...waiting, ...B, ...A];
  } else {
    const won = winner === "A" ? A : B;
    const lost = winner === "A" ? B : A;
    const streak = s.holder && samePair(s.holder.pair, won) ? s.holder.streak + 1 : 1;
    if (streak >= WIN_STREAK_CAP) {
      waiting = [...waiting, ...lost, ...won];
    } else {
      waiting = [...waiting, ...lost];
      holder = { pair: won, streak };
    }
  }

  // Someone who left during the game goes home now instead of queueing.
  const gone = new Set(s.players.filter((p) => p.left).map((p) => p.id));
  if (holder && holder.pair.some((id) => gone.has(id))) {
    const stays = holder.pair.filter((id) => !gone.has(id));
    waiting = [...stays, ...waiting];
    holder = null;
  }
  waiting = waiting.filter((id) => !gone.has(id));

  return {
    ...s,
    waiting,
    holder,
    lastPartner: { ...s.lastPartner, [A[0]]: A[1], [A[1]]: A[0], [B[0]]: B[1], [B[1]]: B[0] },
    games: [...s.games, { matchId, A, B, winner }],
    playing: null,
    manual: null,
  };
}

export function addPlayer(s: Session, name: string): Session {
  const id = `p${s.players.length + 1}`;
  return { ...s, players: [...s.players, { id, name, left: false }], waiting: [...s.waiting, id] };
}

/** Someone goes home. A holder's partner goes to the front of the queue; someone playing now leaves after this game. */
export function removePlayer(s: Session, id: string): Session {
  const players = s.players.map((p) => (p.id === id ? { ...p, left: true } : p));
  const resting = s.resting.filter((x) => x !== id);
  const playingNow = s.playing && [...s.playing.A, ...s.playing.B].includes(id);
  if (playingNow) return { ...s, players, resting };
  let waiting = s.waiting.filter((x) => x !== id);
  let holder = s.holder;
  if (holder?.pair.includes(id)) {
    waiting = [...holder.pair.filter((x) => x !== id), ...waiting];
    holder = null;
  }
  return { ...s, players, resting, waiting, holder };
}

/** Sits a waiting player out until they come back, keeping their place in the queue. */
export function toggleRest(s: Session, id: string): Session {
  if (!s.waiting.includes(id)) return s;
  const resting = s.resting.includes(id) ? s.resting.filter((x) => x !== id) : [...s.resting, id];
  return { ...s, resting };
}

export type PlayerStats = { id: string; name: string; left: boolean; played: number; won: number };

export function stats(s: Session): PlayerStats[] {
  return s.players.map((p) => {
    const mine = s.games.filter((g) => g.A.includes(p.id) || g.B.includes(p.id));
    const won = mine.filter((g) => g.winner && g[g.winner].includes(p.id)).length;
    return { id: p.id, name: p.name, left: p.left, played: mine.length, won };
  });
}

/** Splits typed names on new lines, commas or 、, drops blanks, and numbers repeats so each name is unique. */
export function parseNames(text: string, clean: (name: string) => string): string[] {
  const seen = new Map<string, number>();
  return text
    .split(/[\n,，、]+/)
    .map((n) => clean(n))
    .filter(Boolean)
    .map((n) => {
      const count = (seen.get(n) ?? 0) + 1;
      seen.set(n, count);
      return count === 1 ? n : `${n} ${count}`;
    });
}

// ---------------------------------------------------------------------------
// Saving on this phone, apart from the matches

const KEY = "picklefun-rotation";
const SCHEMA_VERSION = 1;

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data?.schemaVersion !== SCHEMA_VERSION) return null;
    const s = data.session as Session;
    const ok = s && Array.isArray(s.players) && Array.isArray(s.waiting) && Array.isArray(s.resting) && Array.isArray(s.games) && (s.winAt === 11 || s.winAt === 7);
    return ok ? s : null;
  } catch {
    return null;
  }
}

/** Writes the night, or clears it with null. Returns false when the browser refused. */
export function saveSession(s: Session | null): boolean {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, session: s }));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
