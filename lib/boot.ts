import { create } from "zustand";

/**
 * How far the 3D court has got in starting up: `canvas` once WebGL is running,
 * `ready` once the first frames are on screen and the loading screen can go.
 */
export const useBoot = create(() => ({ canvas: false, ready: false }));
