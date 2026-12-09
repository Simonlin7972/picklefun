import { useSyncExternalStore } from "react";
import { SCENES, type SceneId } from "../scenes";

/**
 * Where the game is played: one of the site's locations, remembered on this device. Until the
 * player picks one, the game uses the location the site was showing.
 */

const KEY = "picklefun.game.scene";
const listeners = new Set<() => void>();
/** The pick, when the device will not store it. */
let memory: SceneId | null = null;

function read(): SceneId | null {
  try {
    const v = localStorage.getItem(KEY);
    return v && v in SCENES ? (v as SceneId) : null;
  } catch {
    return null;
  }
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

export function pickVenue(id: SceneId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Storage blocked: the pick lasts until the page is closed.
    memory = id;
  }
  listeners.forEach((fn) => fn());
}

/**
 * The location picked for the game, or `fallback` if none has been. The server, which cannot
 * see the device's storage, renders the fallback, and the pick takes over once in the browser.
 */
export function useVenue(fallback: SceneId): SceneId {
  const picked = useSyncExternalStore(subscribe, () => read() ?? memory, () => null);
  return picked ?? fallback;
}
