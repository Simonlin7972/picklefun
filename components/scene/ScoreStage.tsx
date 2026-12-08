"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { COURT } from "@/lib/court";
import { scoreAnchor } from "@/lib/labels";
import { PLAYERS, playerName, standOf, targetCourt, type Slot, type Team } from "@/lib/scoring";
import { useApp } from "@/lib/store";
import { arc, at, type V3 } from "@/lib/trajectory";
import { Ball } from "./Ball";
import { Mannequin, TAG_HEIGHT } from "./Player";

const ACCENT = "#b7f24a";

/** One of the four players. Walks to wherever the current score puts them. */
function ScorePlayer({ team, slot }: { team: Team; slot: Slot }) {
  const body = useRef<THREE.Group>(null);
  const placed = useRef(false);

  useFrame((_, dt) => {
    if (!body.current) return;
    const [x, , z] = standOf(useApp.getState().game, team, slot);
    const p = body.current.position;
    // Appear in place the first time; glide afterwards.
    const k = placed.current ? 1 - Math.exp(-dt * 6) : 1;
    placed.current = true;
    p.set(p.x + (x - p.x) * k, 0, p.z + (z - p.z) * k);
    const anchor = scoreAnchor[playerName(team, slot)];
    anchor[0] = p.x;
    anchor[1] = TAG_HEIGHT;
    anchor[2] = p.z;
  });

  return <Mannequin side={team === "A" ? "near" : "far"} body={body} />;
}

/** Shows who serves to whom: the ball at the server, the serve's path, and the court it must land in. */
function ServeCue() {
  const game = useApp((s) => s.game);
  const cue = useMemo(() => {
    const [sx, , sz] = standOf(game, game.serving, game.server);
    const toward = -Math.sign(sz);
    // The paddle hand is on the player's right, which is +x for the near team.
    const from: V3 = [sx - toward * 0.25, 0.74, sz + toward * 0.3];
    const court = targetCourt(game);
    const shot = arc(from, [court.x, COURT.ballR, court.z], 2.2);
    const path = Array.from({ length: 33 }, (_, i) => at(shot, (shot.duration * i) / 32));
    return { from, court, path };
  }, [game]);

  if (game.winner) return null;
  return (
    <>
      <Ball position={cue.from} />
      <mesh rotation-x={-Math.PI / 2} position={[cue.court.x, 0.011, cue.court.z]}>
        <planeGeometry args={[cue.court.w, cue.court.d]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
      </mesh>
      <Line points={cue.path} color={ACCENT} lineWidth={2.5} transparent opacity={0.85} dashed dashSize={0.22} gapSize={0.14} />
    </>
  );
}

/** The scoring chapter: four players standing where the score says they should. */
export function ScoreStage() {
  return (
    <group>
      {PLAYERS.map((p) => (
        <ScorePlayer key={playerName(p.team, p.slot)} team={p.team} slot={p.slot} />
      ))}
      <ServeCue />
    </group>
  );
}
