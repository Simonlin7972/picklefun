"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { addAfterEffect, Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { GameClock } from "@/lib/game/clock";
import { keepInFrame } from "@/lib/game/frame";
import { COMBO_STEP, type Mode, type Practice, type Seat } from "@/lib/game/practice";
import { PERFECT, WINDOW } from "@/lib/game/shot";
import { CHARGED, SPECIALS } from "@/lib/game/special";
import { LIME } from "@/lib/brand";
import { GAME, PALETTE } from "@/lib/tokens";
import { QUALITY, useQuality } from "@/lib/quality";
import { SCENES, type SceneId } from "@/lib/scenes";
import { COURT } from "@/lib/court";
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
  /** A power shot's camera: low, riding behind the ball until this game time. */
  cine: { until: number; side: 1 | -1; fresh: boolean } | null = null;

  kick(amount: number) {
    this.shake = Math.max(this.shake, amount);
  }

  settle(dt: number) {
    this.shake *= Math.exp(-dt * 10);
  }

  impact(pos: V3, at: number, color: string) {
    this.wave = { pos, at, color };
  }

  /** Cuts to ride behind a power shot, off to the side it lands on. */
  follow(until: number, land: V3 | undefined) {
    this.cine = { until, side: (land?.[0] ?? 1) < 0 ? -1 : 1, fresh: true };
  }

  /** Back to the usual view. */
  cut() {
    this.cine = null;
  }

  /** True once, on the first frame of a power shot's view: the moment to cut rather than glide. */
  cutIn() {
    if (!this.cine?.fresh) return false;
    this.cine.fresh = false;
    return true;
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
        juice.follow(f.landsAt + 0.35, f.land);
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

    mat.current.color.set(juice.color ?? (juice.hot ? LIME : GAME.trail));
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
    mat.current.color.set(game.charged ? CHARGED : perfect ? LIME : PALETTE.white);
    mat.current.opacity = perfect || game.charged ? 1 : 0.85;
  });
  return (
    <mesh ref={ref} renderOrder={10}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial ref={mat} transparent depthTest={false} toneMapped={false} />
    </mesh>
  );
}

/**
 * In doubles, where you play both players on your side: a ring at the feet of the one the ball is
 * coming to, so it is plain who swings. Gold while the meter is full, like the timing ring.
 */
function UpRing({ game }: Pick<Props, "game">) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const shown = useRef(0);
  useFrame((_, dt) => {
    const m = ref.current;
    if (!m || !mat.current) return;
    const on = game.mode === "doubles" && game.toYou && !game.swung;
    shown.current += ((on ? 1 : 0) - shown.current) * (1 - Math.exp(-dt * 10));
    m.visible = shown.current > 0.02;
    if (!m.visible) return;
    // Once the swing is made it fades where it was, rather than jumping to whoever hits next.
    if (on) {
      const p = game.pos[game.receiver];
      m.position.set(p[0], 0.02, p[2]);
      mat.current.color.set(game.charged ? CHARGED : LIME);
    }
    mat.current.opacity = 0.9 * shown.current;
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} renderOrder={5}>
      <ringGeometry args={[0.42, 0.56, 48]} />
      <meshBasicMaterial ref={mat} transparent depthWrite={false} toneMapped={false} />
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
    mat.current.color.set(a.outcome === "in" ? (preview ? PALETTE.white : GAME.landedIn) : GAME.landedOut);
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
/**
 * On the start screen the view stands higher and further back, so the whole court and the rally
 * on it sit clear of the menu at the bottom.
 */
const OVERVIEW = {
  portrait: { at: [0, 4.6, 16] as V3, look: [0, 0.6, 6] as V3, fov: 62 },
  // A wide window has a short menu along the bottom: the court sits above it, the landmark behind.
  landscape: { at: [0, 4.4, 13.5] as V3, look: [0, 0, 4.6] as V3, fov: 62 },
};

/**
 * In play the view stands behind you, a little over your right shoulder, and turns with you as
 * you run. When the ball goes wide or deep it steps back to keep both in view. Around the moment
 * you hit it holds still, so a swipe always means the same thing on screen.
 */
const FOLLOW = { portrait: { back: 5.6, up: 4.1, shoulder: 0.35 }, landscape: { back: 4.4, up: 3.1, shoulder: 0.6 } };
/** How long before the hit the view stops reacting to the ball (game seconds). */
const STEADY = 0.45;
/** In doubles, how far toward the player who is up the view turns: a share of their distance from the middle. */
const TURN = 0.6;
/**
 * Whoever is about to hit, and where they meet the ball, stay within this share of the frame's
 * half-width: a ball pulling them out past the sideline turns the view after them.
 */
const IN_FRAME = 0.72;
/**
 * As the ball comes to you the view leans in, over the second before it steadies, then eases back
 * after the hit. A run of perfect hits brings it lower and closer, a step at a time, up to this
 * many; a broken run lets it settle back. Each is a share of the usual height and distance.
 */
const LEAN = { lead: 1, up: 0.06, back: 0.12 };
const HEAT = { most: 9, up: 0.2, back: 0.1 };
/** A point won: the view swings round you and back, this far (radians), over this long (game seconds). */
const ORBIT = { angle: Math.PI * 0.6, seconds: 1.1, radius: 4.2, up: 1.9 };
/** A power shot, ridden from behind and to one side: how far out, how high over the ball, how far behind it. */
const CINE = { out: 1.6, up: 0.9, floor: 1.6, behind: 4.2, fov: 55 };

const smoothstep = (x: number) => x * x * (3 - 2 * x);

function FollowCamera({ game, clock, juice }: Props & { juice: Juice }) {
  const smooth = useRef<V3 | null>(null);
  const aim = useRef<V3 | null>(null);
  /** How far the view has stepped back for a wide or deep ball, 0 to 1, and where it looks across. */
  const wide = useRef({ back: 0, look: 0 });
  /** In doubles, how far the view has turned toward the one of your two the ball is coming to. */
  const turn = useRef(0);
  /** How far the view has leaned in for the ball coming, and dropped for the combo, 0 to 1. */
  const lean = useRef({ in: 0, heat: 0 });
  /** The point win being celebrated, and which way round the view goes. */
  const orbit = useRef<{ at: number; dir: 1 | -1 } | null>(null);
  const seenWin = useRef(-1);
  // Shaking the view, or swinging it about, can make some people feel sick; they asked their system for less motion.
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useFrame(({ camera, size, clock: frameClock }, dt) => {
    const now = clock.now;
    const p = game.pos.near;
    const portrait = size.height > size.width;
    const f = FOLLOW[portrait ? "portrait" : "landscape"];
    // In doubles it frames your side as a team: between the two of you, and behind the one further back.
    const m = game.mode === "doubles" ? game.pos.nearMate : p;
    // In doubles it turns a little toward whichever of your two the ball is coming to.
    const wantTurn = game.mode === "doubles" && game.toYou && !game.swung ? (game.pos[game.receiver][0] - (p[0] + m[0]) * 0.5) * TURN : 0;
    turn.current += (wantTurn - turn.current) * (1 - Math.exp(-dt * 3));
    const cx = (p[0] + m[0]) * 0.5 * 0.85 + turn.current;
    const baseZ = Math.max(p[2], m[2], 2.6);

    // The ball wide of you, or past you, or long: step back and look its way. Held still near the hit.
    const ball = game.ball(now);
    const c = game.contact;
    const steady = game.toYou && !game.swung && !!c && c.at - now < STEADY;
    if (!steady && !game.demo) {
      const across = Math.abs(ball[0] - cx);
      const past = ball[2] - (baseZ + 0.5);
      const wantBack = Math.min(1, Math.max(0, (across - 2.6) / 3) + Math.max(0, past / 3));
      const wantLook = Math.max(-1.6, Math.min(1.6, (ball[0] - cx) * 0.3));
      const kw = 1 - Math.exp(-dt * 2.5);
      wide.current.back += (wantBack - wide.current.back) * kw;
      wide.current.look += (wantLook - wide.current.look) * kw;
    }
    const w = wide.current;
    // Leaning in for the ball and dropping for the combo are motion too: not for those who asked for less.
    const ln = lean.current;
    const left = c ? c.at - now : Infinity;
    const wantIn = calm || game.demo || !game.toYou || game.swung ? 0 : smoothstep(Math.min(1, Math.max(0, 1 - (left - STEADY) / LEAN.lead)));
    const wantHeat = calm || game.demo ? 0 : Math.min(game.perfects, HEAT.most) / HEAT.most;
    ln.in += (wantIn - ln.in) * (1 - Math.exp(-dt * (wantIn > ln.in ? 5 : 2.5)));
    ln.heat += (wantHeat - ln.heat) * (1 - Math.exp(-dt * 1.5));
    const up = f.up * (1 - LEAN.up * ln.in - HEAT.up * ln.heat);
    const back = f.back * (1 - LEAN.back * ln.in - HEAT.back * ln.heat);
    const follow: V3 = [cx + f.shoulder, up + w.back * 0.9, baseZ + back + (m === p ? 0 : 0.5) + w.back * 2];
    // Aimed low enough that the far court sits in the upper half and little sky shows.
    const followLook: V3 = [cx * 0.45 + w.look, 0, -1.2];

    let want = follow;
    let wantLook = followLook;
    let rate = 4;
    let fov = portrait ? 62 : 48;

    if (game.demo) {
      const overview = OVERVIEW[portrait ? "portrait" : "landscape"];
      want = overview.at;
      wantLook = overview.look;
      rate = 2;
      fov = overview.fov;
      juice.cut();
      orbit.current = null;
      seenWin.current = game.wonAt;
    } else if (!calm) {
      // A point won: swing round you and back before the next ball.
      if (game.wonAt !== seenWin.current) {
        seenWin.current = game.wonAt;
        if (game.wonAt >= 0) orbit.current = { at: game.wonAt, dir: p[0] > 0 ? -1 : 1 };
      }
      const cine = juice.cine;
      const o = orbit.current;
      if (cine && (now > cine.until || game.toYou || game.over)) juice.cut();
      if (o && (now > o.at + ORBIT.seconds || now < o.at || game.toYou)) orbit.current = null;
      if (juice.cine) {
        // A power shot: cut down low, off to one side, and ride along behind the ball.
        const k = juice.cine;
        want = [ball[0] * 0.5 + k.side * CINE.out, Math.max(CINE.floor, ball[1] + CINE.up), ball[2] + CINE.behind];
        wantLook = [ball[0] * 0.7, ball[1] * 0.4, ball[2] - 3];
        fov = CINE.fov;
        rate = 7;
        if (juice.cutIn()) {
          smooth.current = [...want];
          aim.current = [...wantLook];
        }
      } else if (orbit.current) {
        const u = Math.min(1, (now - orbit.current.at) / ORBIT.seconds);
        const lift = Math.sin(Math.PI * u);
        const turn = ORBIT.angle * smoothstep(lift) * orbit.current.dir;
        const ox = follow[0] - p[0];
        const oz = follow[2] - p[2];
        const r = Math.hypot(ox, oz) + (ORBIT.radius - Math.hypot(ox, oz)) * lift;
        const a0 = Math.atan2(ox, oz) + turn;
        want = [p[0] + Math.sin(a0) * r, follow[1] + (ORBIT.up - follow[1]) * lift, p[2] + Math.cos(a0) * r];
        const chest: V3 = [p[0], 1.1, p[2]];
        wantLook = [followLook[0] + (chest[0] - followLook[0]) * lift, followLook[1] + (chest[1] - followLook[1]) * lift, followLook[2] + (chest[2] - followLook[2]) * lift];
        rate = 8;
      }
    } else {
      juice.cut();
    }

    // A wide ball can pull the one hitting it off a tall screen, which sees little across: turn
    // after them, so both they and the point where they meet it stay in view.
    if (!game.demo && !juice.cine && !orbit.current && game.toYou && !game.swung && c) {
      wantLook = keepInFrame(want, wantLook, [game.pos[game.receiver], c.pos], fov, size.width / size.height, IN_FRAME);
    }

    const s = (smooth.current ??= [...want]);
    const l = (aim.current ??= [...wantLook]);
    // Into a game from the start screen the view swoops down behind you; back out, it rises again.
    const k = 1 - Math.exp(-dt * rate);
    for (let i = 0; i < 3; i++) {
      s[i] += (want[i] - s[i]) * k;
      l[i] += (wantLook[i] - l[i]) * k;
    }
    // A hit shakes the view a little, and the shake dies away fast.
    juice.settle(dt);
    const t = frameClock.elapsedTime;
    const j = calm ? 0 : juice.shake;
    const ox = j * Math.sin(t * 57);
    const oy = j * Math.sin(t * 71 + 1.3) * 0.7;
    camera.position.set(s[0] + ox, s[1] + oy, s[2]);
    camera.lookAt(_look.set(l[0] + ox * 0.5, l[1] + oy * 0.5, l[2]));
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov += (fov - cam.fov) * (1 - Math.exp(-dt * Math.max(rate, 3)));
      if (Math.abs(cam.fov - fov) < 0.05) cam.fov = fov;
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

/** How wide the stand-in court's lines are drawn, wider than the real ones so they read from the low camera. */
const STAND_IN_LINE = 0.06;

/**
 * Stands in while a location downloads and builds: its colours on a plain court under plain
 * light, so the players have somewhere to stand and the screen is never empty.
 */
function StandIn({ id }: { id: SceneId }) {
  const scene = SCENES[id];
  const { halfW, halfL, nvz, surroundHalfW, surroundHalfL } = COURT;
  const w = STAND_IN_LINE;
  // Each line as [x, z, width, depth]: sidelines, baselines, kitchen lines, centre lines.
  const lines: [number, number, number, number][] = [
    [-halfW, 0, w, halfL * 2 + w],
    [halfW, 0, w, halfL * 2 + w],
    [0, -halfL, halfW * 2, w],
    [0, halfL, halfW * 2, w],
    [0, -nvz, halfW * 2, w],
    [0, nvz, halfW * 2, w],
    [0, -(nvz + halfL) / 2, w, halfL - nvz],
    [0, (nvz + halfL) / 2, w, halfL - nvz],
  ];
  return (
    <>
      <color attach="background" args={[scene.fog.color]} />
      <fog attach="fog" args={[scene.fog.color, scene.fog.near, scene.fog.far]} />
      <hemisphereLight args={[scene.fill?.sky ?? PALETTE.white, scene.fill?.ground ?? "#3a3a3a", 1.1]} />
      <directionalLight position={[4, 10, 6]} intensity={1.6} color={scene.light.color} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color={scene.ground ?? scene.court.surround} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0}>
        <planeGeometry args={[surroundHalfW * 2, surroundHalfL * 2]} />
        <meshStandardMaterial color={scene.court.surround} roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.002}>
        <planeGeometry args={[halfW * 2, halfL * 2]} />
        <meshStandardMaterial color={scene.court.court} roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
        <planeGeometry args={[halfW * 2, nvz * 2]} />
        <meshStandardMaterial color={scene.court.kitchen} roughness={0.9} />
      </mesh>
      {lines.map(([x, z, lw, ld], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.005, z]}>
          <planeGeometry args={[lw, ld]} />
          <meshBasicMaterial color={scene.court.line} />
        </mesh>
      ))}
    </>
  );
}

/** Tells the page a location is on screen, a few frames after it mounts (the first ones compile its shaders). */
function Shown({ id, onShown }: { id: SceneId; onShown?: (id: SceneId) => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onShown?.(id);
  });
  return null;
}

export default function GameScene({
  game,
  clock,
  venue,
  mode,
  stillsRef,
  onShown,
}: Props & { venue: SceneId; mode: Mode; stillsRef: StillsRef; onShown?: (id: SceneId) => void }) {
  const quality = QUALITY[useQuality((s) => s.tier)];
  const [juice] = useState(() => new Juice());
  // As on the rest of the site: edges are smoothed in the finishing passes, so the canvas needs no multisampling.
  const [gl] = useState(() => ({ antialias: false, powerPreference: "high-performance" as const }));
  return (
    <Canvas shadows dpr={quality.dpr} camera={{ position: [0, 3.4, 11], fov: 62, near: 0.1, far: FAR }} gl={gl}>
      <Driver game={game} clock={clock} juice={juice} />
      {/* The location as the rest of the site draws it: sky, light, haze, its court and its landmark. */}
      <Suspense fallback={<StandIn id={venue} />}>
        <World key={venue} id={venue} contact={false} />
        <Shown key={`shown-${venue}`} id={venue} onShown={onShown} />
      </Suspense>
      <Net />
      <Players game={game} clock={clock} mode={mode} />
      <GameBall game={game} clock={clock} />
      <BallTrail game={game} clock={clock} juice={juice} />
      <TimingRing game={game} clock={clock} />
      <UpRing game={game} />
      <Shockwave clock={clock} juice={juice} />
      <AimMark game={game} />
      <AimMark game={game} preview />
      <FollowCamera game={game} clock={clock} juice={juice} />
      <AutoQuality />
      <Stills stillsRef={stillsRef} />
    </Canvas>
  );
}
