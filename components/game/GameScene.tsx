"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { addAfterEffect, Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { GameClock } from "@/lib/game/clock";
import { COMBO_STEP, type Mode, type Practice, type Seat } from "@/lib/game/practice";
import { PERFECT, WINDOW } from "@/lib/game/shot";
import { CHARGED, SPECIALS } from "@/lib/game/special";
import { LIME } from "@/lib/brand";
import { QUALITY, useQuality } from "@/lib/quality";
import type { SceneId } from "@/lib/scenes";
import { playBounce, playCrowd, playHit, playNet } from "@/lib/sound";
import type { V3 } from "@/lib/trajectory";
import { Athlete, type AthleteFrame } from "../scene/Athlete";
import { Ball } from "../scene/Ball";
import { Net } from "../scene/Net";
import { LOOKS } from "../scene/Player";
import { FAR, World } from "../scene/Scene";

/** Seconds on the page's clock, the same one pointer events are stamped with. */
export const nowS = () => performance.now() / 1000;

/** The game and the clock it runs on, which every part of the scene reads. */
type Props = { game: Practice; clock: GameClock };

/** What the hits have stirred up, decaying each frame: the camera's shake and the ball's trail. */
class Juice {
  shake = 0;
  /** The game time the current trail began, and when it ends. */
  trailFrom = -1;
  trailUntil = -1;
  /** On a combo: the trail burns yellow-green. */
  hot = false;
  /** A power shot's trail: its own colour, and wider. */
  color: string | null = null;
  /** A power shot's impact: where it lands, when (game time), and its colour. */
  wave: { pos: V3; at: number; color: string } | null = null;

  kick(amount: number) {
    this.shake = Math.max(this.shake, amount);
  }

  settle(dt: number) {
    this.shake *= Math.exp(-dt * 10);
  }

  impact(pos: V3, at: number, color: string) {
    this.wave = { pos, at, color };
  }

  trail(from: number, until: number, hot: boolean, color: string | null = null) {
    this.trailFrom = from;
    this.trailUntil = until;
    this.hot = hot;
    this.color = color;
  }
}

/** A hit stops time for this long, in real seconds, so it lands with weight. */
const HOLD = { perfect: 0.065, smash: 0.09, special: 0.16 };
/** A smash that goes in plays at this speed for this long, in real seconds; a power shot, longer. */
const SLOW_MO = { scale: 0.3, seconds: 0.5 };
const SPECIAL_MO = { scale: 0.35, seconds: 0.9 };
/**
 * With the meter full, time runs at this speed as the ball comes in, from this long (game
 * time) before the moment to hit it: a beat to line up the power shot.
 */
const WIND_UP = { scale: 0.55, from: 0.45 };

/**
 * Runs the clock and the practice each frame, before anything reads them, plays the sounds
 * and turns the practice's hits into stops, slow motion, shake and trails.
 */
function Driver({ game, clock, juice }: Props & { juice: Juice }) {
  useFrame(() => {
    const real = nowS();
    for (const f of game.fx.splice(0)) {
      if (f.special) {
        const color = SPECIALS[f.special].color;
        clock.hold(real, HOLD.special);
        clock.slow(real, SPECIAL_MO.scale, SPECIAL_MO.seconds);
        juice.kick(0.2);
        juice.trail(clock.now, f.landsAt + 0.6, false, color);
        if (f.land) juice.impact(f.land, f.landsAt, color);
        continue;
      }
      const perfect = f.grade === "perfect";
      const smash = f.kind === "smash";
      if (perfect || smash) clock.hold(real, smash ? HOLD.smash : HOLD.perfect);
      if (smash && f.outcome === "in") clock.slow(real, SLOW_MO.scale, SLOW_MO.seconds);
      const kick = smash ? 0.14 : perfect ? 0.05 + Math.min(f.combo, 6) * 0.008 : f.kind === "drive" ? 0.02 : 0;
      juice.kick(kick);
      if (perfect || smash || f.kind === "drive") juice.trail(clock.now, f.landsAt + 0.12, f.combo >= COMBO_STEP);
    }
    const c = game.contact;
    if (game.charged && c && game.toYou && !game.swung) {
      const left = c.at - clock.now;
      if (left > 0 && left < WIND_UP.from) clock.slow(real, WIND_UP.scale, 0.05);
    }
    game.update(clock.tick(real));
    for (const s of game.sounds.splice(0)) {
      if (s.type === "hit") playHit(s.strength, s.pan, s.pitch);
      else if (s.type === "bounce") playBounce(s.strength, s.pan);
      else if (s.type === "crowd") playCrowd(s.mood);
      else playNet(s.pan);
    }
  });
  return null;
}

function GameBall({ game, clock }: Props) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => ref.current?.position.set(...game.ball(clock.now)));
  return <Ball ref={ref} position={[0, 1, -5]} />;
}

/** Points kept in the trail behind a hot ball. */
const TRAIL = 18;
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _side = new THREE.Vector3();
const _toCam = new THREE.Vector3();

/**
 * A glowing ribbon behind a ball you hit well: warm white after a perfect hit or a hard one,
 * yellow-green once you are on a combo. It faces the camera and tapers to nothing.
 */
function BallTrail({ game, clock, juice }: Props & { juice: Juice }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const history = useRef<V3[]>([]);
  const since = useRef(-1);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(TRAIL * 2 * 3), 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(TRAIL * 2 * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < TRAIL - 1; i++) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(index);
    return g;
  }, []);

  useFrame(({ camera }) => {
    const m = ref.current;
    if (!m || !mat.current) return;
    const now = clock.now;
    if (since.current !== juice.trailFrom) {
      since.current = juice.trailFrom;
      history.current = [];
    }
    if (now >= juice.trailUntil) {
      m.visible = false;
      return;
    }
    const h = history.current;
    const p = game.ball(now);
    if (!h.length || Math.hypot(p[0] - h[0][0], p[1] - h[0][1], p[2] - h[0][2]) > 0.01) h.unshift(p);
    if (h.length > TRAIL) h.length = TRAIL;
    m.visible = h.length > 1;
    if (!m.visible) return;

    mat.current.color.set(juice.color ?? (juice.hot ? LIME : "#fff1c4"));
    const width = juice.color ? 0.11 : 0.045;
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const col = geo.getAttribute("color") as THREE.BufferAttribute;
    for (let i = 0; i < TRAIL; i++) {
      const at = h[Math.min(i, h.length - 1)];
      const prev = h[Math.max(Math.min(i - 1, h.length - 1), 0)];
      const next = h[Math.min(i + 1, h.length - 1)];
      _a.set(...prev).sub(_b.set(...next));
      _toCam.copy(camera.position).sub(_b.set(...at));
      _side.crossVectors(_a, _toCam).normalize();
      // Wide at the ball, nothing at the tail; past the points there are, the ribbon folds to nothing.
      const k = i < h.length ? 1 - i / (h.length - 1) : 0;
      _side.multiplyScalar(width * k);
      pos.setXYZ(i * 2, at[0] + _side.x, at[1] + _side.y, at[2] + _side.z);
      pos.setXYZ(i * 2 + 1, at[0] - _side.x, at[1] - _side.y, at[2] - _side.z);
      // Added to what is behind it, so dark is see-through: it fades as it narrows.
      const glow = k * k;
      col.setXYZ(i * 2, glow, glow, glow);
      col.setXYZ(i * 2 + 1, glow, glow, glow);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
  });

  return (
    <mesh ref={ref} geometry={geo} frustumCulled={false} renderOrder={5} visible={false}>
      <meshBasicMaterial ref={mat} vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

/**
 * The timing ring: it closes in on the ball as the moment to hit comes, and turns
 * yellow-green inside the perfect window. Hit when it meets the ball.
 */
function TimingRing({ game, clock }: Props) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ camera }) => {
    const m = ref.current;
    if (!m || !mat.current) return;
    const c = game.contact;
    const now = clock.now;
    const left = c ? c.at - now : Infinity;
    const show = c && game.toYou && !game.swung && left < 0.9 && left > -WINDOW;
    m.visible = !!show;
    if (!show) return;
    m.position.set(...game.ball(now));
    m.quaternion.copy(camera.quaternion);
    m.scale.setScalar(0.09 + Math.max(left, 0) * 0.55);
    const perfect = Math.abs(left) <= PERFECT;
    // Gold while the meter is full: this one will be a power shot.
    mat.current.color.set(game.charged ? CHARGED : perfect ? LIME : "#ffffff");
    mat.current.opacity = perfect || game.charged ? 1 : 0.85;
  });
  return (
    <mesh ref={ref} renderOrder={10}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial ref={mat} transparent depthTest={false} toneMapped={false} />
    </mesh>
  );
}

/** How long a power shot's impact ring spreads, in game seconds, and how wide it gets. */
const WAVE = { seconds: 0.7, radius: 2.4 };

/** A power shot's impact: a ring of its colour spreading over the court where it lands. */
function Shockwave({ clock, juice }: { clock: GameClock; juice: Juice }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const m = ref.current;
    const w = juice.wave;
    if (!m || !mat.current) return;
    const u = w ? (clock.now - w.at) / WAVE.seconds : -1;
    m.visible = !!w && u >= 0 && u < 1;
    if (!w || !m.visible) return;
    m.position.set(w.pos[0], 0.02, w.pos[2]);
    m.scale.setScalar(0.2 + (1 - (1 - u) ** 3) * WAVE.radius);
    mat.current.color.set(w.color);
    mat.current.opacity = (1 - u) ** 1.5;
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} renderOrder={6} visible={false}>
      <ringGeometry args={[0.8, 1, 64]} />
      <meshBasicMaterial ref={mat} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

/**
 * A ring on the court where your last shot comes down: green in, red out or into the net.
 * With `preview`, a fainter one where the swipe you are still drawing would send it: white in, red not.
 */
function AimMark({ game, preview = false }: { game: Practice; preview?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const m = ref.current;
    const a = preview ? game.preview : game.aimMark;
    if (!m || !mat.current) return;
    m.visible = !!a;
    if (!a) return;
    m.position.set(a.pos[0], 0.015, a.pos[2]);
    mat.current.color.set(a.outcome === "in" ? (preview ? "#ffffff" : "#38e07b") : "#ff4d4d");
  });
  // The preview is drawn over everything: a ball dropping just past the far kitchen lands behind the net.
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} renderOrder={preview ? 9 : 0}>
      <ringGeometry args={preview ? [0.22, 0.3, 40] : [0.16, 0.24, 40]} />
      <meshBasicMaterial ref={mat} transparent opacity={preview ? 0.6 : 0.9} depthTest={!preview} toneMapped={false} />
    </mesh>
  );
}

/** You and the opponent, and in doubles each one's partner. */
function Players({ game, clock, mode }: Props & { mode: Mode }) {
  const frame =
    (seat: Seat) =>
    (): AthleteFrame => {
      const now = clock.now;
      return { pos: game.pos[seat], keys: game.keys[seat], t: now, ball: game.ball(now) };
    };
  return (
    <>
      <Athlete look={LOOKS.A} facing={-1} frame={frame("near")} />
      <Athlete look={LOOKS.C} facing={1} frame={frame("far")} />
      {mode === "doubles" && (
        <>
          <Athlete look={LOOKS.B} facing={-1} frame={frame("nearMate")} />
          <Athlete look={LOOKS.D} facing={1} frame={frame("farMate")} />
        </>
      )}
    </>
  );
}

const _look = new THREE.Vector3();

/**
 * Behind you and a little above, far enough back that the whole far court fits on a phone
 * held upright. It slides with you along the baseline and moves up when you come to the net;
 * in doubles, with you and your partner together.
 */
function FollowCamera({ game, juice }: { game: Practice; juice: Juice }) {
  const smooth = useRef<V3 | null>(null);
  // Shaking the view can make some people feel sick; they asked their system for less motion.
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useFrame(({ camera, size, clock: frameClock }, dt) => {
    const p = game.pos.near;
    const portrait = size.height > size.width;
    // In doubles it frames your side as a team: between the two of you, and behind the one further back.
    const m = game.mode === "doubles" ? game.pos.nearMate : p;
    const back = (portrait ? 5.6 : 4.4) + (m === p ? 0 : 0.5);
    const want: V3 = [(p[0] + m[0]) * 0.5 * 0.55, portrait ? 4.1 : 3.1, Math.max(p[2], m[2], 2.6) + back];
    const s = (smooth.current ??= want);
    const k = 1 - Math.exp(-dt * 4);
    for (let i = 0; i < 3; i++) s[i] += (want[i] - s[i]) * k;
    // A hit shakes the view a little, and the shake dies away fast.
    juice.settle(dt);
    const t = frameClock.elapsedTime;
    const j = calm ? 0 : juice.shake;
    const ox = j * Math.sin(t * 57);
    const oy = j * Math.sin(t * 71 + 1.3) * 0.7;
    camera.position.set(s[0] + ox, s[1] + oy, s[2]);
    // Aimed low enough that the far court sits in the upper half and little sky shows.
    camera.lookAt(_look.set(s[0] * 0.4 + ox * 0.5, oy * 0.5, -1.2));
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 62 : 48;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

/**
 * As on the rest of the site: when the frame rate stays low, the quality steps down. It waits a
 * few seconds after start-up and after each step, so the stall of rebuilding is not counted.
 */
/** Takes a still of the court as drawn, for the score card. */
export type StillsRef = { current: (() => Promise<HTMLCanvasElement | null>) | null };

/**
 * Hands out stills of the court. The picture is read just after a frame is drawn, before the
 * browser clears it, so the canvas need not keep every frame. Nothing if no frame comes soon
 * (a hidden page draws none).
 */
function Stills({ stillsRef }: { stillsRef: StillsRef }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    stillsRef.current = () =>
      new Promise((resolve) => {
        const give = (still: HTMLCanvasElement | null) => {
          off();
          clearTimeout(timer);
          resolve(still);
        };
        const off = addAfterEffect(() => {
          const src = gl.domElement;
          const copy = document.createElement("canvas");
          copy.width = src.width;
          copy.height = src.height;
          copy.getContext("2d")?.drawImage(src, 0, 0);
          give(copy);
        });
        const timer = setTimeout(() => give(null), 1500);
      });
    return () => {
      stillsRef.current = null;
    };
  }, [gl, stillsRef]);
  return null;
}

function AutoQuality() {
  const tier = useQuality((s) => s.tier);
  const forced = useQuality((s) => s.forced);
  const [armed, setArmed] = useState<string | null>(null);
  useEffect(() => {
    if (forced || tier === "low") return;
    const id = setTimeout(() => setArmed(tier), 3000);
    return () => clearTimeout(id);
  }, [forced, tier]);
  if (armed !== tier) return null;
  return <PerformanceMonitor key={tier} onDecline={() => useQuality.getState().lower()} />;
}

export default function GameScene({ game, clock, venue, mode, stillsRef }: Props & { venue: SceneId; mode: Mode; stillsRef: StillsRef }) {
  const quality = QUALITY[useQuality((s) => s.tier)];
  const [juice] = useState(() => new Juice());
  // As on the rest of the site: edges are smoothed in the finishing passes, so the canvas needs no multisampling.
  const [gl] = useState(() => ({ antialias: false, powerPreference: "high-performance" as const }));
  return (
    <Canvas shadows dpr={quality.dpr} camera={{ position: [0, 3.4, 11], fov: 62, near: 0.1, far: FAR }} gl={gl}>
      <Driver game={game} clock={clock} juice={juice} />
      {/* The location as the rest of the site draws it: sky, light, haze, its court and its landmark. */}
      <Suspense fallback={null}>
        <World key={venue} id={venue} contact={false} />
      </Suspense>
      <Net />
      <Players game={game} clock={clock} mode={mode} />
      <GameBall game={game} clock={clock} />
      <BallTrail game={game} clock={clock} juice={juice} />
      <TimingRing game={game} clock={clock} />
      <Shockwave clock={clock} juice={juice} />
      <AimMark game={game} />
      <AimMark game={game} preview />
      <FollowCamera game={game} juice={juice} />
      <AutoQuality />
      <Stills stillsRef={stillsRef} />
    </Canvas>
  );
}
