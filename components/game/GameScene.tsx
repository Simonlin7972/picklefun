"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PERFECT, WINDOW } from "@/lib/game/shot";
import type { Practice } from "@/lib/game/practice";
import { QUALITY, useQuality } from "@/lib/quality";
import { SCENES } from "@/lib/scenes";
import { playBounce, playHit, playNet } from "@/lib/sound";
import type { V3 } from "@/lib/trajectory";
import { Athlete, type AthleteFrame } from "../scene/Athlete";
import { Ball } from "../scene/Ball";
import { Court } from "../scene/Court";
import { GradientSky } from "../scene/GradientSky";
import { Net } from "../scene/Net";
import { LOOKS } from "../scene/Player";

const PARK = SCENES.park;

/** Seconds on the page's clock, the same one pointer events are stamped with. */
export const nowS = () => performance.now() / 1000;

/** Runs the practice each frame, before anything reads it, and plays its sounds. */
function Driver({ game }: { game: Practice }) {
  useFrame(() => {
    game.update(nowS());
    for (const s of game.sounds.splice(0)) {
      if (s.type === "hit") playHit(s.strength, s.pan);
      else if (s.type === "bounce") playBounce(s.strength, s.pan);
      else playNet(s.pan);
    }
  });
  return null;
}

function GameBall({ game }: { game: Practice }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => ref.current?.position.set(...game.ball(nowS())));
  return <Ball ref={ref} position={[0, 1, -5]} />;
}

/**
 * The timing ring: it closes in on the ball as the moment to hit comes, and turns
 * yellow-green inside the perfect window. Hit when it meets the ball.
 */
function TimingRing({ game }: { game: Practice }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ camera }) => {
    const m = ref.current;
    if (!m || !mat.current) return;
    const c = game.contact;
    const now = nowS();
    const left = c ? c.at - now : Infinity;
    const show = c && game.hitter === "far" && !game.swung && left < 0.9 && left > -WINDOW;
    m.visible = !!show;
    if (!show) return;
    m.position.set(...game.ball(now));
    m.quaternion.copy(camera.quaternion);
    m.scale.setScalar(0.09 + Math.max(left, 0) * 0.55);
    const perfect = Math.abs(left) <= PERFECT;
    mat.current.color.set(perfect ? "#d9ff3a" : "#ffffff");
    mat.current.opacity = perfect ? 1 : 0.85;
  });
  return (
    <mesh ref={ref} renderOrder={10}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial ref={mat} transparent depthTest={false} toneMapped={false} />
    </mesh>
  );
}

/** A ring on the court where your last shot comes down: green in, red out or into the net. */
function AimMark({ game }: { game: Practice }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const m = ref.current;
    const a = game.aimMark;
    if (!m || !mat.current) return;
    m.visible = !!a;
    if (!a) return;
    m.position.set(a.pos[0], 0.015, a.pos[2]);
    mat.current.color.set(a.outcome === "in" ? "#38e07b" : "#ff4d4d");
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.16, 0.24, 40]} />
      <meshBasicMaterial ref={mat} transparent opacity={0.9} toneMapped={false} />
    </mesh>
  );
}

function Players({ game }: { game: Practice }) {
  const frame =
    (side: "near" | "far") =>
    (): AthleteFrame => {
      const now = nowS();
      return { pos: game.pos[side], keys: game.keys[side], t: now, ball: game.ball(now) };
    };
  return (
    <>
      <Athlete look={LOOKS.A} facing={-1} frame={frame("near")} />
      <Athlete look={LOOKS.C} facing={1} frame={frame("far")} />
    </>
  );
}

const _look = new THREE.Vector3();

/**
 * Behind you and a little above, far enough back that the whole far court fits on a phone
 * held upright. It slides with you along the baseline and moves up when you come to the net.
 */
function FollowCamera({ game }: { game: Practice }) {
  const smooth = useRef<V3 | null>(null);
  useFrame(({ camera, size }, dt) => {
    const p = game.pos.near;
    const portrait = size.height > size.width;
    const back = portrait ? 5.6 : 4.4;
    const want: V3 = [p[0] * 0.55, portrait ? 4.1 : 3.1, Math.max(p[2], 2.6) + back];
    const s = (smooth.current ??= want);
    const k = 1 - Math.exp(-dt * 4);
    for (let i = 0; i < 3; i++) s[i] += (want[i] - s[i]) * k;
    camera.position.set(...s);
    // Aimed low enough that the far court sits in the upper half and little sky shows.
    camera.lookAt(_look.set(s[0] * 0.4, 0, -1.2));
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 62 : 48;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

export default function GameScene({ game }: { game: Practice }) {
  const quality = QUALITY[useQuality((s) => s.tier)];
  const sky = PARK.sky.kind === "gradient" ? PARK.sky : null;
  return (
    <Canvas shadows dpr={quality.dpr} camera={{ position: [0, 3.4, 11], fov: 62, near: 0.1, far: 4000 }} gl={{ antialias: true }}>
      <Driver game={game} />
      {sky && <GradientSky sky={sky} />}
      <fog attach="fog" args={[PARK.fog.color, 60, 900]} />
      <hemisphereLight args={["#d8ecff", "#3e6b3a", 1.1]} />
      <directionalLight
        position={PARK.sun}
        intensity={2.6}
        color={PARK.light.color}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0002}
      />
      <Suspense fallback={null}>
        <Court ground="#4f8a45" theme={PARK.court} />
      </Suspense>
      <Net />
      <Players game={game} />
      <GameBall game={game} />
      <TimingRing game={game} />
      <AimMark game={game} />
      <FollowCamera game={game} />
    </Canvas>
  );
}
