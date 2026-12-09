import type { V3 } from "@/lib/trajectory";

/**
 * Something the ball just did on the court: a paddle hit, a bounce, or the net. Sounds,
 * the net's sway, dust and the camera's flinch all hang off the same moments.
 */
export type Impact = {
  kind: "hit" | "bounce" | "net";
  /** Roughly 0 to 1.5: how hard it was, as the sound plays it. */
  strength: number;
  /** Where it happened. */
  pos: V3;
  /** The ball's velocity arriving there, in metres per second. */
  vel: V3;
};

type Listener = (impact: Impact) => void;
const listeners = new Set<Listener>();

/** Calls `listener` with every impact from now on; returns a function that stops it. */
export function onImpact(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitImpact(impact: Impact) {
  for (const listener of listeners) listener(impact);
}
