"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { GameClock } from "@/lib/game/clock";
import { multFor, Practice, type Feedback } from "@/lib/game/practice";
import { swipeToIntent, type ShotKind, type Swipe } from "@/lib/game/shot";
import { unlockAudio } from "@/lib/sound";
import { ChevronLeft } from "../ui/icons";

// three.js needs WebGL and `document`, so the court only renders in the browser.
const GameScene = dynamic(() => import("./GameScene"), { ssr: false });

const KIND: Record<ShotKind, string> = {
  dink: "吊小球",
  drop: "放小球",
  drive: "抽球",
  lob: "高吊球",
  smash: "殺球",
  block: "擋球",
};

const GRADE: Record<Feedback["grade"], { text: string; tone: string }> = {
  perfect: { text: "完美！", tone: "text-lime-300" },
  good: { text: "不錯", tone: "text-white" },
  early: { text: "太早", tone: "text-amber-300" },
  late: { text: "太晚", tone: "text-amber-300" },
  miss: { text: "沒接到", tone: "text-rose-300" },
  whiff: { text: "揮空了", tone: "text-rose-300" },
};

const OUTCOME = { net: "掛網", out: "出界", in: null } as const;

/** The finger's path; `live` while it is still down. */
type Trail = { points: [number, number][]; live: boolean };

/** What the last swipe measured, shown with ?debug for tuning the feel. */
type Debug = { len: number; speed: number; ms: number; dt: number | null; kind: ShotKind; depth: number; clearance: number };

export default function FingerPickle() {
  const [game] = useState(() => new Practice());
  const [clock] = useState(() => new GameClock());
  const [started, setStarted] = useState(false);
  const [hud, setHud] = useState({ score: 0, streak: 0, best: 0, mult: 1, feedback: null as Feedback | null });
  const [trail, setTrail] = useState<Trail | null>(null);
  const [debug, setDebug] = useState<Debug | null>(null);
  // Only ever shown after a swipe, so reading the address here cannot differ from the server's render.
  const [showDebug] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug"));
  const down = useRef<{ x: number; y: number; t: number; id: number } | null>(null);

  // With ?debug the practice is reachable from the console, to replay swipes while tuning.
  useEffect(() => {
    if (showDebug) Object.assign(window, { fp: game, fpClock: clock });
  }, [game, clock, showDebug]);
  useEffect(
    () => game.subscribe(() => setHud({ score: game.score, streak: game.streak, best: game.best, mult: multFor(game.perfects), feedback: game.feedback })),
    [game],
  );

  // The trail fades out shortly after the finger lifts.
  useEffect(() => {
    if (!trail || trail.live) return;
    const id = setTimeout(() => setTrail(null), 260);
    return () => clearTimeout(id);
  }, [trail]);

  const start = () => {
    unlockAudio();
    setStarted(true);
    game.begin(clock.at(performance.now() / 1000), Math.floor(Math.random() * 1e9));
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!started) return;
    // Keeps the swipe ours if the finger slides off an edge. A pointer the browser no longer tracks cannot be captured.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    down.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    setTrail({ points: [[e.clientX, e.clientY]], live: true });
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (down.current?.id !== e.pointerId) return;
    setTrail((t) => (t ? { ...t, points: [...t.points.slice(-24), [e.clientX, e.clientY]] } : t));
  };

  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    down.current = null;
    const swipe: Swipe = { dx: e.clientX - d.x, dy: e.clientY - d.y, ms: e.timeStamp - d.t, h: window.innerHeight };
    // The hit happens when the finger lifts, judged on the game's clock, which a hit-stop can pause.
    const at = clock.at(e.timeStamp / 1000);
    const contact = game.contact;
    const result = game.swipe(swipe, at);
    if (result !== "ignored" && "vibrate" in navigator) navigator.vibrate(result === "whiff" ? 30 : game.feedback?.grade === "perfect" ? [14, 40, 10] : 12);
    const intent = swipeToIntent(swipe);
    const len = Math.hypot(swipe.dx, swipe.dy) / swipe.h;
    setDebug({ len, speed: len / (Math.max(swipe.ms, 16) / 1000), ms: swipe.ms, dt: contact ? at - contact.at : null, kind: intent.kind, depth: intent.depth, clearance: intent.clearance });
    setTrail((t) => (t ? { ...t, live: false } : t));
  };

  const fb = hud.feedback;
  const outcome = fb?.outcome ? OUTCOME[fb.outcome] : null;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-slate-900 text-white" style={{ touchAction: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
      <style>{`@keyframes fp-pop { from { opacity: 0; transform: scale(0.6) } 60% { opacity: 1; transform: scale(1.08) } to { transform: scale(1) } }
@keyframes fp-bump { from { transform: scale(1.25) } to { transform: scale(1) } }`}</style>
      <div className="absolute inset-0">
        <GameScene game={game} clock={clock} />
      </div>

      {/* Everything that is touched lands here, over the court. */}
      <div
        className="absolute inset-0"
        style={{ touchAction: "none" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          // The browser took the finger away (a system gesture, a lost capture): drop the swipe and its trail.
          down.current = null;
          setTrail(null);
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {trail && trail.points.length > 1 && (
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            <polyline
              points={trail.points.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="white"
              strokeOpacity={trail.live ? 0.7 : 0.25}
              strokeWidth={10}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Score */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between px-5 pt-[max(env(safe-area-inset-top),16px)]">
        <div className="flex items-start gap-3">
          {/* Back to the court. It sits above the swipe layer and takes its own taps. */}
          <Link
            href="/"
            aria-label="回首頁"
            className="pointer-events-auto -ml-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white ring-1 ring-white/15 backdrop-blur-sm transition active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="text-xs tracking-widest text-white/70">分數</div>
            <div className="flex items-baseline gap-2">
              {/* Keyed on the score, so it bumps each time it goes up. */}
              <div key={hud.score} className={`font-[family-name:var(--font-baloo)] text-5xl leading-none drop-shadow ${hud.score ? "animate-[fp-bump_0.25s_ease-out]" : ""}`}>
                {hud.score}
              </div>
              {hud.mult > 1 && (
                <div key={hud.mult} className="animate-[fp-pop_0.35s_ease-out_both] rounded-full bg-lime-300 px-2 py-0.5 font-[family-name:var(--font-baloo)] text-lg leading-tight text-slate-900 shadow-[0_0_16px_rgba(217,255,58,0.6)]">
                  ×{hud.mult}
                </div>
              )}
            </div>
            <div className="mt-1 text-xs text-white/70">連續回擊 {hud.streak}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs tracking-widest text-white/70">最佳</div>
          <div className="font-[family-name:var(--font-baloo)] text-2xl leading-none drop-shadow">{hud.best}</div>
        </div>
      </div>

      {/* What just happened */}
      {fb && started && (
        <div key={fb.id} className="pointer-events-none absolute inset-x-0 top-[30%] flex flex-col items-center gap-1 animate-[fp-pop_0.45s_ease-out_both] drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
          <div className={`text-3xl font-bold ${GRADE[fb.grade].tone}`}>{GRADE[fb.grade].text}</div>
          {fb.points > 0 && (
            <div className={`font-[family-name:var(--font-baloo)] text-2xl ${fb.mult > 1 ? "text-lime-300" : "text-white"}`}>
              +{fb.points}
              {fb.mult > 1 && <span className="ml-1 text-base">（×{fb.mult}）</span>}
            </div>
          )}
          {fb.kind && fb.grade !== "whiff" && <div className="text-base text-white/90">{KIND[fb.kind]}</div>}
          {outcome && <div className="text-xl font-bold text-rose-300">{outcome}</div>}
        </div>
      )}

      {showDebug && debug && (
        <pre className="pointer-events-none absolute bottom-[max(env(safe-area-inset-bottom),12px)] left-3 rounded bg-black/60 p-2 text-[11px] leading-snug">
          {`len ${debug.len.toFixed(2)}  speed ${debug.speed.toFixed(1)}/s  ${Math.round(debug.ms)}ms
timing ${debug.dt === null ? "—" : `${debug.dt > 0 ? "+" : ""}${Math.round(debug.dt * 1000)}ms`}
${debug.kind}  depth ${debug.depth.toFixed(1)}m  over net ${debug.clearance.toFixed(2)}m`}
        </pre>
      )}

      {!started && (
        <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent px-6 pb-[max(env(safe-area-inset-bottom),32px)]">
          <h1 className="font-[family-name:var(--font-baloo)] text-4xl">手指匹克</h1>
          <p className="mt-1 text-sm text-white/70">練習場・手感原型</p>
          <ul className="mt-5 w-full max-w-xs space-y-2 text-sm text-white/90">
            <li>
              <b className="text-lime-300">白圈縮到球上</b>的那一刻，手指往上滑把球打回去
            </li>
            <li>
              <b className="text-lime-300">滑越長</b>打越深，短短一撥就是吊小球
            </li>
            <li>
              <b className="text-lime-300">滑越快</b>打越平，慢慢滑會變高吊球
            </li>
            <li>
              <b className="text-lime-300">往下甩</b>殺高球，<b className="text-lime-300">點一下</b>擋回去
            </li>
          </ul>
          <button onClick={start} className="mt-6 w-full max-w-xs rounded-full bg-lime-300 py-3 text-lg font-bold text-slate-900 active:scale-95">
            開始練習
          </button>
        </div>
      )}
    </div>
  );
}
