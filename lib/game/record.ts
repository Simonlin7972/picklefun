import { useSyncExternalStore } from "react";
import type { DrillId } from "./drills";
import type { Level, Mode } from "./practice";

/** The best score at Finger Pickle on this device for singles and doubles at each difficulty, kept between visits. */

const key = (mode: Mode, level: Level) => (mode === "singles" ? `picklefun.game.best.${level}` : `picklefun.game.best.${mode}.${level}`);
/** Where the one record was kept before there were difficulties: it was singles against today's normal opponent. */
const OLD = "picklefun.game.best";
const listeners = new Set<() => void>();
/** Records, when the device will not store them. */
const memory: Record<string, number> = {};

function stored(k: string): number {
  try {
    const n = Number(localStorage.getItem(k));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function readBest(mode: Mode, level: Level): number {
  const k = key(mode, level);
  const old = mode === "singles" && level === "normal" ? stored(OLD) : 0;
  return Math.max(memory[k] ?? 0, stored(k), old);
}

/** Keeps `score` if it beats the record for `mode` and `level`, and says whether it did. */
export function saveBest(mode: Mode, level: Level, score: number): boolean {
  if (score <= readBest(mode, level)) return false;
  const k = key(mode, level);
  memory[k] = score;
  try {
    localStorage.setItem(k, String(score));
  } catch {
    // Storage blocked: the record lasts until the page is closed.
  }
  listeners.forEach((fn) => fn());
  return true;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** The record for `mode` and `level`. The server, which cannot see the device's storage, renders 0 until the browser takes over. */
export function useBest(mode: Mode, level: Level): number {
  return useSyncExternalStore(
    subscribe,
    () => readBest(mode, level),
    () => 0,
  );
}

/* The levels: the best score at each, on this device. Its stars follow from it (starsFor). */

const drillKey = (id: DrillId) => `picklefun.game.drill.${id}`;

export function readDrill(id: DrillId): number {
  const k = drillKey(id);
  return Math.max(memory[k] ?? 0, stored(k));
}

/** Keeps `score` if it beats the best at level `id`, and says whether it did. */
export function saveDrill(id: DrillId, score: number): boolean {
  if (score <= readDrill(id)) return false;
  const k = drillKey(id);
  memory[k] = score;
  try {
    localStorage.setItem(k, String(score));
  } catch {
    // Storage blocked: the record lasts until the page is closed.
  }
  listeners.forEach((fn) => fn());
  return true;
}

/** The best score at level `id`; 0 on the server. */
export function useDrillBest(id: DrillId): number {
  return useSyncExternalStore(
    subscribe,
    () => readDrill(id),
    () => 0,
  );
}

/* The matches: wins and losses at each length, singles or doubles and difficulty, on this device. */

/** A match record: wins, losses, the biggest win by points, and the run of wins now and the longest. */
export type MatchRecord = { w: number; l: number; margin: number; run: number; bestRun: number };
const NO_MATCHES: MatchRecord = { w: 0, l: 0, margin: 0, run: 0, bestRun: 0 };
const matchKey = (to: number, mode: Mode, level: Level) => `picklefun.game.match.${to}.${mode}.${level}`;
const matchMemory: Record<string, MatchRecord> = {};
/** The last record read for each key, so the same object comes back while nothing changes, as useSyncExternalStore needs. */
const matchSeen: Record<string, { raw: string | null; rec: MatchRecord }> = {};

export function readMatch(to: number, mode: Mode, level: Level): MatchRecord {
  const k = matchKey(to, mode, level);
  if (matchMemory[k]) return matchMemory[k];
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(k);
  } catch {
    return NO_MATCHES;
  }
  if (matchSeen[k]?.raw === raw) return matchSeen[k].rec;
  let rec = NO_MATCHES;
  try {
    const v = raw ? (JSON.parse(raw) as Partial<MatchRecord>) : null;
    const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
    if (v) rec = { w: n(v.w), l: n(v.l), margin: n(v.margin), run: n(v.run), bestRun: n(v.bestRun) };
  } catch {
    // A broken entry counts as no matches yet.
  }
  matchSeen[k] = { raw, rec };
  return rec;
}

/** Adds a finished match, won or lost by `margin` points, and gives the record after it. */
export function saveMatch(to: number, mode: Mode, level: Level, won: boolean, margin: number): MatchRecord {
  const was = readMatch(to, mode, level);
  const run = won ? was.run + 1 : 0;
  const rec: MatchRecord = {
    w: was.w + (won ? 1 : 0),
    l: was.l + (won ? 0 : 1),
    margin: won ? Math.max(was.margin, margin) : was.margin,
    run,
    bestRun: Math.max(was.bestRun, run),
  };
  const k = matchKey(to, mode, level);
  try {
    localStorage.setItem(k, JSON.stringify(rec));
  } catch {
    // Storage blocked: the record lasts until the page is closed.
    matchMemory[k] = rec;
  }
  listeners.forEach((fn) => fn());
  return rec;
}

/** The match record for a length, mode and difficulty; none on the server. */
export function useMatchRecord(to: number, mode: Mode, level: Level): MatchRecord {
  return useSyncExternalStore(
    subscribe,
    () => readMatch(to, mode, level),
    () => NO_MATCHES,
  );
}
