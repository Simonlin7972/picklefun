import { parseFriends, mergeFriends, type Friend } from "./friends";
import { lineup, mergeHistory, parseHistory, replay, isTypedName, type Match } from "./scoreboard";
import type { Mode, Session } from "./rotation";
import type { Team } from "./scoring";

/**
 * What this phone remembers of past play, beyond the matches it kept score of: the rotation
 * nights, with who played whom and who won, so the record page counts games nobody scored point
 * by point. Also the record page's numbers, and the backup file.
 */

// ---------------------------------------------------------------------------
// Rotation nights

export type NightGame = { id: string; A: [string, string]; B: [string, string]; winner: Team | null };
export type Night = { id: string; startedAt: string; endedAt: string; mode: Mode; courts: number; games: NightGame[] };

const NIGHTS_KEY = "picklefun-nights";
const NIGHTS_VERSION = 1;
export const NIGHTS_MAX = 50;

/** A night as it is kept once it ends, with names in place of tonight's ids; null when no game was played. */
export function nightOf(s: Session, now: string): Night | null {
  const name = (id: string) => s.players.find((p) => p.id === id)?.name ?? "?";
  const games = s.games.map((g) => ({ id: g.matchId, A: [name(g.A[0]), name(g.A[1])] as [string, string], B: [name(g.B[0]), name(g.B[1])] as [string, string], winner: g.winner }));
  return games.length ? { id: s.id, startedAt: s.startedAt, endedAt: now, mode: s.mode, courts: s.courts, games } : null;
}

const isPair = (v: unknown): v is [string, string] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "string" && n.length > 0 && n.length <= 200);
const isNight = (v: unknown): v is Night => {
  const n = v as Night;
  return (
    !!n &&
    typeof n.id === "string" &&
    typeof n.startedAt === "string" &&
    typeof n.endedAt === "string" &&
    (n.mode === "mixer" || n.mode === "winnerStays") &&
    Number.isInteger(n.courts) &&
    Array.isArray(n.games) &&
    n.games.every((g) => !!g && typeof g.id === "string" && isPair(g.A) && isPair(g.B) && (g.winner === null || g.winner === "A" || g.winner === "B"))
  );
};

export const parseNights = (raw: unknown): Night[] => (Array.isArray(raw) ? raw.filter(isNight) : []);

/** Both lists' nights, each once, newest first. */
export function mergeNights(here: Night[], more: Night[]): Night[] {
  const ids = new Set(here.map((n) => n.id));
  return [...here, ...more.filter((n) => !ids.has(n.id))].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, NIGHTS_MAX);
}

export function loadNights(): Night[] {
  try {
    const data = JSON.parse(localStorage.getItem(NIGHTS_KEY) ?? "null");
    return data?.schemaVersion === NIGHTS_VERSION ? parseNights(data.nights) : [];
  } catch {
    return [];
  }
}

export function saveNights(nights: Night[]): boolean {
  try {
    localStorage.setItem(NIGHTS_KEY, JSON.stringify({ schemaVersion: NIGHTS_VERSION, nights: nights.slice(0, NIGHTS_MAX) }));
    return true;
  } catch {
    return false;
  }
}

/** Names changed on the regulars list, old name to new. Applied all at once, so two people can swap names. */
export type Renames = Record<string, string>;

/** A name after the renames: the new one, or the same when nobody renamed it. */
export const renamedTo = (renames: Renames, name: string) => (Object.hasOwn(renames, name) ? renames[name] : name);

/**
 * The same past play with people renamed, so a record follows its person to their new name.
 * Matches and nights keep everything else as they were; those nobody renamed are the same objects.
 */
export function renameInRecords({ history, nights }: { history: Match[]; nights: Night[] }, renames: Renames) {
  const to = (name: string) => renamedTo(renames, name);
  const pair = (p: [string, string]): [string, string] => [to(p[0]), to(p[1])];
  const touches = (names: string[]) => names.some((n) => Object.hasOwn(renames, n));
  return {
    history: history.map((m) => (touches([...m.setup.players.A, ...m.setup.players.B]) ? { ...m, setup: { ...m.setup, players: { A: pair(m.setup.players.A), B: pair(m.setup.players.B) } } } : m)),
    nights: nights.map((n) => (n.games.some((g) => touches([...g.A, ...g.B])) ? { ...n, games: n.games.map((g) => ({ ...g, A: pair(g.A), B: pair(g.B) })) } : n)),
  };
}

// ---------------------------------------------------------------------------
// The record page

/** A decided game: who played on each side (one name in singles, two in doubles) and who won. */
export type Result = { id: string; at: string; A: string[]; B: string[]; winner: Team };

/**
 * Every decided game, once: a rotation game scored on this phone is also a match in the history,
 * with the same id, and counts as the match.
 */
export function resultsOf(history: Match[], nights: Night[]): Result[] {
  const out: Result[] = [];
  const seen = new Set<string>();
  for (const m of history) {
    const winner = m.status === "completed" ? replay(m).winner : null;
    seen.add(m.id);
    if (winner) out.push({ id: m.id, at: m.startedAt, A: lineup(m.setup, "A"), B: lineup(m.setup, "B"), winner });
  }
  for (const n of nights)
    for (const g of n.games) if (g.winner && !seen.has(g.id)) out.push({ id: g.id, at: n.startedAt, A: g.A, B: g.B, winner: g.winner });
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

export type PlayerRecord = { name: string; played: number; won: number };
export type PairRecord = { names: [string, string]; played: number; won: number };

const rate = (r: { played: number; won: number }) => (r.played ? r.won / r.played : 0);

/** Games someone needs before they are ranked: one lucky win should not put them on top. */
export const RANKED_FROM = 3;
export const isRanked = (p: PlayerRecord) => p.played >= RANKED_FROM;

/**
 * Each named player's games and wins, best win rate first; on the same rate, more games first.
 * Those with fewer than RANKED_FROM games come after everyone ranked, in the same order among
 * themselves. Stand-in names (A, B, C, D) are left out.
 */
export function playerRecords(results: Result[]): PlayerRecord[] {
  const by = new Map<string, PlayerRecord>();
  for (const r of results)
    for (const team of ["A", "B"] as Team[])
      for (const name of r[team]) {
        if (!isTypedName(name)) continue;
        const rec = by.get(name) ?? { name, played: 0, won: 0 };
        rec.played++;
        if (r.winner === team) rec.won++;
        by.set(name, rec);
      }
  return [...by.values()].sort((a, b) => Number(isRanked(b)) - Number(isRanked(a)) || rate(b) - rate(a) || b.played - a.played || a.name.localeCompare(b.name));
}

/** Pairs who played together at least `min` times, best record first. Singles games have no pairs. */
export function pairRecords(results: Result[], min = 2): PairRecord[] {
  const by = new Map<string, PairRecord>();
  for (const r of results)
    for (const team of ["A", "B"] as Team[]) {
      if (r[team].length !== 2) continue;
      const names = [...r[team]].sort() as [string, string];
      if (!names.every(isTypedName)) continue;
      const key = names.join("\n");
      const rec = by.get(key) ?? { names, played: 0, won: 0 };
      rec.played++;
      if (r.winner === team) rec.won++;
      by.set(key, rec);
    }
  return [...by.values()].filter((p) => p.played >= min).sort((a, b) => rate(b) - rate(a) || b.played - a.played);
}

// ---------------------------------------------------------------------------
// Backup

export type Records = { history: Match[]; friends: Friend[]; nights: Night[] };

const BACKUP_KIND = "picklefun-score-backup";

export function backupText(records: Records, now: string): string {
  return JSON.stringify({ kind: BACKUP_KIND, version: 1, exportedAt: now, ...records });
}

/** What a backup file holds, or null when it is not one. */
export function readBackup(text: string): Records | null {
  try {
    const data = JSON.parse(text);
    if (data?.kind !== BACKUP_KIND) return null;
    return { history: parseHistory(data.history), friends: parseFriends(data.friends), nights: parseNights(data.nights) };
  } catch {
    return null;
  }
}

/** Adds a backup to what is here; nothing here is lost or changed. Says how many of each were new. */
export function mergeRecords(here: Records, more: Records): { records: Records; added: { matches: number; friends: number; nights: number } } {
  const records = {
    history: mergeHistory(here.history, more.history),
    friends: mergeFriends(here.friends, more.friends),
    nights: mergeNights(here.nights, more.nights),
  };
  return {
    records,
    added: {
      matches: records.history.length - here.history.length,
      friends: records.friends.length - here.friends.length,
      nights: records.nights.length - here.nights.length,
    },
  };
}
