import { COURT } from "./court";

export type P = [number, number, number];

/**
 * DOM labels that follow a point in the 3D scene. A label registers its element
 * and world position here; the scene projects them to screen pixels every frame.
 */
export const labelRegistry = new Map<HTMLElement, P>();

/**
 * Head positions of the two players. The scene overwrites these every frame,
 * so a label registered with one of them follows that player.
 */
export const playerAnchor: Record<"near" | "far", P> = { near: [0, -10, 0], far: [0, -10, 0] };

/** Head positions of the partners, in the examples that show all four players. */
export const partnerAnchor: Record<"near" | "far", P> = { near: [0, -10, 0], far: [0, -10, 0] };

/** Head positions of the four players in the scoring chapter, by player name. */
export const scoreAnchor: Record<string, P> = { A: [0, -10, 0], B: [0, -10, 0], C: [0, -10, 0], D: [0, -10, 0] };

const { halfW, halfL, nvz, netSide, netCenter } = COURT;
const GAP = 0.7;
const Y = 0.03;

export type Dim = { from: P; to: P; label: string; labelAt: P };

const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

function dim(from: P, to: P, label: string, labelAt: P = mid(from, to)): Dim {
  return { from, to, label, labelAt };
}

export const DIMS: Dim[] = [
  dim([halfW + GAP, Y, -halfL], [halfW + GAP, Y, halfL], "13.41 m · 44 ft"),
  dim([-halfW, Y, halfL + GAP], [halfW, Y, halfL + GAP], "6.10 m · 20 ft"),
  dim([-halfW - GAP, Y, 0], [-halfW - GAP, Y, nvz], "2.13 m · 7 ft"),
  dim([-halfW - GAP, Y, nvz], [-halfW - GAP, Y, halfL], "4.57 m · 15 ft"),
  dim([halfW, 0, 0], [halfW, netSide, 0], "91.4 cm · 36 in", [halfW, netSide + 0.22, 0]),
  dim([0, 0, 0], [0, netCenter, 0], "86.4 cm · 34 in", [0, netCenter + 0.22, 0]),
];
