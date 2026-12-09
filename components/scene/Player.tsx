"use client";

import { partnerAnchor, playerAnchor } from "@/lib/labels";
import { ballAt, facingOf, standAt, type Side } from "@/lib/rally";
import { clock, useApp } from "@/lib/store";
import { Athlete, type AthleteFrame, type Look } from "./Athlete";

/** How high above the court a player's name tag floats. */
export const TAG_HEIGHT = 1.95;

const ORANGE = { shirt: "#f0673a", shorts: "#2b3140", paddle: "#24345e" };
const TEAL = { shirt: "#1f9aa6", shorts: "#1f2a30", paddle: "#5a2a2a" };

/** The four players of the scoring chapter, by name. A and B are orange, C and D teal. */
export const LOOKS: Record<string, Look> = {
  A: { ...ORANGE, skin: "#e6b893", hair: "#2a1d15", cap: "#f4f4f2" },
  B: { ...ORANGE, skin: "#a8724c", hair: "#16110d", cap: null },
  C: { ...TEAL, skin: "#f0cdb0", hair: "#b88a4e", cap: null },
  D: { ...TEAL, skin: "#74492f", hair: "#121010", cap: "#1d242c" },
};

/**
 * A player in one of the rally demos. Position and swing come from the current rally, read every frame.
 * With `partner` set it is the second player on that side, in the examples with all four players.
 */
export function Player({ side, partner = false }: { side: Side; partner?: boolean }) {
  const frame = (): AthleteFrame | null => {
    const rally = useApp.getState().rally;
    const keys = partner ? rally?.partners?.[side] : rally?.players[side];
    if (!rally || !keys) return null;
    const pos = standAt(keys, clock.t);
    const anchor = (partner ? partnerAnchor : playerAnchor)[side];
    anchor[0] = pos[0];
    anchor[1] = TAG_HEIGHT;
    anchor[2] = pos[2];
    return { pos, keys, t: clock.t, ball: ballAt(rally, clock.t) };
  };
  const look = side === "near" ? (partner ? LOOKS.B : LOOKS.A) : partner ? LOOKS.D : LOOKS.C;
  return <Athlete look={look} facing={facingOf(side)} frame={frame} />;
}
