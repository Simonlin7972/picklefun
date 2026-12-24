"use client";

import { partnerAnchor, playerAnchor } from "@/lib/labels";
import { ballAt, facingOf, standAt, type Side } from "@/lib/rally";
import { clock, useApp } from "@/lib/store";
import { Athlete, type AthleteFrame } from "./Athlete";
import { LOOKS } from "./looks";

export { LOOKS };

/** How high above the court a player's name tag floats. */
export const TAG_HEIGHT = 1.95;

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
