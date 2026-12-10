"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { track } from "@/lib/analytics";
import dynamic from "next/dynamic";
import Link from "next/link";
import { GameClock } from "@/lib/game/clock";
import { LEVELS, LIVES, multFor, Practice, type Feedback, type Level, type Mode } from "@/lib/game/practice";
import { readBest, saveBest, useBest } from "@/lib/game/record";
import { swipeToIntent, type ShotKind, type Swipe } from "@/lib/game/shot";
import { pickLevel, pickMode, pickVenue, useLevel, useMode, useVenue } from "@/lib/game/venue";
import { SCENES, type SceneId } from "@/lib/scenes";
import { unlockAudio, useSound } from "@/lib/sound";
import { MUSIC_CREDIT, TRACKS, useCourtMusic, useMusic } from "@/lib/game/music";
import { useApp } from "@/lib/store";
import { useOffline } from "../score/hooks";
import { ChevronRight, MusicNotes, Pause, SpeakerHigh } from "../ui/icons";
import { Logo } from "../ui/Logo";
import { ServiceSwitcher } from "../ui/ServiceSwitcher";
import { BottomSheet, GLASS_BUTTON, PRIMARY, SECONDARY, Switch } from "../ui/primitives";
import { drawCard } from "./card";
import type { StillsRef } from "./GameScene";
import { PhoneQr, swipeHeight, useFinePointer } from "./desktop";
import { TipTicker } from "./TipTicker";
import { CHARGED, POWER_MAX, SPECIALS } from "@/lib/game/special";
import { alpha, PALETTE } from "@/lib/tokens";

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
  perfect: { text: "完美", tone: "text-accent" },
  good: { text: "不錯", tone: "text-ink" },
  early: { text: "太早", tone: "text-warning" },
  late: { text: "太晚", tone: "text-warning" },
  miss: { text: "沒接到", tone: "text-error" },
  whiff: { text: "揮空了", tone: "text-error" },
  winner: { text: "得分", tone: "text-accent" },
  saved: { text: "被救回了", tone: "text-warning" },
};

const OUTCOME = { net: "掛網", out: "出界", in: null } as const;
/** The opponent's error that won you the point. */
const THEIR_OUTCOME = { net: "對手掛網", out: "對手出界", in: null } as const;

/** The difficulties, with what to expect from each. */
const LEVEL_COPY: Record<Level, { name: string; about: string }> = {
  easy: { name: "簡單", about: "對手常失誤，球速慢，適合熟悉手感" },
  normal: { name: "普通", about: "對手會抓你飄高的球殺下來" },
  hard: { name: "困難", about: "對手少失誤，專打你的反拍和腳邊" },
};
const LEVEL_IDS = Object.keys(LEVEL_COPY) as Level[];

const MODE_COPY: Record<Mode, string> = { singles: "單打", doubles: "雙打" };
const MODE_IDS = Object.keys(MODE_COPY) as Mode[];
/** How a record is labelled: the difficulty, and doubles when it is. */
const boardName = (mode: Mode, level: Level) => (mode === "doubles" ? `雙打・${LEVEL_COPY[level].name}` : LEVEL_COPY[level].name);

const VENUES = Object.keys(SCENES) as SceneId[];

/** The finger's path; `live` while it is still down. */
type Trail = { points: [number, number][]; live: boolean };

/** Where the player is: picking a location, playing, paused, or looking at how the game went. */
type Phase = "menu" | "play" | "paused" | "countdown" | "over";

/** A phone held sideways: the game is played upright only. A desktop window is never this short. */
const SIDEWAYS = "(orientation: landscape) and (max-height: 500px)";
/** Coming back from a pause counts down from this, a beat each, before the ball moves again. */
const COUNT_FROM = 3;
const BEAT = 800;

/** How a finished game went, for the results. */
type Result = { mode: Mode; level: Level; venue: SceneId; score: number; record: boolean; best: number; perfect: number; combo: number; rally: number; winners: number };

/** Where the score card's code and message lead: the game, marked so its visits can be counted. */
const cardLink = () => `${location.origin}/game?from=card`;
const cardFile = (blob: Blob, score: number) => new File([blob], `finger-pickle-${score}.png`, { type: "image/png" });

/** After the last ball is lost, a moment to see it land before the results come up. */
const RESULTS_AFTER = 1100;

/** What the last swipe measured, shown with ?debug for tuning the feel. */
type Debug = { len: number; speed: number; ms: number; dt: number | null; kind: ShotKind; depth: number; clearance: number };

export default function FingerPickle() {
  const [game] = useState(() => new Practice());
  const [clock] = useState(() => new GameClock());
  const [phase, setPhase] = useState<Phase>("menu");
  const [result, setResult] = useState<Result | null>(null);
  const [count, setCount] = useState(0);
  // The score card for the results on screen, drawn as they come up so sharing it is instant.
  const stillsRef: StillsRef = useRef(null);
  const [card, setCard] = useState<{ of: Result; url: string; blob: Blob; shareable: boolean } | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  // The menu's settings sheet.
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Opened here first, the game still sets up the site's offline copy, so it plays with no signal.
  useOffline();
  const level = useLevel("normal");
  const mode = useMode("singles");
  const best = useBest(mode, level);
  const [hud, setHud] = useState({ score: 0, streak: 0, mult: 1, lives: LIVES, over: false, feedback: null as Feedback | null, power: 0, charged: false });
  const [trail, setTrail] = useState<Trail | null>(null);
  const [debug, setDebug] = useState<Debug | null>(null);
  // Only ever shown after a swipe, so reading the address here cannot differ from the server's render.
  const [showDebug] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug"));
  const down = useRef<{ x: number; y: number; t: number; id: number; h: number } | null>(null);
  // On a computer: the tips say drag rather than swipe, and the menu offers the game on a phone.
  const fine = useFinePointer();
  const drag = fine ? "拖" : "滑";
  // Until a location is picked here, the game is where the site was.
  const venue = useVenue(useApp((s) => s.scene));
  useCourtMusic(venue, phase === "paused" || phase === "over");
  // The location the 3D view last finished building; until it is this one, a stand-in court shows under a loading cover.
  const [shownVenue, setShownVenue] = useState<SceneId | null>(null);
  const loadingVenue = shownVenue !== venue;

  // The site's shared look (the finishing passes' exposure) follows the location, so it is kept
  // on the same one, and going back to the court lands there too.
  useEffect(() => {
    const app = useApp.getState();
    if (app.scene !== venue) app.setScene(venue);
  }, [venue]);

  // With ?debug the practice is reachable from the console, to replay swipes while tuning.
  useEffect(() => {
    if (showDebug) Object.assign(window, { fp: game, fpClock: clock });
  }, [game, clock, showDebug]);
  useEffect(
    () =>
      game.subscribe(() =>
        setHud({
          score: game.score,
          streak: game.streak,
          mult: multFor(game.perfects),
          lives: game.lives,
          over: game.over,
          feedback: game.feedback,
          power: game.power,
          charged: game.charged,
        }),
      ),
    [game],
  );

  /** The game is over, its balls all lost or ended from the pause menu: keep the record, and show how it went. */
  const finish = (how: "out" | "quit") => {
    track("game_finish", { mode, level, venue, how, score: game.score, rally: game.stats.rally, perfect: game.stats.perfect, winners: game.stats.winners });
    const before = readBest(mode, level);
    const record = saveBest(mode, level, game.score);
    setResult({ mode, level, venue, score: game.score, record, best: Math.max(before, game.score), ...game.stats });
    setPhase("over");
  };

  // On the start screen the court shows the game picked, two players or four, rallying by themselves.
  useEffect(() => {
    if (phase !== "menu") return;
    game.setMode(mode);
    game.attract(clock.now, Math.floor(Math.random() * 1e9));
  }, [game, clock, mode, phase]);

  // The last ball lost: let it land, then the results.
  useEffect(() => {
    if (!hud.over || phase !== "play") return;
    const id = setTimeout(() => finish("out"), RESULTS_AFTER);
    return () => clearTimeout(id);
    // `finish` reads the game when it runs; it only matters that the game is over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.over, phase]);

  // Leaving the app mid-rally pauses it, rather than losing a ball while away; so does turning
  // the phone on its side, which covers the court.
  useEffect(() => {
    if (phase !== "play" && phase !== "countdown") return;
    const sideways = window.matchMedia(SIDEWAYS);
    const away = () => {
      if ((document.hidden || sideways.matches) && !game.over) {
        clock.pause();
        setPhase("paused");
      }
    };
    document.addEventListener("visibilitychange", away);
    sideways.addEventListener("change", away);
    return () => {
      document.removeEventListener("visibilitychange", away);
      sideways.removeEventListener("change", away);
    };
  }, [phase, game, clock]);

  // The results are up: take a still of the court behind them and draw the card.
  useEffect(() => {
    if (phase !== "over" || !result) return;
    let gone = false;
    let url: string | null = null;
    (async () => {
      const photo = (await stillsRef.current?.()) ?? null;
      const blob = await drawCard({
        score: result.score,
        record: result.record,
        board: result.mode === "doubles" ? `雙打・${LEVEL_COPY[result.level].name}` : `單打・${LEVEL_COPY[result.level].name}`,
        venue: SCENES[result.venue].name.zh,
        stats: [
          { label: "致勝球", value: result.winners },
          { label: "完美擊球", value: result.perfect },
          { label: "最長連擊", value: result.combo },
          { label: "最長回合", value: result.rally },
        ],
        link: cardLink(),
        shown: `${location.host}/game`,
        photo,
      });
      if (gone) return;
      url = URL.createObjectURL(blob);
      const shareable = !!navigator.canShare?.({ files: [cardFile(blob, result.score)] });
      setCard({ of: result, url, blob, shareable });
    })().catch(() => {});
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [phase, result]);

  // Back from a pause: 3, 2, 1, and the ball moves again.
  useEffect(() => {
    if (phase !== "countdown") return;
    const id = setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else {
        clock.resume();
        setPhase("play");
      }
    }, BEAT);
    return () => clearTimeout(id);
  }, [phase, count, clock]);

  // The trail fades out shortly after the finger lifts.
  useEffect(() => {
    if (!trail || trail.live) return;
    const id = setTimeout(() => setTrail(null), 260);
    return () => clearTimeout(id);
  }, [trail]);

  const start = () => {
    unlockAudio();
    clock.resume();
    setResult(null);
    setCardOpen(false);
    setPhase("play");
    track("game_start", { mode, level, venue });
    game.setMode(mode);
    game.begin(clock.at(performance.now() / 1000), Math.floor(Math.random() * 1e9), LEVELS[level]);
  };

  const pause = () => {
    clock.pause();
    setPhase("paused");
  };

  /** Hands the card to the phone's share sheet: to a chat, a story, the photos. */
  const shareCard = async () => {
    if (!card) return;
    const r = card.of;
    try {
      await navigator.share({
        files: [cardFile(card.blob, r.score)],
        text: `我在手指匹克拿了 ${r.score} 分（${boardName(r.mode, r.level)}），來挑戰我！ ${cardLink()}`,
      });
      track("card_share", { method: "share", mode: r.mode, level: r.level, score: r.score });
    } catch {
      // Closed without sharing.
    }
  };

  /** Back from the pause menu, after a countdown so the ball does not catch you out. */
  const resume = () => {
    setCount(COUNT_FROM);
    setPhase("countdown");
  };

  /** Ends the game from the pause menu: the ball in play is let go, and the results come up. */
  const quit = () => {
    game.end();
    clock.resume();
    finish("quit");
  };

  /** Back to the game's start screen, to pick a location or start over. A game left mid-way still keeps its record. */
  const toMenu = () => {
    if (!game.over) {
      saveBest(mode, level, game.score);
      game.end();
    }
    clock.resume();
    setCardOpen(false);
    setPhase("menu");
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== "play") return;
    // Keeps the swipe ours if the finger slides off an edge. A pointer the browser no longer tracks cannot be captured.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    down.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, h: swipeHeight(e.pointerType) };
    setTrail({ points: [[e.clientX, e.clientY]], live: true });
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    setTrail((t) => (t ? { ...t, points: [...t.points.slice(-24), [e.clientX, e.clientY]] } : t));
    // Where it would land if the finger lifted now, drawn faintly on the court.
    game.aim({ dx: e.clientX - d.x, dy: e.clientY - d.y, ms: e.timeStamp - d.t, h: d.h });
  };

  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    down.current = null;
    const swipe: Swipe = { dx: e.clientX - d.x, dy: e.clientY - d.y, ms: e.timeStamp - d.t, h: d.h };
    // The hit happens when the finger lifts, judged on the game's clock, which a hit-stop can pause.
    const at = clock.at(e.timeStamp / 1000);
    const contact = game.contact;
    game.aim(null);
    const result = game.swipe(swipe, at);
    if (result !== "ignored" && "vibrate" in navigator) navigator.vibrate(result === "whiff" ? 30 : game.feedback?.grade === "perfect" ? [14, 40, 10] : 12);
    const intent = swipeToIntent(swipe);
    const len = Math.hypot(swipe.dx, swipe.dy) / swipe.h;
    setDebug({ len, speed: len / (Math.max(swipe.ms, 16) / 1000), ms: swipe.ms, dt: contact ? at - contact.at : null, kind: intent.kind, depth: intent.depth, clearance: intent.clearance });
    setTrail((t) => (t ? { ...t, live: false } : t));
  };

  const fb = hud.feedback;
  const outcome = fb?.outcome ? (fb.grade === "winner" ? THEIR_OUTCOME : OUTCOME)[fb.outcome] : null;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-slate-900 text-ink" style={{ touchAction: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
      <style>{`@keyframes fp-pop { from { opacity: 0; transform: scale(0.6) } 60% { opacity: 1; transform: scale(1.08) } to { transform: scale(1) } }
@keyframes fp-bump { from { transform: scale(1.25) } to { transform: scale(1) } }
@keyframes fp-lose { from { transform: scale(1.8); opacity: 1; filter: none } to { transform: scale(1) } }
@keyframes fp-special { from { opacity: 0; transform: scale(2.2) rotate(-4deg); filter: blur(6px) } 45% { opacity: 1; transform: scale(0.94) rotate(1deg); filter: none } 70% { transform: scale(1.04) } to { transform: scale(1) } }`}</style>
      <div className="absolute inset-0">
        <GameScene game={game} clock={clock} venue={venue} mode={mode} stillsRef={stillsRef} onShown={setShownVenue} />
      </div>

      {/* While the location downloads and builds, a stand-in court shows through this, then the real one fades in. */}
      <div
        role="status"
        aria-live="polite"
        aria-hidden={!loadingVenue}
        className={`pointer-events-none absolute inset-0 flex flex-col items-center gap-3 bg-slate-950/40 pt-[26vh] backdrop-blur-[6px] transition-opacity ease-out ${
          loadingVenue ? "opacity-100 duration-150" : "opacity-0 duration-700"
        }`}
      >
        <div className="relative h-[52px] w-12" aria-hidden>
          <span className="loader-shadow absolute left-1/2 top-11 h-1.5 w-8 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" />
          <Logo className="loader-ball absolute left-0 top-0 h-12 w-12" />
        </div>
        <p className="text-sm font-medium text-ink/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{SCENES[venue].name.zh}球場準備中…</p>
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
          game.aim(null);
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
      {/* A soft shade behind it keeps it readable over a bright sky or a lit-up skyline. */}
      {/* The score and balls are for a game in play; the start screen shows the record by the picks instead. */}
      <div
        aria-hidden={phase === "menu"}
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between transition-opacity ${phase === "menu" ? "opacity-0" : ""} bg-gradient-to-b from-black/45 via-black/15 to-transparent px-5 pb-10 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] pt-[max(env(safe-area-inset-top),16px)]`}
      >
        <div>
          <div>
            <div className="text-xs tracking-widest text-ink/70">分數</div>
            <div className="flex items-baseline gap-2">
              {/* Keyed on the score, so it bumps each time it goes up. */}
              <div key={hud.score} className={`font-brand text-5xl leading-none drop-shadow ${hud.score ? "animate-[fp-bump_0.25s_ease-out]" : ""}`}>
                {hud.score}
              </div>
              {hud.mult > 1 && (
                <div key={hud.mult} className="animate-[fp-pop_0.35s_ease-out_both] rounded-full bg-accent px-2 py-0.5 font-brand text-lg leading-tight text-on-accent shadow-[0_0_16px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]">
                  ×{hud.mult}
                </div>
              )}
            </div>
            <div className="mt-1 text-xs text-ink/70">連續回擊 {hud.streak}</div>
            {/* The power meter: three bars, filled by returns; full, the next hit is a power shot. */}
            <div className="mt-2 flex items-center gap-1.5" role="img" aria-label={hud.charged ? "大招就緒" : `大招能量 ${Math.floor(hud.power)} / ${POWER_MAX}`}>
              {Array.from({ length: POWER_MAX }, (_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-7 overflow-hidden rounded-full bg-fill-hover ${hud.charged ? "shadow-[0_0_10px_var(--charged)]" : ""}`}
                  style={{ "--charged": CHARGED } as React.CSSProperties}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${Math.min(Math.max(hud.power - i, 0), 1) * 100}%`, background: hud.charged ? CHARGED : alpha(PALETTE.white, 0.85) }}
                  />
                </div>
              ))}
              {hud.charged && (
                <span className="animate-[fp-pop_0.35s_ease-out_both] text-xs font-bold" style={{ color: CHARGED }}>
                  大招就緒
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-xs tracking-widest text-ink/70">最佳・{boardName(mode, level)}</div>
          <div className="font-brand text-2xl leading-none drop-shadow">{Math.max(best, hud.score)}</div>
          {/* The balls left, drawn as the site's logo ball: a lost one drains of colour. */}
          <div className="mt-2 flex gap-1" role="img" aria-label={`剩 ${hud.lives} 顆球`}>
            {Array.from({ length: LIVES }, (_, i) => (
              <Logo
                key={i < hud.lives ? `on-${i}` : `off-${i}`}
                className={`h-5 w-5 ${i < hud.lives ? "drop-shadow-[0_0_6px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]" : "animate-[fp-lose_0.5s_ease-out] opacity-35 grayscale"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* The meter is full: the edges glow gold until the power shot goes. */}
      {phase === "play" && hud.charged && (
        <div
          className="pointer-events-none absolute inset-0 animate-pulse"
          style={{ boxShadow: `inset 0 0 90px color-mix(in oklab, ${CHARGED} 45%, transparent)` }}
          aria-hidden
        />
      )}

      {/* What just happened */}
      {fb && phase === "play" && fb.special && fb.grade !== "saved" && (
        <div key={fb.id} className="pointer-events-none absolute inset-x-0 top-[26%] flex flex-col items-center gap-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
          {/* The power shot's name as it is struck, and again with the point it wins. */}
          <div className="animate-[fp-special_0.6s_ease-out_both] text-5xl font-black tracking-wider" style={{ color: SPECIALS[fb.special].color }}>
            {fb.grade === "winner" ? "大招得分" : SPECIALS[fb.special].name}
          </div>
          {fb.points > 0 && (
            <div className="animate-[fp-pop_0.45s_ease-out_both] font-brand text-3xl text-ink">
              +{fb.points}
              {fb.mult > 1 && <span className="ml-1 text-lg">（×{fb.mult}）</span>}
            </div>
          )}
        </div>
      )}
      {fb && phase === "play" && !(fb.special && fb.grade !== "saved") && (
        <div key={fb.id} className="pointer-events-none absolute inset-x-0 top-[30%] flex flex-col items-center gap-1 animate-[fp-pop_0.45s_ease-out_both] drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
          <div className={`text-3xl font-bold ${GRADE[fb.grade].tone}`}>{GRADE[fb.grade].text}</div>
          {fb.grade === "saved" && fb.special && <div className="text-base text-ink/90">對手救起你的{SPECIALS[fb.special].name}，快補一拍</div>}
          {fb.points > 0 && (
            <div className={`font-brand text-2xl ${fb.mult > 1 ? "text-accent" : "text-ink"}`}>
              +{fb.points}
              {fb.mult > 1 && <span className="ml-1 text-base">（×{fb.mult}）</span>}
            </div>
          )}
          {fb.kind && fb.grade !== "whiff" && <div className="text-base text-ink/90">{KIND[fb.kind]}</div>}
          {outcome && <div className={`text-xl font-bold ${fb.grade === "winner" ? "text-ink" : "text-error"}`}>{outcome}</div>}
        </div>
      )}

      {showDebug && debug && (
        <pre className="pointer-events-none absolute bottom-[max(env(safe-area-inset-bottom),12px)] right-3 rounded bg-black/60 p-2 text-2xs leading-snug">
          {`len ${debug.len.toFixed(2)}  speed ${debug.speed.toFixed(1)}/s  ${Math.round(debug.ms)}ms
timing ${debug.dt === null ? "—" : `${debug.dt > 0 ? "+" : ""}${Math.round(debug.dt * 1000)}ms`}
${debug.kind}  depth ${debug.depth.toFixed(1)}m  over net ${debug.clearance.toFixed(2)}m`}
        </pre>
      )}

      {/* While playing it sits clear of the swipes, which start from the middle of the screen. */}
      {/* While playing it pauses the game first, so a slip of the finger does not throw a game away. */}
      {phase === "play" && !hud.over && (
        <button
          type="button"
          onClick={pause}
          aria-label="暫停"
          className={`${GLASS_BUTTON} absolute bottom-[max(env(safe-area-inset-bottom),16px)] left-4 z-10 h-11 w-11`}
        >
          <Pause className="h-5 w-5" />
        </button>
      )}

      {phase === "countdown" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-950/30" aria-live="assertive">
          {/* Keyed on the number, so each one pops in. */}
          <div key={count} className="animate-[fp-pop_0.4s_ease-out] font-brand text-9xl leading-none text-ink drop-shadow-lg">
            {count}
          </div>
        </div>
      )}

      {phase === "paused" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-scrim px-6 backdrop-blur-sm">
          <h2 className="mb-2 text-3xl font-bold">暫停練習</h2>
          <button onClick={resume} className={`${PRIMARY} w-full max-w-xs py-3 text-lg`}>
            繼續
          </button>
          <button onClick={quit} className={`${SECONDARY} w-full max-w-xs py-3 text-lg`}>
            結束這局
          </button>
          <button onClick={toMenu} className="mt-1 py-2 text-sm text-ink/80 active:text-ink">
            回遊戲首頁
          </button>
          <SoundSwitches venue={venue} className="mt-4 max-w-xs" />
        </div>
      )}

      {phase === "over" && result && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-end bg-gradient-to-t from-glass-dialog via-slate-950/80 to-slate-950/30 px-6 pb-[max(env(safe-area-inset-bottom),32px)]">
          <div className="text-sm tracking-widest text-ink/70">這局結束・{boardName(result.mode, result.level)}</div>
          {result.record && (
            <div className="mt-3 animate-[fp-pop_0.45s_ease-out_both] rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent shadow-[0_0_20px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]">新紀錄！</div>
          )}
          <div className="mt-2 font-brand text-8xl leading-none drop-shadow">{result.score}</div>
          <div className="mt-1 text-sm text-ink/70">最佳 {result.best}</div>
          <dl className="mt-6 grid w-full max-w-xs grid-cols-4 gap-2 text-center">
            {[
              ["致勝球", result.winners],
              ["完美擊球", result.perfect],
              ["最長連擊", result.combo],
              ["最長回合", result.rally],
            ].map(([label, n]) => (
              // The number shows above its label, but the label comes first, as a list of terms wants.
              <div key={label} className="flex flex-col-reverse rounded-2xl bg-fill-strong py-3 ring-1 ring-hairline">
                <dt className="mt-1 text-xs text-ink/70">{label}</dt>
                <dd className="font-brand text-2xl leading-none">{n}</dd>
              </div>
            ))}
          </dl>
          <button
            onClick={() => setCardOpen(true)}
            disabled={card?.of !== result}
            className={`${PRIMARY} mt-6 w-full max-w-xs py-3 text-lg`}
          >
            {card?.of === result ? "分享成績卡" : "成績卡製作中…"}
          </button>
          <button onClick={start} className="mt-3 w-full max-w-xs rounded-full bg-white py-3 text-lg font-semibold text-on-accent transition hover:bg-slate-100 active:scale-[0.98]">
            再玩一次
          </button>
          <button onClick={toMenu} className={`${SECONDARY} mt-3 w-full max-w-xs py-3 text-base`}>
            回遊戲首頁・換場地
          </button>
        </div>
      )}

      {phase === "over" && cardOpen && card?.of === result && (
        <div role="dialog" aria-modal="true" aria-label="成績卡" className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-glass-dialog px-6 py-[max(env(safe-area-inset-top),24px)] backdrop-blur-sm">
          {/* A picture drawn on the phone, shown as it is: there is nothing for the image optimiser to do. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.url} alt={`成績卡：${card.of.score} 分`} className="max-h-[64vh] min-h-0 w-auto max-w-full rounded-2xl shadow-2xl ring-1 ring-hairline" />
          <div className="flex w-full max-w-xs gap-3">
            {card.shareable && (
              <button onClick={shareCard} className={`${PRIMARY} flex-1 py-3 text-lg`}>
                分享
              </button>
            )}
            <a
              href={card.url}
              download={`finger-pickle-${card.of.score}.png`}
              onClick={() => track("card_share", { method: "save", mode: card.of.mode, level: card.of.level, score: card.of.score })}
              className={`${card.shareable ? SECONDARY : PRIMARY} flex-1 py-3 text-center text-lg`}
            >
              存圖
            </a>
          </div>
          <p className="text-xs text-ink/60">也可以長按圖片儲存</p>
          <button onClick={() => setCardOpen(false)} className="py-1 text-sm text-ink/80 active:text-ink">
            關閉
          </button>
        </div>
      )}

      {phase === "menu" && (
        <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-glass-dialog via-glass to-transparent px-6 pb-[max(env(safe-area-inset-bottom),32px)] md:pb-10">
          <h1 className="text-center text-5xl font-bold leading-tight tracking-tight md:text-6xl">手指匹克</h1>
          <TipTicker
            className="mt-5 w-full max-w-xs md:max-w-2xl"
            tips={[
              <>
                <b className="text-accent">白圈縮到球上</b>時，{fine ? "按住滑鼠往上拖" : "手指往上滑"}回擊
              </>,
              <>
                <b className="text-accent">{drag}越長</b>打越深，輕輕一撥是吊小球
              </>,
              <>
                <b className="text-accent">{drag}越快</b>打越平，慢慢{drag}變高吊球
              </>,
              <>
                <b className="text-accent">往下甩</b>殺高球，<b className="text-accent">點一下</b>擋回去
              </>,
              <>
                連續回擊集滿<b style={{ color: CHARGED }}>大招能量</b>，下一球自動放大招
              </>,
              <>
                大招時<b className="text-accent">往旁邊{drag}</b>，打出繞柱球
              </>,
            ]}
          />
          <div className="mt-5 flex w-full max-w-xs flex-col gap-5 md:max-w-2xl md:flex-row md:gap-3">
            {/* The settings fold into one line, so the court stays in view; a tap opens them in a sheet. */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-haspopup="dialog"
              className="flex w-full items-center gap-3 rounded-2xl bg-fill-strong py-2.5 pl-4 pr-3 text-left ring-1 ring-hairline-strong transition hover:bg-white/15 active:scale-[0.98] md:flex-1"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {SCENES[venue].name.zh}・{MODE_COPY[mode]}・{LEVEL_COPY[level].name}
                </span>
                <span className="block text-xs text-ink/60">
                  最佳 <b className="font-brand text-ink">{best}</b>
                </span>
              </span>
              <span className="shrink-0 text-xs text-ink/60">更改</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink/60" />
            </button>
            <button onClick={start} className={`${PRIMARY} w-full py-3 text-lg md:w-64`}>
              開始練習
            </button>
          </div>
        </div>
      )}

      <BottomSheet open={phase === "menu" && settingsOpen} onClose={() => setSettingsOpen(false)} title="比賽設定" closeLabel="關閉">
        <div className="px-1.5 pb-1 pt-2">
            <div className="w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">場地</div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="場地">
                {VENUES.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={venue === id}
                    onClick={() => pickVenue(id)}
                    className={`min-h-9 rounded-full px-3 text-sm transition active:scale-95 ${
                      venue === id ? "bg-white font-semibold text-on-accent" : "bg-fill-strong text-ink/85 ring-1 ring-hairline-strong"
                    }`}
                  >
                    {SCENES[id].name.zh}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">模式</div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="模式">
                {MODE_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={mode === id}
                    onClick={() => pickMode(id)}
                    className={`min-h-9 rounded-full text-sm transition active:scale-95 ${
                      mode === id ? "bg-white font-bold text-on-accent" : "bg-fill-strong text-ink/85 ring-1 ring-hairline-strong"
                    }`}
                  >
                    {MODE_COPY[id]}
                  </button>
                ))}
              </div>
              {mode === "doubles" && <p className="mt-2 text-xs text-ink/60">你顧右半邊和中間，左半邊交給隊友</p>}
            </div>
            <div className="mt-5 w-full">
              <div className="mb-2 flex justify-between text-xs tracking-widest text-ink/60">
                <span>難度</span>
                <span>
                  最佳 <b className="font-brand text-sm text-ink">{best}</b>
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="難度">
                {LEVEL_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={level === id}
                    onClick={() => pickLevel(id)}
                    className={`min-h-9 rounded-full text-sm transition active:scale-95 ${
                      level === id ? "bg-accent font-bold text-on-accent" : "bg-fill-strong text-ink/85 ring-1 ring-hairline-strong"
                    }`}
                  >
                    {LEVEL_COPY[id].name}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink/60">{LEVEL_COPY[level].about}</p>
            </div>
            <div className="mt-5 w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">聲音</div>
              <SoundSwitches venue={venue} />
            </div>
          <button type="button" onClick={() => setSettingsOpen(false)} className={`${PRIMARY} mt-6 w-full py-3`}>
            完成
          </button>
        </div>
      </BottomSheet>

      {/* On a computer with room beside the menu: the game is better with a finger, so offer it on a phone. */}
      {phase === "menu" && fine && <PhoneQr className="absolute right-6 top-6 z-10 hidden md:flex" />}

      {/* The site's mark, as the court page shows it on a phone: back to the court. */}
      {phase === "menu" && (
        <Link
          href="/"
          aria-label="回 PickleFun 首頁"
          className="absolute left-5 top-[max(env(safe-area-inset-top),16px)] z-10 flex h-11 w-11 items-center justify-center rounded-2xl bg-glass ring-1 ring-hairline backdrop-blur-md active:scale-95 md:hidden"
        >
          <Logo className="h-7 w-7" />
        </Link>
      )}
      {/* A wider screen has the brand in full, which also switches between PickleFun's services. */}
      {phase === "menu" && <ServiceSwitcher current="game" className="absolute left-[var(--edge)] top-[var(--edge)] z-10 hidden md:block" />}

      {/* Held sideways the court does not fit: ask for the phone upright. The game pauses meanwhile. */}
      <div className="absolute inset-0 z-50 hidden flex-col items-center justify-center gap-2 bg-page px-6 text-center [@media(orientation:landscape)_and_(max-height:500px)]:flex">
        <div className="text-2xl font-bold">請把手機轉成直向</div>
        <div className="text-sm text-ink/70">手指匹克要直著拿、單手玩</div>
      </div>
    </div>
  );
}

/** The music and the game's sounds, each on its own switch, and whose music is playing. */
function SoundSwitches({ venue, className = "" }: { venue: SceneId; className?: string }) {
  const music = useMusic((s) => s.on);
  const toggleMusic = useMusic((s) => s.toggle);
  const sound = useSound((s) => s.on);
  const toggleSound = useSound((s) => s.toggle);
  const rows = [
    { label: "音樂", Icon: MusicNotes, on: music, toggle: toggleMusic },
    { label: "音效", Icon: SpeakerHigh, on: sound, toggle: toggleSound },
  ];
  return (
    <div className={`w-full ${className}`}>
      <div className="grid grid-cols-2 gap-2">
        {rows.map(({ label, Icon, on, toggle }) => (
          <button
            key={label}
            type="button"
            role="switch"
            aria-checked={on}
            onClick={toggle}
            className="flex min-h-11 items-center gap-2 rounded-2xl bg-fill-strong px-3 text-sm ring-1 ring-hairline-strong transition active:scale-95"
          >
            <Icon className={`h-5 w-5 shrink-0 ${on ? "text-accent" : "text-ink/40"}`} />
            <span className="flex-1 text-left">{label}</span>
            <Switch on={on} />
          </button>
        ))}
      </div>
      <p className="mt-2 text-balance text-2xs leading-snug text-ink/50">
        ♪ {TRACKS[venue].title}・{MUSIC_CREDIT}
      </p>
    </div>
  );
}
