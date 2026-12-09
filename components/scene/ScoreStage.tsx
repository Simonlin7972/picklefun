"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { COURT } from "@/lib/court";
import { scoreAnchor } from "@/lib/labels";
import { contactFor } from "@/lib/athlete";
import { ballAt, standAt } from "@/lib/rally";
import { PLAYERS, playerName, standOf, targetCourt, type Slot, type Team } from "@/lib/scoring";
import { canContinue, clock, SLOW, useApp, type MatchPhase } from "@/lib/store";
import { arc, at, type V3 } from "@/lib/trajectory";
import { Ball } from "./Ball";
import { Athlete, type AthleteFrame } from "./Athlete";
import { LOOKS, TAG_HEIGHT } from "./Player";
import { DisplayMaterial } from "./effects/DisplayMaterial";
import { useRallySounds } from "./useRallySounds";

const ACCENT = "#b7f24a";
const FAULT = "#ff6a5c";
/** Seconds between rallies: time to read what the last one changed. */
const PAUSE: Record<MatchPhase, number> = { ready: 1.4, playing: 0, result: 3.2 };

/** Runs the match: plays the rally clock, settles the score, and starts the next rally after a pause. */
function MatchDriver() {
  const wait = useRef({ key: "", t: 0 });
  const sounds = useRallySounds();
  useFrame((_, dt) => {
    const s = useApp.getState();
    const step = Math.min(dt, 0.1) * (s.slow ? SLOW : 1);
    const rally = s.matchRally;
    if (s.matchPhase === "playing" && rally) {
      if (s.playing) clock.t += step;
      sounds(rally, Math.min(clock.t, rally.duration), s.playing);
      if (!s.rallyEnded && clock.t >= rally.ending.t) s.markRallyEnded();
      if (clock.t >= rally.duration) {
        clock.t = rally.duration;
        s.finishRally();
      }
      return;
    }
    // Count the pause afresh whenever the game moves on.
    const w = wait.current;
    const key = `${s.scoreMode}:${s.scenarioId}:${s.matchPhase}:${s.matchLog.length}`;
    if (w.key !== key) {
      w.key = key;
      w.t = 0;
    }
    // Practice plays one rally per question, from its own button.
    if (s.chapter === "quiz" || s.scoreMode !== "sim" || !s.playing || !canContinue(s)) return;
    w.t += step;
    if (w.t >= PAUSE[s.matchPhase]) s.startRally();
  });
  return null;
}

/** One of the four players: plays the rally, then walks to where the new score puts them. */
function MatchPlayer({ team, slot }: { team: Team; slot: Slot }) {
  const at = useRef<V3 | null>(null);
  const name = playerName(team, slot);

  const frame = (dt: number): AthleteFrame => {
    const s = useApp.getState();
    const rally = s.matchPhase === "playing" ? s.matchRally : null;
    const keys = rally?.players[name] ?? null;
    let pos: V3;
    if (rally && keys) pos = standAt(keys, clock.t);
    else {
      const [x, , z] = standOf(s.game, team, slot);
      const here = at.current;
      // Appear in place the first time; walk afterwards.
      const k = here ? 1 - Math.exp(-dt * 2.5) : 1;
      pos = here ? [here[0] + (x - here[0]) * k, 0, here[2] + (z - here[2]) * k] : [x, 0, z];
    }
    at.current = pos;
    const anchor = scoreAnchor[name];
    anchor[0] = pos[0];
    anchor[1] = TAG_HEIGHT;
    anchor[2] = pos[2];
    return { pos, keys, t: clock.t, ball: rally ? ballAt(rally, clock.t) : null };
  };

  return <Athlete look={LOOKS[name]} facing={team === "A" ? -1 : 1} frame={frame} />;
}

/** The ball in play. Between rallies the serve cue shows the ball instead. */
function MatchBall() {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const s = useApp.getState();
    const rally = s.matchPhase === "playing" ? s.matchRally : null;
    g.visible = rally !== null;
    if (rally) g.position.set(...ballAt(rally, clock.t));
  });
  return <Ball ref={ref} position={[0, -1, 0]} />;
}

/** The path of the shot in the air. The deciding shot is green for a winner, red for a mistake. */
function ShotPath() {
  const rally = useApp((s) => (s.matchPhase === "playing" ? s.matchRally : null));
  const [shown, setShown] = useState<{ id: number; index: number } | null>(null);
  useFrame(() => {
    if (!rally) return;
    let index = -1;
    rally.shots.forEach((shot, i) => {
      if (shot.t <= clock.t) index = i;
    });
    if (shown?.id !== rally.id || shown.index !== index) setShown({ id: rally.id, index });
  });
  if (!rally || shown?.id !== rally.id || shown.index < 0) return null;
  const shot = rally.shots[shown.index];
  const color = shot.last ? (rally.ending.kind === "winner" ? ACCENT : FAULT) : "#ffffff";
  return (
    <Line
      key={`${rally.id}-${shown.index}`}
      points={shot.points}
      color={color}
      lineWidth={2.5}
      transparent
      opacity={0.75}
      dashed
      dashSize={0.22}
      gapSize={0.14}
    />
  );
}

/** A ring where the rally was decided. */
function EndingRing() {
  const rally = useApp((s) => (s.rallyEnded ? s.matchRally : null));
  if (!rally) return null;
  const { kind, pos } = rally.ending;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[pos[0], 0.016, pos[2]]}>
      <ringGeometry args={[0.13, 0.19, 40]} />
      <DisplayMaterial color={kind === "winner" ? ACCENT : FAULT} transparent opacity={0.95} />
    </mesh>
  );
}

/** Between rallies, shows who serves next: the ball at the server, the serve's path, and the court it must land in. */
function ServeCue() {
  const game = useApp((s) => s.game);
  const show = useApp((s) => s.matchPhase !== "playing");
  const cue = useMemo(() => {
    const stand = standOf(game, game.serving, game.server);
    const from = contactFor(game.serving === "A" ? -1 : 1, stand, "serve", "fore", 0.74);
    const court = targetCourt(game);
    const shot = arc(from, [court.x, COURT.ballR, court.z], 2.2);
    const path = Array.from({ length: 33 }, (_, i) => at(shot, (shot.duration * i) / 32));
    return { from, court, path };
  }, [game]);

  if (!show || game.winner) return null;
  return (
    <>
      <Ball position={cue.from} />
      <mesh rotation-x={-Math.PI / 2} position={[cue.court.x, 0.011, cue.court.z]}>
        <planeGeometry args={[cue.court.w, cue.court.d]} />
        <DisplayMaterial color={ACCENT} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <Line points={cue.path} color={ACCENT} lineWidth={2.5} transparent opacity={0.85} dashed dashSize={0.22} gapSize={0.14} />
    </>
  );
}

/** The scoring chapter: a doubles game played rally by rally, with the score kept as it goes. */
export function ScoreStage() {
  return (
    <group>
      <MatchDriver />
      {PLAYERS.map((p) => (
        <MatchPlayer key={playerName(p.team, p.slot)} team={p.team} slot={p.slot} />
      ))}
      <MatchBall />
      <ShotPath />
      <EndingRing />
      <ServeCue />
    </group>
  );
}
