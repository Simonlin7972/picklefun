"use client";

import { useRef } from "react";
import type { Facing } from "@/lib/athlete";
import { createMotion, stepMotion, type Motion, type Targets } from "@/lib/motion";
import type { PlayerKey } from "@/lib/rally";
import type { V3 } from "@/lib/trajectory";
import { BlockRig } from "./rig/BlockRig";

/** What a player wears and looks like. */
export type Look = {
  shirt: string;
  shorts: string;
  skin: string;
  hair: string;
  cap: string | null;
  paddle: string;
  /** Collar, cuffs, side piping, wristband and the shirt number. */
  trim?: string;
  /** The paddle's border, sweep and wordmark, and the cap on its handle. */
  paddleTrim?: string;
  /** Printed on the back and over the left chest. */
  number?: string;
  /** A band round the head, in this colour. */
  headband?: string;
  /** Hair tied up in a bun. */
  bun?: boolean;
};

/** What the owner tells the athlete each frame: where to stand, the rally keys if one is playing, and the ball. */
export type AthleteFrame = { pos: V3; keys: PlayerKey[] | null; t: number; ball: V3 | null };

/**
 * A player. Each frame it asks its owner where to be, works out the motion
 * (lib/motion.ts: stance or swing, planted feet, weight, gaze) and hands it to
 * a body that puts its joints there.
 */
export function Athlete({
  look,
  facing,
  frame,
  onPose,
}: {
  look: Look;
  facing: Facing;
  frame: (dt: number) => AthleteFrame | null;
  /** Told each frame where the body is put, for anything that follows a hand or the paddle. */
  onPose?: (pose: Targets) => void;
}) {
  const motion = useRef<Motion | null>(null);
  const source = (dt: number) => {
    const f = frame(dt);
    if (!f) return null;
    motion.current ??= createMotion(Math.random());
    const pose = stepMotion(motion.current, { ...f, facing, dt });
    onPose?.(pose);
    return pose;
  };
  return <BlockRig look={look} source={source} />;
}
