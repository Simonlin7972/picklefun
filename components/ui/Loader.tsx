"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { bucket, track } from "@/lib/analytics";
import { useBoot } from "@/lib/boot";
import { playHit, unlockAudio } from "@/lib/sound";
import type { Bilingual } from "@/lib/zones";
import { useRestored } from "../useAppState";
import { LOGO_HOLES, Logo } from "./Logo";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  code: { zh: "下載球場中…", en: "Downloading the court…", ja: "コートをダウンロード中…", vi: "Đang tải sân…", es: "Descargando la pista…", ko: "코트 다운로드 중…" },
  build: { zh: "搭建球場中…", en: "Building the court…", ja: "コートを組み立て中…", vi: "Đang dựng sân…", es: "Construyendo la pista…", ko: "코트 짓는 중…" },
  sub: { zh: "一起匹克坊，打球沒煩惱！", en: "Pickleball, made easy", ja: "ピックルボールを、かんたんに", vi: "Chơi pickleball thật dễ", es: "Pickleball, fácil", ko: "피클볼, 쉽고 재밌게!" },
} satisfies Record<string, Bilingual>;

/**
 * The least time the loading screen stays up, so a quick start reads as loading and not as a flash.
 * Short: the court itself takes longer than this to come up, so the screen goes as soon as it is there.
 */
const MIN_MS = 900;
/** Once the ball has flown in this tab, later loads only fade out, and this quickly, in ms. */
const QUICK_MS = 300;
/** Remembers, for this tab, that the ball has already flown. */
const FLOWN_KEY = "pf-loader-flown";
/** The ball waits for its next landing to be hit only if that is this close, in ms; otherwise it is hit in the air. */
const LANDING_WAIT_MS = 350;

/*
 * The way out: on the ball's next landing a paddle swings in and hits it at the viewer. It turns
 * a little as it comes, and the court shows through one of its holes, which grows until it is
 * the whole screen.
 */

/** The paddle's swing, from coming in to meeting the ball, in ms; the ball pops up meanwhile. */
const HIT_MS = 190;
/** The ball's flight after the hit, in ms. */
const FLIGHT_MS = 600;
/** The paddle's follow-through after the hit, fading as it goes, in ms. */
const FOLLOW_MS = 170;
/** How high the ball pops off its last landing before the paddle meets it, in px. */
const LIFT = 16;
/**
 * The paddle's turn about the end of its handle, in degrees: lying off to the lower right as it
 * comes in, tilted left behind the ball at the hit, then carried on up and to the left. The ball
 * leaves the way the paddle is going.
 */
const SWING_FROM = 50;
const SWING_HIT = -28;
const SWING_TO = -72;
/** The paddle drawing's box, the middle of its face and the end of its handle, in its own units. */
const PADDLE_W = 58;
const PADDLE_H = 104;
const FACE = { x: 29, y: 33 };
const BUTT = { x: 29, y: 100 };
/** px per unit of the paddle drawing: its face a little wider than the 64px ball, as a real one is. */
const PADDLE_PX = 1.4;
/** The ball's radius, as a share of the logo's box (see Logo). */
const BALL_R = 22 / 48;
/**
 * The hole the viewer goes through: one of the inner ring, down and to the right of the middle,
 * so the ball's centre swings off to the upper left and it seems to rush past the viewer's left
 * shoulder rather than straight into the eye. Its offset from the centre and its smaller
 * radius, as shares of the logo's box.
 */
const [GATE_D, GATE_DEG, GATE_RX] = LOGO_HOLES[3];
const GATE_X = (GATE_D * Math.cos((GATE_DEG * Math.PI) / 180)) / 48;
const GATE_Y = (GATE_D * Math.sin((GATE_DEG * Math.PI) / 180)) / 48;
const GATE_R = GATE_RX / 48;
/** How far the ball turns in flight, in degrees: a little spin, not a whirl. */
const SPIN = 40;

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInCubic = (t: number) => t ** 3;
const easeOutQuad = (t: number) => 1 - (1 - t) ** 2;
/** One round of the ball's bounce, in ms (loader-bounce in app/globals.css). */
const BOUNCE_MS = 2300;
/** When in a round the ball meets the ground, as shares of it; after the last it rests until REST_END. */
const LOADER_CONTACTS = [0.1832, 0.4187, 0.5687, 0.6642];
const REST_END = 0.8168;

/** How long until the bouncing ball next meets the ground, so the flight takes off from a landing. */
const toLanding = (svg: Element | null) => {
  const time = svg?.getAnimations()[0]?.currentTime;
  if (typeof time !== "number") return 0;
  const at = (time % BOUNCE_MS) / BOUNCE_MS;
  const last = LOADER_CONTACTS[LOADER_CONTACTS.length - 1];
  if (at >= last && at <= REST_END) return 0;
  const next = LOADER_CONTACTS.find((c) => c >= at) ?? 1 + LOADER_CONTACTS[0];
  return (next - at) * BOUNCE_MS;
};
/**
 * Fainter copies of the ball where it was a moment ago, drawn behind it: a motion blur that
 * streaks out from the middle, as a ball rushing at the eye leaves. The later, the fainter.
 */
const TRAIL = [0.34, 0.2, 0.11, 0.05];
/** How far back in time each copy of the trail is, in ms. */
const TRAIL_MS = 14;

/**
 * Covers the page with the brand and a progress bar until the 3D court is on screen,
 * so nobody stares at a blank canvas. It is in the server-rendered page, so it shows
 * before any script has run.
 */
export function Loader() {
  const canvas = useBoot((s) => s.canvas);
  const ready = useBoot((s) => s.ready);
  // The language is only known once the address and saved preferences are read, so words wait for that.
  const restored = useRestored();
  const lang = useLang();
  const [progress, setProgress] = useState(0.06);
  const [held, setHeld] = useState(true);
  const [gone, setGone] = useState(false);
  // Set once on the client: whoever asks for less motion gets the plain fade instead of the flight,
  // and so does a load after the first in this tab, which also fades quicker.
  const [calm, setCalm] = useState(false);
  const [flown, setFlown] = useState(false);
  const done = ready && !held;
  const fly = done && !calm && !flown;
  // Set once the bouncing ball has landed, which is when it takes off at the viewer.
  const [launched, setLaunched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const paddle = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the media query is only readable on the client
    setCalm(matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      setFlown(sessionStorage.getItem(FLOWN_KEY) === "1");
    } catch {}
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setHeld(false), MIN_MS);
    return () => clearTimeout(id);
  }, []);

  // Downloading the scene and compiling it cannot be measured, so the bar eases towards
  // a ceiling for each stage and jumps ahead as a stage finishes.
  useEffect(() => {
    if (done) return;
    const ceiling = canvas ? 0.94 : 0.62;
    const id = setInterval(() => setProgress((p) => p + (ceiling - p) * 0.06), 100);
    return () => clearInterval(id);
  }, [canvas, done]);

  // How long people wait for the court, from the first byte of the page: slow phones give up here.
  useEffect(() => {
    if (ready) track("scene_ready", { ms: bucket(performance.now(), [2000, 4000, 6000, 10000, 20000]) });
  }, [ready]);

  // Once the court is up, with less motion asked for: fade out, then leave the page.
  useEffect(() => {
    if (!done || fly) return;
    const id = setTimeout(() => setGone(true), flown ? QUICK_MS : 600);
    return () => clearTimeout(id);
  }, [done, fly, flown]);

  // Browsers keep a page quiet until the visitor has touched it, so a tap or key while the court
  // loads is what lets the paddle's hit be heard.
  useEffect(() => {
    const wake = () => unlockAudio();
    window.addEventListener("pointerdown", wake, { once: true });
    window.addEventListener("keydown", wake, { once: true });
    return () => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);

  // The court is up: if the ball is about to land, wait for that, then hold it there and send it
  // off; otherwise it is hit where it is, in the air, so nobody waits on the bounce.
  useEffect(() => {
    if (!fly) return;
    try {
      sessionStorage.setItem(FLOWN_KEY, "1");
    } catch {}
    const svg = ball.current?.querySelector(".loader-ball") ?? null;
    const landing = toLanding(svg);
    const id = setTimeout(() => {
      svg?.getAnimations().forEach((a) => a.pause());
      ball.current?.querySelector(".loader-shadow")?.getAnimations().forEach((a) => a.pause());
      setLaunched(true);
    }, landing <= LANDING_WAIT_MS ? landing : 0);
    return () => clearTimeout(id);
  }, [fly]);

  // Then a paddle swings in and hits the ball at the viewer. A large copy of the ball takes the
  // small one's place and is moved frame by frame, so it is drawn sharp at every size rather
  // than stretched.
  useLayoutEffect(() => {
    const el = flyer.current;
    const small = ball.current;
    const cover = box.current;
    if (!launched || !el || !small || !cover) return;
    const area = cover.getBoundingClientRect();
    // The ball itself, wherever its bounce left it, rather than the box it bounces in.
    const from = (small.querySelector(".loader-ball") ?? small).getBoundingClientRect();
    small.style.visibility = "hidden";
    const size = from.width;
    const x0 = from.left - area.left + size / 2;
    const y0 = from.top - area.top + size / 2;
    const xc = area.width / 2;
    const yc = area.height / 2;
    // The farthest corner from the screen's middle: the hole is through once it reaches there.
    const far = Math.hypot(area.width / 2, area.height / 2);
    const end = (far * 1.08) / (GATE_R * size);
    // The ball at the hit, just off the ground.
    const xh = x0;
    const yh = y0 - LIFT;
    // Where the ball is, how big and how far turned, a given time (in ms) into the exit.
    const pose = (ms: number) => {
      if (ms < HIT_MS) return { x: x0, y: y0 - LIFT * easeOutQuad(ms / HIT_MS), scale: 1, turn: 0 };
      const u = Math.min(1, (ms - HIT_MS) / FLIGHT_MS);
      // Growth by equal ratios, sped up, reads as something coming straight at you. It starts
      // squeezed a little from the hit.
      const e = u ** 2.2;
      const scale = 0.86 * (end / 0.86) ** e;
      const turn = SPIN * e;
      // The ball is steered so that its side hole, turned with it, ends up on the screen's middle.
      const a = (turn * Math.PI) / 180;
      const gx = (GATE_X * Math.cos(a) - GATE_Y * Math.sin(a)) * size * scale;
      const gy = (GATE_X * Math.sin(a) + GATE_Y * Math.cos(a)) * size * scale;
      const m = easeOutCubic(Math.min(1, u * 1.6));
      return { x: xh + (xc - gx - xh) * m, y: yh + (yc - gy - yh) * m, scale, turn };
    };
    const place = (node: HTMLElement, { x, y, scale, turn }: ReturnType<typeof pose>) => {
      node.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${turn}deg) scale(${scale})`;
    };

    // The paddle turns about the end of its handle, which is set so that at the hit the middle
    // of its face is right behind the ball.
    const hit = (SWING_HIT * Math.PI) / 180;
    const arm = (BUTT.y - FACE.y) * PADDLE_PX;
    const px = xh - arm * Math.sin(hit);
    const py = yh + arm * Math.cos(hit);
    const swing = (ms: number) => {
      if (ms < HIT_MS) return { deg: SWING_FROM + (SWING_HIT - SWING_FROM) * easeInCubic(ms / HIT_MS), alpha: Math.min(1, ms / 50) };
      const f = Math.min(1, (ms - HIT_MS) / FOLLOW_MS);
      return { deg: SWING_HIT + (SWING_TO - SWING_HIT) * easeOutCubic(f), alpha: 1 - f };
    };
    const bat = paddle.current;
    const flash = burst.current;
    const swingTo = (ms: number) => {
      if (!bat) return;
      const { deg, alpha } = swing(ms);
      bat.style.transform = `translate(${px - BUTT.x * PADDLE_PX}px, ${py - BUTT.y * PADDLE_PX}px) rotate(${deg}deg)`;
      bat.style.opacity = String(alpha);
    };
    if (flash) {
      flash.style.left = `${xh}px`;
      flash.style.top = `${yh}px`;
    }

    // Wakes the sound as the swing starts, where the browser allows it, so it is running by the hit.
    unlockAudio();

    const copies = Array.from(el.children) as HTMLElement[];
    const main = copies[copies.length - 1];
    const trail = copies.slice(0, -1).reverse();
    // In the small ball's place, and the paddle at the start of its swing, before the first frame is painted.
    place(main, pose(0));
    main.style.opacity = "1";
    swingTo(0);
    let shown = true;
    let struck = false;
    let frame = 0;
    const t0 = performance.now();
    const total = HIT_MS + FLIGHT_MS;
    const step = (now: number) => {
      const ms = Math.min(total, now - t0);
      const at = pose(ms);
      place(main, at);
      swingTo(ms);
      // A ring bursts out from the ball as the paddle meets it.
      if (!struck && ms >= HIT_MS) {
        struck = true;
        // The pop of the paddle on the ball, a touch to the right, where the paddle came from.
        playHit(1, 0.2);
        flash?.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.7)", opacity: 0.9 },
            { transform: "translate(-50%, -50%) scale(2.4)", opacity: 0 },
          ],
          { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
        );
      }
      const { x, y, scale } = at;
      const reach = Math.max(Math.hypot(x, y), Math.hypot(area.width - x, y), Math.hypot(x, area.height - y), Math.hypot(area.width - x, area.height - y));
      // The trail only shows in flight. It fades as the ball comes to fill the screen, before its
      // copies would stack up as rings inside the big holes, and goes once the court opens up.
      const fill = (BALL_R * size * scale) / reach;
      const fade = Math.min(1, Math.max(0, (1 - fill) / 0.5));
      trail.forEach((copy, i) => {
        const back = ms - (i + 1) * TRAIL_MS;
        const on = shown && back > HIT_MS && fade > 0;
        copy.style.opacity = on ? String(TRAIL[i] * fade) : "0";
        if (on) place(copy, pose(back));
      });
      // Once the ball fills the screen the backdrop behind it goes, so its holes open onto the court.
      if (shown && BALL_R * size * scale >= reach) {
        shown = false;
        cover.style.background = "transparent";
      }
      if (ms < total) frame = requestAnimationFrame(step);
      else setGone(true);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [launched]);

  // Tell the page the court is all there is to see now, for whatever waits on that.
  useEffect(() => {
    if (gone) useBoot.setState({ revealed: true });
  }, [gone]);

  if (gone) return null;
  const shown = done ? 1 : progress;
  // The words follow the bar, so a court that is up at once still reads as two stages.
  const stage = canvas && progress > 0.5 ? COPY.build : COPY.code;
  return (
    <div
      ref={box}
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden bg-[radial-gradient(ellipse_at_center,var(--color-page-glow)_0%,var(--color-page)_75%)] transition-opacity ${flown ? "duration-300" : "duration-500"} ${
        done ? `pointer-events-none ${fly ? "" : "opacity-0"}` : ""
      }`}
    >
      {/* Flying out, the words and the bar clear away first, leaving the ball. */}
      <div className={`flex flex-col items-center gap-3 transition-opacity duration-150 ${fly ? "[&>p]:opacity-0" : ""}`}>
        {/* The ball's lowest point is 2.5px above the bottom of its box, so the shadow is centred there, behind it. */}
        <div ref={ball} className="relative h-[68px] w-16">
          <span className="loader-shadow absolute left-1/2 top-[58px] h-2 w-11 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" aria-hidden />
          <Logo className="loader-ball absolute left-0 top-0 h-16 w-16" />
        </div>
        {launched && (
          <>
            {/* The paddle swings in behind the ball, and the ring of the hit sits between them. */}
            <div ref={paddle} className="pointer-events-none absolute left-0 top-0 z-[5]" style={{ width: PADDLE_W * PADDLE_PX, height: PADDLE_H * PADDLE_PX, transformOrigin: `${BUTT.x * PADDLE_PX}px ${BUTT.y * PADDLE_PX}px`, opacity: 0 }} aria-hidden>
              <Paddle />
            </div>
            <div ref={burst} className="pointer-events-none absolute z-[6] h-20 w-20 rounded-full border-[3px] border-accent opacity-0" aria-hidden />
          </>
        )}
        {launched && (
          <div ref={flyer} className="pointer-events-none absolute inset-0 z-10" aria-hidden>
            {/* The trail first, so the ball itself is drawn on top. */}
            {[...TRAIL, 1].map((_, i) => (
              <div key={i} className="absolute left-0 top-0 h-16 w-16 origin-center" style={{ opacity: 0 }}>
                <Logo className="h-full w-full" />
              </div>
            ))}
          </div>
        )}
        <p className="font-brand text-4xl font-extrabold leading-none text-ink">
          Pickle<span className="text-accent">Fun</span>
        </p>
        <p className={`h-5 text-sm text-ink-caption transition-opacity ${restored ? "opacity-100" : "opacity-0"}`}>{tr(COPY.sub, lang)}</p>
      </div>
      <div className={`flex w-56 flex-col items-center gap-2 transition-opacity duration-150 ${fly ? "opacity-0" : ""}`}>
        <div
          role="progressbar"
          aria-label={restored ? tr(stage, lang) : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shown * 100)}
          className="h-1.5 w-full overflow-hidden rounded-full bg-fill-strong"
        >
          <div className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out" style={{ width: `${shown * 100}%` }} />
        </div>
        <p className={`h-4 text-xs text-ink-hint transition-opacity ${restored ? "opacity-100" : "opacity-0"}`} aria-hidden>
          {tr(stage, lang)}
        </p>
      </div>
    </div>
  );
}

/** A pickleball paddle seen face-on: a dark face with a lime edge guard, on a wrapped handle. */
function Paddle() {
  return (
    <svg viewBox={`0 0 ${PADDLE_W} ${PADDLE_H}`} className="h-full w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
      <defs>
        <linearGradient id="loader-paddle-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#334155" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      {/* The handle, wrapped in grip tape, and the throat where it meets the face. */}
      <rect x="22" y="60" width="14" height="42" rx="5" fill="#0b1220" />
      <path d="M23 70 l12 -5 M23 78 l12 -5 M23 86 l12 -5 M23 94 l12 -5" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="2" strokeLinecap="round" />
      <rect x="20" y="58" width="18" height="6" rx="2" fill="#1e293b" />
      {/* The face, its edge guard, and a sheen across the top. */}
      <rect x="3" y="3" width="52" height="60" rx="21" fill="url(#loader-paddle-face)" stroke="var(--color-accent)" strokeWidth="3" />
      <path d="M12 20 C 16 11, 28 8, 38 10" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}
