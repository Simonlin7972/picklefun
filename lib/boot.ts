import { create } from "zustand";
import type { SceneId } from "./scenes";

/**
 * How far the 3D court has got in starting up: `canvas` once WebGL is running,
 * `ready` once the first frames are on screen and the loading screen can go.
 * `switching` names the location being moved to while it is built behind a cover.
 */
export const useBoot = create<{ canvas: boolean; ready: boolean; switching: SceneId | null }>(() => ({
  canvas: false,
  ready: false,
  switching: null,
}));

/** How long the cover takes to fade in before the next location starts building behind it. */
export const COVER_MS = 220;
