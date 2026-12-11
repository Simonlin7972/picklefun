"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { track } from "@/lib/analytics";
import dynamic from "next/dynamic";
import { GameClock } from "@/lib/game/clock";
import { LEVELS, LIVES, multFor, Practice, type Feedback, type Level, type Mode } from "@/lib/game/practice";
import { readBest, saveBest, useBest } from "@/lib/game/record";
import { swipeToIntent, type ShotKind, type Swipe } from "@/lib/game/shot";
import { pickLevel, pickMode, pickVenue, useLevel, useMode, useVenue } from "@/lib/game/venue";
import { SCENES, type SceneId } from "@/lib/scenes";
import { unlockAudio, useSound } from "@/lib/sound";
import { MUSIC_CREDIT, TRACKS, useCourtMusic, useMusic } from "@/lib/game/music";
import { useApp } from "@/lib/store";
import { fill, LANG_COOKIE, localeOf, tr, type Lang, type Text } from "@/lib/i18n";
import { PageLang, useLang } from "../useLang";
import { LanguagePicker } from "../ui/LanguagePicker";
import { COPY, GRADE, KIND, LEVEL_COPY, MODE_COPY, OUTCOME, sep, THEIR_OUTCOME, TIPS } from "./copy";
import { useOffline } from "../score/hooks";
import { ChevronRight, MusicNotes, Pause, SpeakerHigh } from "../ui/icons";
import { Logo } from "../ui/Logo";
import { ServiceSwitcher } from "../ui/ServiceSwitcher";
import { BottomSheet, FullScreenDialog, GLASS_BUTTON, PRIMARY, SECONDARY, Switch } from "../ui/primitives";
import { drawCard } from "./card";
import type { StillsRef } from "./GameScene";
import { PhoneQr, swipeHeight, useFinePointer } from "./desktop";
import { TipTicker } from "./TipTicker";
import { CHARGED, POWER_MAX, SPECIALS } from "@/lib/game/special";
import { alpha, PALETTE } from "@/lib/tokens";

// three.js needs WebGL and `document`, so the court only renders in the browser.
const GameScene = dynamic(() => import("./GameScene"), { ssr: false });

const LEVEL_IDS = Object.keys(LEVEL_COPY) as Level[];
const MODE_IDS = Object.keys(MODE_COPY) as Mode[];
/** How a record is labelled: the difficulty, and doubles when it is. */
const boardName = (mode: Mode, level: Level, lang: Lang) =>
  mode === "doubles" ? `${tr(MODE_COPY.doubles, lang)}${sep(lang)}${tr(LEVEL_COPY[level].name, lang)}` : tr(LEVEL_COPY[level].name, lang);
/** Singles or doubles, always named: for the results and the card. */
const fullBoard = (mode: Mode, level: Level, lang: Lang) => `${tr(MODE_COPY[mode], lang)}${sep(lang)}${tr(LEVEL_COPY[level].name, lang)}`;

/** A tip's text with its **accent** and ^^gold^^ parts picked out. */
function Marked({ text }: { text: string }) {
  return (
    <span>
      {text.split(/(\*\*[^*]+\*\*|\^\^[^^]+\^\^)/).map((part, i) =>
        part.startsWith("**") ? (
          <b key={i} className="text-accent">
            {part.slice(2, -2)}
          </b>
        ) : part.startsWith("^^") ? (
          <b key={i} style={{ color: CHARGED }}>
            {part.slice(2, -2)}
          </b>
        ) : (
          part
        ),
      )}
    </span>
  );
}

/** Remembers the language for a year, as the rest of the site does, so the next visit opens in it. */
const saveLang = (lang: Lang) => {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
};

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

/**
 * The game in a language: the server picks it from the visitor's remembered language or their
 * browser's, and the language menu on the start screen changes it in place.
 */
export default function FingerPickle({ lang }: { lang: Lang }) {
  // In the browser the store starts in the page's language before anything reads it, so the
  // first render matches the server's.
  useState(() => {
    if (typeof window !== "undefined") useApp.setState({ lang });
  });
  return (
    <PageLang value={lang}>
      <Game />
    </PageLang>
  );
}

function Game() {
  const lang = useLang();
  const t = (text: Text, vars?: Record<string, string | number>) => (vars ? fill(tr(text, lang), vars) : tr(text, lang));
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

  // The page's language and title follow the language menu; a choice made here is remembered.
  const firstLang = useRef(lang);
  useEffect(() => {
    document.documentElement.lang = localeOf(lang).html;
    document.title = tr(COPY.pageTitle, lang);
    if (lang !== firstLang.current) {
      firstLang.current = lang;
      saveLang(lang);
    }
  }, [lang]);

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
        words: { title: tr(COPY.game, lang), record: tr(COPY.newBest, lang), dare: tr(COPY.dare, lang) },
        score: result.score,
        record: result.record,
        board: fullBoard(result.mode, result.level, lang),
        venue: tr(SCENES[result.venue].name, lang),
        stats: [
          { label: tr(COPY.winners, lang), value: result.winners },
          { label: tr(COPY.perfects, lang), value: result.perfect },
          { label: tr(COPY.combo, lang), value: result.combo },
          { label: tr(COPY.rally, lang), value: result.rally },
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
  }, [phase, result, lang]);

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
        text: t(COPY.shareText, { n: r.score, board: fullBoard(r.mode, r.level, lang), link: cardLink() }),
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
  const outcomeText = fb?.outcome && fb.outcome !== "in" ? (fb.grade === "winner" ? THEIR_OUTCOME : OUTCOME)[fb.outcome] : null;
  const outcome = outcomeText ? t(outcomeText) : null;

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
        <p className="text-sm font-medium text-ink/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{t(COPY.loading, { venue: tr(SCENES[venue].name, lang) })}</p>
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
            <div className="text-xs tracking-widest text-ink/70">{t(COPY.score)}</div>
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
            <div className="mt-1 text-xs text-ink/70">{t(COPY.streak, { n: hud.streak })}</div>
            {/* The power meter: three bars, filled by returns; full, the next hit is a power shot. */}
            <div className="mt-2 flex items-center gap-1.5" role="img" aria-label={hud.charged ? t(COPY.ready) : t(COPY.power, { n: Math.floor(hud.power), max: POWER_MAX })}>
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
                  {t(COPY.ready)}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-xs tracking-widest text-ink/70">
            {t(COPY.best)}
            {sep(lang)}
            {boardName(mode, level, lang)}
          </div>
          <div className="font-brand text-2xl leading-none drop-shadow">{Math.max(best, hud.score)}</div>
          {/* The balls left, drawn as the site's logo ball: a lost one drains of colour. */}
          <div className="mt-2 flex gap-1" role="img" aria-label={t(COPY.balls, { n: hud.lives })}>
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
            {fb.grade === "winner" ? t(COPY.powerPoint) : t(SPECIALS[fb.special].name)}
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
          <div className={`text-3xl font-bold ${GRADE[fb.grade].tone}`}>{t(GRADE[fb.grade].text)}</div>
          {fb.grade === "saved" && fb.special && <div className="text-base text-ink/90">{t(COPY.savedYour, { shot: t(SPECIALS[fb.special].name) })}</div>}
          {fb.points > 0 && (
            <div className={`font-brand text-2xl ${fb.mult > 1 ? "text-accent" : "text-ink"}`}>
              +{fb.points}
              {fb.mult > 1 && <span className="ml-1 text-base">（×{fb.mult}）</span>}
            </div>
          )}
          {fb.kind && fb.grade !== "whiff" && <div className="text-base text-ink/90">{t(KIND[fb.kind])}</div>}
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
          aria-label={t(COPY.pause)}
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
          <h2 className="mb-2 text-3xl font-bold">{t(COPY.paused)}</h2>
          <button onClick={resume} className={`${PRIMARY} w-full max-w-xs py-3 text-lg`}>
            {t(COPY.resume)}
          </button>
          <button onClick={quit} className={`${SECONDARY} w-full max-w-xs py-3 text-lg`}>
            {t(COPY.endGame)}
          </button>
          <button onClick={toMenu} className="mt-1 py-2 text-sm text-ink/80 active:text-ink">
            {t(COPY.toMenu)}
          </button>
          <SoundSwitches venue={venue} className="mt-4 max-w-xs" />
        </div>
      )}

      {phase === "over" && result && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-end bg-gradient-to-t from-glass-dialog via-slate-950/80 to-slate-950/30 px-6 pb-[max(env(safe-area-inset-bottom),32px)]">
          <div className="text-sm tracking-widest text-ink/70">{t(COPY.gameOver, { board: fullBoard(result.mode, result.level, lang) })}</div>
          {result.record && (
            <div className="mt-3 animate-[fp-pop_0.45s_ease-out_both] rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent shadow-[0_0_20px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]">{t(COPY.newBest)}</div>
          )}
          <div className="mt-2 font-brand text-8xl leading-none drop-shadow">{result.score}</div>
          <div className="mt-1 text-sm text-ink/70">{t(COPY.bestN, { n: result.best })}</div>
          <dl className="mt-6 grid w-full max-w-xs grid-cols-4 gap-2 text-center">
            {[
              [t(COPY.winners), result.winners],
              [t(COPY.perfects), result.perfect],
              [t(COPY.combo), result.combo],
              [t(COPY.rally), result.rally],
            ].map(([label, n]) => (
              // The number shows above its label, but the label comes first, as a list of terms wants.
              <div key={label} className="flex flex-col-reverse rounded-2xl bg-fill-strong py-3 ring-1 ring-hairline">
                <dt className="mt-1 px-1 text-xs leading-tight text-ink/70">{label}</dt>
                <dd className="font-brand text-2xl leading-none">{n}</dd>
              </div>
            ))}
          </dl>
          <button
            onClick={() => setCardOpen(true)}
            disabled={card?.of !== result}
            className={`${PRIMARY} mt-6 w-full max-w-xs py-3 text-lg`}
          >
            {card?.of === result ? t(COPY.shareCard) : t(COPY.makingCard)}
          </button>
          <button onClick={start} className="mt-3 w-full max-w-xs rounded-full bg-white py-3 text-lg font-semibold text-on-accent transition hover:bg-slate-100 active:scale-[0.98]">
            {t(COPY.again)}
          </button>
          <button onClick={toMenu} className={`${SECONDARY} mt-3 w-full max-w-xs py-3 text-base`}>
            {t(COPY.toMenuCourt)}
          </button>
        </div>
      )}

      {phase === "over" && cardOpen && card?.of === result && (
        <FullScreenDialog
          onClose={() => setCardOpen(false)}
          label={t(COPY.card)}
          className="flex-col items-center justify-center gap-4 bg-glass-dialog px-6 py-[max(env(safe-area-inset-top),24px)] backdrop-blur-sm open:flex"
        >
          {/* A picture drawn on the phone, shown as it is: there is nothing for the image optimiser to do. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.url} alt={t(COPY.cardAlt, { n: card.of.score })} className="max-h-[64vh] min-h-0 w-auto max-w-full rounded-2xl shadow-2xl ring-1 ring-hairline" />
          <div className="flex w-full max-w-xs gap-3">
            {card.shareable && (
              <button onClick={shareCard} className={`${PRIMARY} flex-1 py-3 text-lg`}>
                {t(COPY.share)}
              </button>
            )}
            <a
              href={card.url}
              download={`finger-pickle-${card.of.score}.png`}
              onClick={() => track("card_share", { method: "save", mode: card.of.mode, level: card.of.level, score: card.of.score })}
              className={`${card.shareable ? SECONDARY : PRIMARY} flex-1 py-3 text-center text-lg`}
            >
              {t(COPY.saveImage)}
            </a>
          </div>
          <p className="text-xs text-ink/60">{t(COPY.holdToSave)}</p>
          <button onClick={() => setCardOpen(false)} className="py-1 text-sm text-ink/80 active:text-ink">
            {t(COPY.close)}
          </button>
        </FullScreenDialog>
      )}

      {phase === "menu" && (
        <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-glass-dialog via-glass to-transparent px-6 pb-[max(env(safe-area-inset-bottom),32px)] md:pb-10">
          {/* The Japanese name is the longest: a size down keeps it on one line on a phone. */}
          <h1 className={`whitespace-nowrap text-center font-bold leading-tight tracking-tight md:text-6xl ${lang === "ja" ? "text-[2.1rem]" : "text-5xl"}`}>{t(COPY.game)}</h1>
          <TipTicker
            className="mt-5 w-full max-w-xs md:max-w-2xl"
            tips={TIPS.map((tip, i) => (
              <Marked key={i} text={t(fine ? tip.mouse : tip.touch)} />
            ))}
            label={(n) => t(COPY.tip, { n })}
            wide={lang === "en" || lang === "vi" || lang === "es"}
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
                  {[tr(SCENES[venue].name, lang), t(MODE_COPY[mode]), t(LEVEL_COPY[level].name)].join(sep(lang))}
                </span>
                <span className="block text-xs text-ink/60">
                  {t(COPY.best)} <b className="font-brand text-ink">{best}</b>
                </span>
              </span>
              <span className="shrink-0 text-xs text-ink/60">{t(COPY.change)}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink/60" />
            </button>
            <button onClick={start} className={`${PRIMARY} w-full py-3 text-lg md:w-64`}>
              {t(COPY.start)}
            </button>
          </div>
        </div>
      )}

      <BottomSheet open={phase === "menu" && settingsOpen} onClose={() => setSettingsOpen(false)} title={t(COPY.settings)} closeLabel={t(COPY.close)}>
        <div className="px-1.5 pb-1 pt-2">
            <div className="w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">{t(COPY.court)}</div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t(COPY.court)}>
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
                    {tr(SCENES[id].name, lang)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">{t(COPY.mode)}</div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t(COPY.mode)}>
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
                    {t(MODE_COPY[id])}
                  </button>
                ))}
              </div>
              {mode === "doubles" && <p className="mt-2 text-xs text-ink/60">{t(COPY.doublesNote)}</p>}
            </div>
            <div className="mt-5 w-full">
              <div className="mb-2 flex justify-between text-xs tracking-widest text-ink/60">
                <span>{t(COPY.difficulty)}</span>
                <span>
                  {t(COPY.best)} <b className="font-brand text-sm text-ink">{best}</b>
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t(COPY.difficulty)}>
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
                    {t(LEVEL_COPY[id].name)}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink/60">{t(LEVEL_COPY[level].about)}</p>
            </div>
            <div className="mt-5 w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">{t(COPY.sound)}</div>
              <SoundSwitches venue={venue} />
            </div>
          <button type="button" onClick={() => setSettingsOpen(false)} className={`${PRIMARY} mt-6 w-full py-3`}>
            {t(COPY.done)}
          </button>
        </div>
      </BottomSheet>

      {/* On a computer with room beside the menu: the game is better with a finger, so offer it on a phone. */}
      {phase === "menu" && fine && <PhoneQr className="absolute right-[var(--edge)] top-[calc(var(--edge)+56px)] z-10 hidden md:flex" />}

      {/* The language, picked before a game: it changes everything here in place. */}
      {phase === "menu" && (
        <div className="absolute right-5 top-[max(env(safe-area-inset-top),16px)] z-20 md:right-[var(--edge)] md:top-[var(--edge)]">
          <LanguagePicker />
        </div>
      )}

      {/* The brand, which also switches between PickleFun's services. */}
      {phase === "menu" && (
        <ServiceSwitcher current="game" className="absolute left-5 top-[max(env(safe-area-inset-top),16px)] z-10 md:left-[var(--edge)] md:top-[var(--edge)]" />
      )}

      {/* Held sideways the court does not fit: ask for the phone upright. The game pauses meanwhile. */}
      <div className="absolute inset-0 z-50 hidden flex-col items-center justify-center gap-2 bg-page px-6 text-center [@media(orientation:landscape)_and_(max-height:500px)]:flex">
        <div className="text-2xl font-bold">{t(COPY.upright)}</div>
        <div className="text-sm text-ink/70">{t(COPY.uprightWhy)}</div>
      </div>
    </div>
  );
}

/** The music and the game's sounds, each on its own switch, and whose music is playing. */
function SoundSwitches({ venue, className = "" }: { venue: SceneId; className?: string }) {
  const lang = useLang();
  const music = useMusic((s) => s.on);
  const toggleMusic = useMusic((s) => s.toggle);
  const sound = useSound((s) => s.on);
  const toggleSound = useSound((s) => s.toggle);
  const rows = [
    { label: tr(COPY.music, lang), Icon: MusicNotes, on: music, toggle: toggleMusic },
    { label: tr(COPY.effects, lang), Icon: SpeakerHigh, on: sound, toggle: toggleSound },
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
        ♪ {TRACKS[venue].title}
        {sep(lang)}
        {/* The credit is written the Chinese way; elsewhere its brackets and dot are the Latin ones. */}
        {sep(lang) === "・" ? MUSIC_CREDIT : MUSIC_CREDIT.replace("（", " (").replace("）", ")").replace("・", " · ")}
      </p>
    </div>
  );
}
