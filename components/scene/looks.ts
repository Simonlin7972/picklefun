import type { Look } from "./Athlete";

/*
 * The players' looks, kept apart from the 3D player itself so that pages that only show the
 * colours (the game's power cut-in) do not pull three.js in with them.
 */

const ORANGE = { shirt: "#f0673a", shorts: "#2b3140", paddle: "#24345e", trim: "#f7f4ee", paddleTrim: "#c8f560" };
const TEAL = { shirt: "#1f9aa6", shorts: "#1f2a30", paddle: "#5a2a2a", trim: "#ffd166", paddleTrim: "#ffd166" };

/** The four players of the scoring chapter, by name. A and B are orange, C and D teal. */
export const LOOKS: Record<string, Look> = {
  A: { ...ORANGE, skin: "#e6b893", hair: "#2a1d15", cap: "#f4f4f2", number: "12" },
  B: { ...ORANGE, skin: "#a8724c", hair: "#16110d", cap: null, number: "4", headband: "#f7f4ee", bun: true },
  C: { ...TEAL, skin: "#f0cdb0", hair: "#b88a4e", cap: null, number: "8", bun: true },
  D: { ...TEAL, skin: "#74492f", hair: "#121010", cap: "#1d242c", number: "21" },
};
