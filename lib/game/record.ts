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
