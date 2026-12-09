"use client";

import { useRef } from "react";
import { COURT } from "@/lib/court";
import type { Beat } from "@/lib/rally";
import { playBounce, playHit, playNet } from "@/lib/sound";
import { endOf, velocityAt, type V3 } from "@/lib/trajectory";
import { emitImpact, type Impact } from "./impacts";

type SoundEvent = Impact & { t: number; pan: number };

/** Anything played on the rally clock: a lesson's rally or a game's. */
type Timeline = { beats: Beat[] };

const GROUND = COURT.ballR + 0.01;
const speed = (v: number[]) => Math.hypot(v[0], v[1], v[2]);
/** Left to right as seen from the usual camera, a little, so the sound follows the ball. */
const panOf = (x: number) => (x / COURT.halfW) * 0.4;

const cache = new WeakMap<Timeline, SoundEvent[]>();

/**
 * When the ball makes a sound. Each stretch of flight starts with something happening to
 * it: on the ground it is a bounce, at the net a net cord, anywhere else a paddle.
 * A rally that ends with the ball on the ground also gets its landing.
 */
function eventsOf(timeline: Timeline): SoundEvent[] {
  const known = cache.get(timeline);
  if (known) return known;
  const events: SoundEvent[] = timeline.beats.map(({ seg, t0 }, i) => {
    const pos = seg.p0;
    const [x, y, z] = pos;
    // The ball's velocity arriving here: the end of the stretch before, or its own start if none.
    const before = timeline.beats[i - 1];
    const vel: V3 = before ? velocityAt(before.seg, before.seg.duration) : seg.v0;
    if (y <= GROUND) return { t: t0, kind: "bounce", strength: Math.abs(seg.v0[1]) / 5, pan: panOf(x), pos, vel };
    if (Math.abs(z) < 0.12 && Math.abs(x) <= COURT.postX) return { t: t0, kind: "net", strength: 1, pan: panOf(x), pos, vel };
    return { t: t0, kind: "hit", strength: speed(seg.v0) / 16, pan: panOf(x), pos, vel };
  });
  const last = timeline.beats[timeline.beats.length - 1];
  if (last) {
    const end = endOf(last.seg);
    if (end[1] <= GROUND) {
      const v = velocityAt(last.seg, last.seg.duration);
      events.push({ t: last.t0 + last.seg.duration, kind: "bounce", strength: Math.abs(v[1]) / 5, pan: panOf(end[0]), pos: end, vel: v });
    }
  }
  cache.set(timeline, events);
  return events;
}

function play(e: SoundEvent) {
  if (e.kind === "hit") playHit(e.strength, e.pan);
  else if (e.kind === "bounce") playBounce(e.strength, e.pan);
  else playNet(e.pan);
  emitImpact({ kind: e.kind, strength: e.strength, pos: e.pos, vel: e.vel });
}

/**
 * Returns a function for a stage's frame loop: given the timeline in play, the clock and
 * whether it is running, it sounds whatever the ball did since the last frame and passes
 * it on as an impact, for the net, the dust and the camera. A jump on
 * the clock (choosing a step, skipping ahead) sounds only what happens at the new time.
 */
export function useRallySounds() {
  const last = useRef<{ timeline: Timeline | null; t: number }>({ timeline: null, t: 0 });
  return (timeline: Timeline | null, t: number, playing: boolean) => {
    const prev = last.current;
    last.current = { timeline, t };
    if (!timeline || !playing) return;
    const fresh = prev.timeline !== timeline;
    let from: number;
    if (fresh) from = t < 0.25 ? -Infinity : t - 0.001;
    else if (t < prev.t || t - prev.t > 0.25) from = t - 0.001;
    else from = prev.t;
    if (t <= from) return;
    for (const e of eventsOf(timeline)) if (e.t > from && e.t <= t) play(e);
  };
}
