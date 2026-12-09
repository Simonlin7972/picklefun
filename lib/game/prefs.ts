import { useSyncExternalStore } from "react";

/**
 * A choice remembered on this device, such as where the game is played or how hard it is.
 * The server, which cannot see the device's storage, renders the fallback, and the stored
 * choice takes over once in the browser.
 */
export function pref<T extends string>(key: string, valid: readonly T[]) {
  const listeners = new Set<() => void>();
  /** The choice, when the device will not store it. */
  let memory: T | null = null;

  const read = (): T | null => {
    try {
      const v = localStorage.getItem(key);
      return v && (valid as readonly string[]).includes(v) ? (v as T) : memory;
    } catch {
      return memory;
    }
  };

  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  };

  return {
    pick(v: T) {
      memory = v;
      try {
        localStorage.setItem(key, v);
      } catch {
        // Storage blocked: the choice lasts until the page is closed.
      }
      listeners.forEach((fn) => fn());
    },
    usePref(fallback: T): T {
      return useSyncExternalStore(subscribe, read, () => null) ?? fallback;
    },
  };
}
