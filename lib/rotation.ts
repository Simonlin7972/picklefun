/**
 * Taking turns for a group, in one of two ways.
 *
 * Mixer (docs/open-play-plan.md §3.1), on 1 to 4 courts: whenever a court is free, the four who
 * have played least come on, preferring partners they have not had and then opponents they have
 * not faced, so a group that does not know each other gets to play with everyone.
 *
 * Winner stays, on one court (docs/rotation-plan.md, rule B):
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
  /** Mixer: games counted as played before they arrived, so a latecomer is not put on for game after game. */
  base?: number;
  /** How well they play, when someone said; counted as average otherwise. */
  level?: Level;
};

/** 1 new to the game, 2 average, 3 strong. */
export type Level = 1 | 2 | 3;
export const DEFAULT_LEVEL: Level = 2;

export type Mode = "winnerStays" | "mixer";

export type RotationGame = { matchId: string; A: Pair; B: Pair; winner: Team | null; court?: number };

/** A game going on now. `scored` when this phone keeps its score, as the match with the same id. */
export type CourtGame = { matchId: string; court: number; A: Pair; B: Pair; scored: boolean };

export type Session = {
  id: string;
  startedAt: string;
  players: Player[];
  mode: Mode;
  /** Courts in use; always 1 for winner stays. */
  courts: number;
  /**
   * Winner stays: player ids waiting to play, front of the queue first. Holders are not in it.
   * Mixer: everyone still here, in the order they arrived.
   */
  waiting: string[];
  /** Waiting players sitting out for now; they keep their place in the queue. */
  resting: string[];
  /** The pair that won the last game and stays on, with how many games in a row it has won. */
  holder: { pair: Pair; streak: number } | null;
  /** Each player's partner in their last game. */
  lastPartner: Record<string, string>;
  games: RotationGame[];
  /** The games being played now, as the lineups they started with. */
  onCourt: CourtGame[];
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
  /** Mixer: how many of the two pairs have partnered before tonight. */
  repeats?: number;
};

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 24;
export const MAX_COURTS = 4;
/** A pair that wins this many games in a row comes off. */
export const WIN_STREAK_CAP = 2;

export function startSession(
  names: string[],
  winAt: WinAt,
  id: string,
  now: string,
  how: { mode?: Mode; courts?: number; levels?: Record<string, Level> } = {},
): Session {
  const players: Player[] = names.map((name, i) => {
    const level = how.levels?.[name];
    return { id: `p${i + 1}`, name, left: false, ...(level ? { level } : {}) };
  });
  const mode = how.mode ?? "winnerStays";
  return {
    id,
    startedAt: now,
    mode,
    courts: mode === "mixer" ? Math.min(Math.max(how.courts ?? 1, 1), MAX_COURTS) : 1,
    players,
    waiting: players.map((p) => p.id),
    resting: [],
    holder: null,
    lastPartner: {},
    games: [],
    onCourt: [],
    winAt,
  };
}

const samePair = (p: Pair, q: Pair) => p.includes(q[0]) && p.includes(q[1]);

/**
 * What levels cost a game: a new player and a strong one in the same game most, any spread a
 * little, and two pairs of unequal strength in between. Weighed against a repeated partner (100)
 * and opponent (10), so a mixer still mixes, and never against who has played least.
 */
const LEVEL_SPREAD = 15;
const LEVEL_GAP = 25;
function levelCost(level: (id: string) => Level, A: Pair, B: Pair): number {
  const all = [...A, ...B].map(level);
  const spread = Math.max(...all) - Math.min(...all);
  const gap = Math.abs(level(A[0]) + level(A[1]) - level(B[0]) - level(B[1]));
  return LEVEL_SPREAD * spread * spread + LEVEL_GAP * gap;
}
const levelIn = (s: Session) => {
  const by = new Map(s.players.map((p) => [p.id, p.level ?? DEFAULT_LEVEL]));
  return (id: string) => by.get(id) ?? DEFAULT_LEVEL;
};
const repeat = (s: Session, p: Pair) => s.lastPartner[p[0]] === p[1];

const onCourtIds = (s: Session) => new Set(s.onCourt.flatMap((g) => [...g.A, ...g.B]));

/** Players who could go on now: here, not resting, not playing. */
function available(s: Session): string[] {
  const busy = onCourtIds(s);
  return s.waiting.filter((id) => !s.resting.includes(id) && !busy.has(id));
}

/** The lowest numbered court with no game on it, or null when all are in use. */
export function freeCourt(s: Session): number | null {
  for (let c = 1; c <= s.courts; c++) if (!s.onCourt.some((g) => g.court === c)) return c;
  return null;
}

/**
 * Who plays next, or null when too few players are free. For the mixer this is worked out even
 * while every court is busy, so the next four can get ready.
 */
export function lineup(s: Session): Lineup | null {
  const free = s.mode === "mixer" ? available(s) : s.waiting.filter((id) => !s.resting.includes(id));
  if (s.mode !== "mixer" && s.onCourt.length) return null;
  const m = s.manual;
  if (m) {
    const comingOn = s.holder ? m.B : [...m.A, ...m.B];
    const holderKept = s.holder ? samePair(s.holder.pair, m.A) : true;
    if (holderKept && comingOn.every((id) => free.includes(id))) return { ...m, streak: s.holder?.streak ?? 0 };
  }
  if (s.mode === "mixer") return mixerLineup(s, free);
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
  // Of the ways to pair them with no repeat partner, the one with the most even teams.
  const level = levelIn(s);
  const fresh = options.filter(([p, q]) => !repeat(s, p) && !repeat(s, q));
  const [A, B] = (fresh.length ? fresh : options).reduce((best, o) => (levelCost(level, ...o) < levelCost(level, ...best) ? o : best));
  return { A, B, firstServing: "A", streak: 0 };
}

type Tally = { played: Map<string, number>; last: Map<string, number>; partners: Map<string, number>; opponents: Map<string, number> };

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

/** Games played (finished or going on), when each player last went on, and who has played with and against whom. */
function tally(s: Session): Tally {
  const t: Tally = { played: new Map(), last: new Map(), partners: new Map(), opponents: new Map() };
  for (const p of s.players) t.played.set(p.id, p.base ?? 0);
  [...s.games, ...s.onCourt].forEach((g, i) => {
    for (const id of [...g.A, ...g.B]) {
      bump(t.played, id);
      t.last.set(id, i);
    }
    bump(t.partners, pairKey(...g.A));
    bump(t.partners, pairKey(...g.B));
    for (const x of g.A) for (const y of g.B) bump(t.opponents, pairKey(x, y));
  });
  return t;
}

/**
 * The mixer's next four: those who have played least (then waited longest) come on. Among them,
 * and the three ways to pair them, a repeated partner costs most, then a repeated opponent.
 */
function mixerLineup(s: Session, free: string[]): Lineup | null {
  if (free.length < 4) return null;
  const t = tally(s);
  const played = (id: string) => t.played.get(id) ?? 0;
  const last = (id: string) => t.last.get(id) ?? -1;
  const sorted = free
    .map((id, arrival) => ({ id, arrival }))
    .sort((x, y) => played(x.id) - played(y.id) || last(x.id) - last(y.id) || x.arrival - y.arrival)
    .map((x) => x.id);
  // No one sits out much longer than they have to: with P people for c courts, (P − 4c) / 4 rounds, plus one
  // round of slack, since a cap that tight sends the same two foursomes on in turn and no one mixes.
  const started = s.games.length + s.onCourt.length;
  const here = s.players.filter((p) => !p.left && !s.resting.includes(p.id)).length;
  const longest = (Math.max(0, Math.ceil((here - 4 * s.courts) / 4)) + 1) * s.courts;
  const must = sorted.filter((id) => started - 1 - last(id) >= longest).slice(0, 4);
  const pool = [...new Set([...must, ...sorted.slice(0, 10)])];
  const level = levelIn(s);
  let best: { cost: number; A: Pair; B: Pair; repeats: number } | null = null;
  for (let i = 0; i < pool.length; i++)
    for (let j = i + 1; j < pool.length; j++)
      for (let k = j + 1; k < pool.length; k++)
        for (let l = k + 1; l < pool.length; l++) {
          const [a, b, c, d] = [pool[i], pool[j], pool[k], pool[l]];
          if (must.some((id) => id !== a && id !== b && id !== c && id !== d)) continue;
          const fairness = (played(a) + played(b) + played(c) + played(d)) * 10_000 + i + j + k + l;
          const options: [Pair, Pair][] = [
            [[a, b], [c, d]],
            [[a, c], [b, d]],
            [[a, d], [b, c]],
          ];
          for (const [A, B] of options) {
            const repeats = (t.partners.has(pairKey(...A)) ? 1 : 0) + (t.partners.has(pairKey(...B)) ? 1 : 0);
            let cost = fairness + 100 * ((t.partners.get(pairKey(...A)) ?? 0) + (t.partners.get(pairKey(...B)) ?? 0));
            for (const x of A) for (const y of B) cost += 10 * (t.opponents.get(pairKey(x, y)) ?? 0);
            cost += levelCost(level, A, B);
            if (!best || cost < best.cost) best = { cost, A, B, repeats };
          }
        }
  return best && { A: best.A, B: best.B, firstServing: "A", streak: 0, repeats: best.repeats };
}

/**
 * Mixer only: the games after the next one, as they would go if the games on court now finish
 * first and no one arrives, leaves or rests. It changes as soon as any of that happens.
 */
export function upcoming(s: Session, count: number): Lineup[] {
  if (s.mode !== "mixer") return [];
  const first = lineup(s);
  if (!first) return [];
  let t = begin(s, "upcoming-0", first, { court: 0, scored: false });
  for (const g of t.onCourt) t = record(t, null, g.matchId);
  const out: Lineup[] = [];
  for (let i = 1; i <= count; i++) {
    const l = lineup(t);
    if (!l) break;
    out.push(l);
    t = record(begin(t, `upcoming-${i}`, l, { court: 0, scored: false }), null, `upcoming-${i}`);
  }
  return out;
}

/**
 * Swaps two waiting players, in the queue and in the next lineup, and keeps that lineup as set.
 * The pair staying on cannot be swapped: they won their place. No one playing now can be swapped.
 */
export function swap(s: Session, a: string, b: string): Session {
  const free = available(s);
  const movable = (id: string) => free.includes(id);
  if (a === b || !movable(a) || !movable(b)) return s;
  const flip = (id: string) => (id === a ? b : id === b ? a : id);
  const waiting = s.waiting.map(flip);
  const l = lineup(s);
  const manual = l ? { ...l, A: l.A.map(flip) as Pair, B: l.B.map(flip) as Pair } : null;
  return { ...s, waiting, manual };
}

/** Puts a lineup on a court: the first free one unless `court` says which. Scored on this phone unless `scored` is false. */
export function begin(s: Session, matchId: string, l: Lineup, at: { court?: number; scored?: boolean } = {}): Session {
  const game: CourtGame = { matchId, court: at.court ?? freeCourt(s) ?? 1, A: l.A, B: l.B, scored: at.scored ?? true };
  // A hand-set mixer lineup is used up once it is on court; winner stays keeps it in case the game is dropped.
  return { ...s, onCourt: [...s.onCourt, game], manual: s.mode === "mixer" ? null : s.manual };
}

/** Marks a game on court as scored on this phone, or no longer. */
export function setScored(s: Session, matchId: string, scored: boolean): Session {
  return { ...s, onCourt: s.onCourt.map((g) => (g.matchId === matchId ? { ...g, scored } : g)) };
}

/** Takes a game off court as if it never started: for one dropped before its first rally. */
export function unbegin(s: Session, matchId: string): Session {
  return { ...s, onCourt: s.onCourt.filter((g) => g.matchId !== matchId) };
}

/**
 * Files a game that was being played (the one with `matchId`, or the only one): `winner` is null
 * when it was stopped, or for the mixer when no one said who won.
 */
export function record(s: Session, winner: Team | null, matchId?: string): Session {
  const g = matchId ? s.onCourt.find((x) => x.matchId === matchId) : s.onCourt[0];
  if (!g) return s;
  const { A, B, court } = g;
  const gone = new Set(s.players.filter((p) => p.left).map((p) => p.id));
  const lastPartner = { ...s.lastPartner, [A[0]]: A[1], [A[1]]: A[0], [B[0]]: B[1], [B[1]]: B[0] };
  const filed: RotationGame = { matchId: g.matchId, A, B, winner, court };
  const left = s.onCourt.filter((x) => x !== g);
  if (s.mode === "mixer") {
    return { ...s, waiting: s.waiting.filter((id) => !gone.has(id)), lastPartner, games: [...s.games, filed], onCourt: left };
  }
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
    lastPartner,
    games: [...s.games, filed],
    onCourt: left,
    manual: null,
  };
}

/** Sets how well someone plays, for the games not yet lined up. */
export function setLevel(s: Session, id: string, level: Level): Session {
  return { ...s, players: s.players.map((p) => (p.id === id ? { ...p, level } : p)) };
}

export function addPlayer(s: Session, name: string, level?: Level): Session {
  const id = `p${s.players.length + 1}`;
  let base: number | undefined;
  if (s.mode === "mixer") {
    // Counted as having played as few games as anyone here, so they go on soon but not every game.
    const t = tally(s);
    const here = s.players.filter((p) => !p.left).map((p) => t.played.get(p.id) ?? 0);
    base = here.length ? Math.min(...here) : 0;
  }
  const player: Player = { id, name, left: false, ...(base ? { base } : {}), ...(level ? { level } : {}) };
  return { ...s, players: [...s.players, player], waiting: [...s.waiting, id] };
}

/** Someone goes home. A holder's partner goes to the front of the queue; someone playing now leaves after this game. */
export function removePlayer(s: Session, id: string): Session {
  const players = s.players.map((p) => (p.id === id ? { ...p, left: true } : p));
  const resting = s.resting.filter((x) => x !== id);
  const playingNow = onCourtIds(s).has(id);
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
  if (!s.waiting.includes(id) || onCourtIds(s).has(id)) return s;
  const resting = s.resting.includes(id) ? s.resting.filter((x) => x !== id) : [...s.resting, id];
  return { ...s, resting };
}

export type PlayerStats = { id: string; name: string; left: boolean; played: number; won: number; partners: number };

/** Finished games only: each player's games, wins, and how many different people they have partnered. */
export function stats(s: Session): PlayerStats[] {
  return s.players.map((p) => {
    const mine = s.games.filter((g) => g.A.includes(p.id) || g.B.includes(p.id));
    const won = mine.filter((g) => g.winner && g[g.winner].includes(p.id)).length;
    const partners = new Set(mine.map((g) => (g.A.includes(p.id) ? g.A : g.B).find((x) => x !== p.id)));
    return { id: p.id, name: p.name, left: p.left, played: mine.length, won, partners: partners.size };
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
/** 2 added the mixer and courts; a night saved as 1 is read as winner stays on one court. */
const SCHEMA_VERSION = 2;

type SavedV1 = Omit<Session, "mode" | "courts" | "onCourt"> & { playing?: { matchId: string; A: Pair; B: Pair } | null };

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    let s: Session | null = null;
    if (data?.schemaVersion === SCHEMA_VERSION) s = data.session as Session;
    else if (data?.schemaVersion === 1 && data.session) {
      const { playing, ...rest } = data.session as SavedV1;
      s = { ...rest, mode: "winnerStays", courts: 1, onCourt: playing ? [{ ...playing, court: 1, scored: true }] : [] };
    }
    const ok =
      s &&
      Array.isArray(s.players) &&
      Array.isArray(s.waiting) &&
      Array.isArray(s.resting) &&
      Array.isArray(s.games) &&
      Array.isArray(s.onCourt) &&
      (s.mode === "winnerStays" || s.mode === "mixer") &&
      Number.isInteger(s.courts) &&
      (s.winAt === 11 || s.winAt === 7);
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
