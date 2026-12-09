import { useSyncExternalStore } from "react";

/** The best score at Finger Pickle on this device, kept between visits. */

const KEY = "picklefun.game.best";
const listeners = new Set<() => void>();
/** The record, when the device will not store it. */
let memory = 0;

export function readBest(): number {
  try {
    const n = Number(localStorage.getItem(KEY));
    return Number.isFinite(n) && n > 0 ? Math.max(n, memory) : memory;
  } catch {
    return memory;
  }
}

/** Keeps `score` if it beats the record, and says whether it did. */
export function saveBest(score: number): boolean {
  if (score <= readBest()) return false;
  memory = score;
  try {
    localStorage.setItem(KEY, String(score));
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

/** The record. The server, which cannot see the device's storage, renders 0 until the browser takes over. */
export function useBest(): number {
  return useSyncExternalStore(subscribe, readBest, () => 0);
}
