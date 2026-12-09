"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { ballAt, beatPaths, stepAt, type Marker } from "@/lib/rally";
import type { V3 } from "@/lib/trajectory";
import { clock, SLOW, useApp } from "@/lib/store";
import { Ball } from "./Ball";
import { Player } from "./Player";
import { DisplayMaterial } from "./effects/DisplayMaterial";
import { useRallySounds } from "./useRallySounds";

const MARKER_COLOR: Record<Marker["kind"], string> = {
  bounce: "#ffffff",
  ok: "#b7f24a",
  fault: "#ff6a5c",
};

/** A ring on the court where something happened, shown once playback gets there. */
function MarkerRing({ marker }: { marker: Marker }) {
  const visible = useApp((s) => s.step >= marker.step);
  return (
    <mesh visible={visible} rotation-x={-Math.PI / 2} position={[marker.pos[0], 0.016, marker.pos[2]]}>
      <ringGeometry args={[0.13, 0.19, 40]} />
      <DisplayMaterial color={MARKER_COLOR[marker.kind]} transparent opacity={0.95} />
    </mesh>
  );
}

/**
 * Which shot is in play at time t: -1 before anyone hits, then 0 for the first hit, 1 for the
 * next, and so on. A bounce does not start a new shot, so a shot's path runs on past it.
 */
function shotAt(hits: number[], t: number): number {
  let index = -1;
  for (const h of hits) if (h <= t + 1e-3) index++;
  return index;
}

/** One stretch of the ball's path, drawn once playback reaches its step and only while its shot is in play. */
function BeatPath({ points, step, color, current }: { points: V3[]; step: number; color: string; current: boolean }) {
  const visible = useApp((s) => s.rally?.fullPath || (current && s.step >= step));
  return (
    <Line visible={visible} points={points} color={color} lineWidth={2.5} transparent opacity={0.8} dashed dashSize={0.22} gapSize={0.14} />
  );
}

/** Plays the current rally: advances the clock, moves the ball, and draws the path of the shot in play. */
export function RallyStage() {
  const rally = useApp((s) => s.rally);
  const ball = useRef<THREE.Group>(null);
  const hits = useMemo(
    () =>
      [...Object.values(rally?.players ?? {}), ...Object.values(rally?.partners ?? {})]
        .flatMap((keys) => keys.filter((k) => k.contact).map((k) => k.t))
        .sort((a, b) => a - b),
    [rally],
  );
  const paths = useMemo(
    () => (rally ? beatPaths(rally).map((p, i) => ({ ...p, shot: shotAt(hits, rally.beats[i].t0) })) : null),
    [rally, hits],
  );
  const [shot, setShot] = useState(-1);
  const sounds = useRallySounds();

  useFrame((_, dt) => {
    const s = useApp.getState();
    if (!s.rally) return;
    // Read before the clock runs out and pauses it, so the last landing still sounds.
    const running = s.playing;
    if (s.playing) {
      // A background tab can deliver one huge frame; cap it so the ball never teleports.
      clock.t += Math.min(dt, 0.1) * (s.slow ? SLOW : 1);
      const limit = s.stopAt ?? s.rally.duration;
      if (clock.t >= limit) {
        clock.t = limit;
        s.pause();
      }
    }
    sounds(s.rally, clock.t, running);
    const step = stepAt(s.rally, clock.t);
    if (step !== s.step) s.setStep(step);
    const now = shotAt(hits, clock.t);
    if (now !== shot) setShot(now);
    const p = ballAt(s.rally, clock.t);
    ball.current?.position.set(p[0], p[1], p[2]);
  });

  if (!rally || !paths) return null;
  return (
    <group>
      <Ball ref={ball} position={rally.hold} />
      {paths.map((p, i) => (
        <BeatPath key={i} points={p.points} step={p.step} color={rally.pathColor} current={p.shot === shot} />
      ))}
      {rally.markers.map((m, i) => (
        <MarkerRing key={i} marker={m} />
      ))}
      {rally.players.near && <Player side="near" />}
      {rally.players.far && <Player side="far" />}
      {rally.partners?.near && <Player side="near" partner />}
      {rally.partners?.far && <Player side="far" partner />}
    </group>
  );
}
