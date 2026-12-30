"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import { track } from "@/lib/analytics";
import dynamic from "next/dynamic";
import Link from "next/link";
import { GameClock } from "@/lib/game/clock";
import { DRILL_IDS, DRILLS, starsFor, type Call, type DrillId } from "@/lib/game/drills";
import { gamePoint, Match, MATCH_TO, type MatchSpec, type MatchTo, type Tally } from "@/lib/game/match";
import { calledScore, serverOnRight, type Game as Board } from "@/lib/scoring";
import { keyOf, KeySwing } from "@/lib/game/keys";
import { LEVELS, LIVES, multFor, REPLAY, type Feedback, type Level, type Mode } from "@/lib/game/practice";
import { readBest, readDrill, saveBest, saveDrill, saveMatch, useBest, useDrillBest, useMatchRecord, type MatchRecord } from "@/lib/game/record";
import { swipeToIntent, type ShotKind, type Swipe } from "@/lib/game/shot";
import { pickLevel, pickMatchTo, pickMode, pickVenue, pickWay, useLevel, useMatchTo, useMode, useVenue, useWay, WAYS, type Way } from "@/lib/game/venue";
import { SCENES, type SceneId } from "@/lib/scenes";
import { unlockAudio, useSound } from "@/lib/sound";
import { MUSIC_CREDIT, TRACKS, useCourtMusic, useMusic } from "@/lib/game/music";
import { useApp } from "@/lib/store";
import { fill, LANG_COOKIE, localeOf, tr, type Lang, type Text } from "@/lib/i18n";
import { PageLang, useLang, useServedLang } from "../useLang";
import { LanguagePicker } from "../ui/LanguagePicker";
import { CALL_COPY, COPY, DRILL_COPY, FAULT_NAME, GRADE, KIND, LEVEL_COPY, LEVEL_UI, MATCH_UI, MODE_COPY, OUTCOME, sep, THEIR_OUTCOME, TIPS } from "./copy";
import { useOffline } from "../score/hooks";
import { ChevronRight, MusicNotes, Pause, SpeakerHigh, Star } from "../ui/icons";
import { Logo } from "../ui/Logo";
import { ServiceSwitcher } from "../ui/ServiceSwitcher";
import { BottomSheet, FullScreenDialog, GLASS_BUTTON, PRIMARY, SECONDARY, Segmented, Switch } from "../ui/primitives";
import { drawCard } from "./card";
import type { StillsRef } from "./GameScene";
import { MOUSE_H, PhoneQr, swipeHeight, useFinePointer } from "./desktop";
import { TipTicker } from "./TipTicker";
import { CUT_IN_KEYFRAMES, PowerCutIn } from "./PowerCutIn";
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
/** For useSyncExternalStore when only server against browser matters: nothing to subscribe to. */
const subscribeNever = () => () => {};

/** How a level went: its score, the stars it earned, and the best there before. */
type LevelResult = { drill: DrillId; score: number; stars: number; best: number; record: boolean };

/** How a match went: who won and by what score, how long it took, the play on each side, and the record after it. */
type MatchResult = { kind: "match"; spec: MatchSpec; venue: SceneId; won: boolean; you: number; them: number; score: string; minutes: number; tally: Tally; rec: MatchRecord };
/** A match's length, singles or doubles and difficulty, as its results and card name them. */
const matchBoard = (spec: MatchSpec, lang: Lang) => `${fill(tr(MATCH_UI.toN, lang), { n: spec.to })}${sep(lang)}${fullBoard(spec.mode, spec.level, lang)}`;
/** The challenge that teaches the rule behind each fault. */
const FAULT_DRILL: Record<keyof Tally["faults"], DrillId> = { serve: "serve", bounce: "bounce", kitchen: "wall" };

/** Where the score card's code and message lead: the game, marked so its visits can be counted. */
const cardLink = () => `${location.origin}/game?from=card`;
const cardFile = (blob: Blob, score: number | string) => new File([blob], `finger-pickle-${score}.png`, { type: "image/png" });
/** What a share of the card reports: the game played, never anything personal. */
const cardProps = (of: { mode: Mode; level: Level; score: number } | MatchResult): Record<string, string | number | boolean> =>
  "kind" in of ? { mode: "match", level: of.spec.level, play: of.spec.mode, to: of.spec.to, won: of.won } : { mode: of.mode, level: of.level, score: of.score };

/** After the last ball is lost, a moment to see it land before the results come up. */
const RESULTS_AFTER = 1100;

/** What the last swipe measured, shown with ?debug for tuning the feel. */
type Debug = { len: number; speed: number; ms: number; dt: number | null; kind: ShotKind; depth: number; clearance: number };

/**
 * The game in a language: the server picks it from the visitor's remembered language or their
 * browser's, and the language menu on the start screen changes it in place.
 */
export default function FingerPickle({ lang }: { lang: Lang }) {
  useServedLang(lang, { remembered: true });
  return (
    <PageLang value={lang}>
      <Game />
    </PageLang>
  );
}

function Game() {
  const lang = useLang();
  const t = (text: Text, vars?: Record<string, string | number>) => (vars ? fill(tr(text, lang), vars) : tr(text, lang));
  // A power point is played again once won.
  const [game] = useState(() => {
    const g = new Match();
    g.replays = true;
    return g;
  });
  const [clock] = useState(() => new GameClock());
  // The keys held on a keyboard, and the swipe they stand for.
  const [keys] = useState(() => new KeySwing());
  const [phase, setPhase] = useState<Phase>("menu");
  const [result, setResult] = useState<Result | null>(null);
  const [levelResult, setLevelResult] = useState<LevelResult | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  // A match is being played, and the menu's sheet for setting one up.
  const [inMatch, setInMatch] = useState(false);
  // The level being played, or null for the practice game; and the menu's list of levels.
  const [drill, setDrill] = useState<DrillId | null>(null);
  const [count, setCount] = useState(0);
  // The score card for the results on screen, drawn as they come up so sharing it is instant.
  const stillsRef: StillsRef = useRef(null);
  /** The court as a power shot landed in its replay: the score card's picture, if the game had one. */
  const highlight = useRef<HTMLCanvasElement | null>(null);
  // Flashes and rushing lines are not for those who asked their system for less motion.
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [replaying, setReplaying] = useState(false);
  const [card, setCard] = useState<{ of: Result | MatchResult; url: string; blob: Blob; shareable: boolean } | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  // The menu's settings sheet.
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The menu's sheet for picking a way to play and setting it up.
  const [playOpen, setPlayOpen] = useState(false);
  // The court picked is scrolled into the row's view when the settings open.
  const courtRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = courtRow.current;
    const on = row?.querySelector<HTMLElement>("[data-on]");
    if (!settingsOpen || !row || !on) return;
    row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth) / 2;
  }, [settingsOpen]);
  const music = useMusic((s) => s.on);
  const sound = useSound((s) => s.on);
  // Whether sound is on is kept in this browser, so the server cannot know it: say it once hydrated.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  // Opened here first, the game still sets up the site's offline copy, so it plays with no signal.
  useOffline(lang);
  const level = useLevel("normal");
  const mode = useMode("singles");
  const best = useBest(mode, level);
  const matchTo = Number(useMatchTo("7")) as MatchTo;
  const [hud, setHud] = useState({
    score: 0,
    streak: 0,
    mult: 1,
    lives: LIVES,
    over: false,
    feedback: null as Feedback | null,
    power: 0,
    charged: false,
    call: null as Call | null,
    tries: 0,
    board: null as Board | null,
    pointNo: 0,
    server: "near" as string,
  });
  const [trail, setTrail] = useState<Trail | null>(null);
  const [debug, setDebug] = useState<Debug | null>(null);
  // Only ever shown after a swipe, so reading the address here cannot differ from the server's render.
  const [showDebug] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug"));
  // Where the finger came down, and the way it has gone since: a zigzag is a power shot of its own.
  const down = useRef<{ x: number; y: number; t: number; id: number; h: number; path: [number, number][] } | null>(null);
  // On a computer: the tips teach the keys rather than the swipe, and the menu offers the game on a phone.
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
          call: game.call,
          tries: game.tries,
          board: game.match ? game.board : null,
          pointNo: game.pointNo,
          server: game.server,
        }),
      ),
    [game],
  );

  /** The game is over, its balls all lost or ended from the pause menu: keep the record, and show how it went. */
  const finish = (how: "out" | "quit") => {
    const spec = game.match;
    if (spec) {
      const { A: you, B: them } = game.board.score;
      const won = game.board.winner === "A";
      const minutes = Math.max(1, Math.round((game.endedAt - game.startedAt) / 60));
      const rec = saveMatch(spec.to, spec.mode, spec.level, won, Math.abs(you - them));
      const t = game.tally;
      track("match_finish", { to: spec.to, mode: spec.mode, level: spec.level, venue, won, you, them, points: t.points, longest: t.longest, minutes, faults: t.faults.serve + t.faults.bounce + t.faults.kitchen });
      setMatchResult({ kind: "match", spec, venue, won, you, them, score: `${you}–${them}`, minutes, tally: structuredClone(t), rec });
      setPhase("over");
      return;
    }
    const d = game.drill;
    if (d) {
      const score = game.count;
      const before = readDrill(d);
      const record = saveDrill(d, score);
      const stars = starsFor(d, score);
      track("level_star", { drill: d, stars, score, how });
      setLevelResult({ drill: d, score, stars, best: Math.max(before, score), record });
      setPhase("over");
      return;
    }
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

  // A power point being played again: the letterbox and the way to skip it, and a still of the
  // moment it lands for the score card.
  useEffect(() => {
    if (phase !== "play") return;
    let frame = 0;
    let seen: unknown = null;
    let on = false;
    let shot: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const now = clock.now;
      const r = game.replay;
      const showing = game.replayAt(now) !== null;
      if (showing !== on) {
        on = showing;
        setReplaying(showing);
      }
      if (r && showing && r !== seen) {
        seen = r;
        const landsIn = (r.shotAt + r.shot.landT - game.shown(now)) / REPLAY.speed;
        shot = setTimeout(() => {
          void stillsRef.current?.().then((still) => {
            if (still) highlight.current = still;
          });
        }, Math.max(0, landsIn * 1000 + 60));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(shot);
      setReplaying(false);
    };
  }, [phase, game, clock]);

  // The results are up: take a still of the court behind them and draw the card.
  useEffect(() => {
    const of = result ?? matchResult;
    if (phase !== "over" || !of) return;
    let gone = false;
    let url: string | null = null;
    (async () => {
      const photo = highlight.current ?? (await stillsRef.current?.()) ?? null;
      const shared = { link: cardLink(), shown: `${location.host}/game`, photo, venue: tr(SCENES[of.venue].name, lang) };
      const blob = await drawCard(
        "kind" in of
          ? {
              ...shared,
              words: { title: tr(COPY.game, lang), record: tr(MATCH_UI.won, lang), dare: tr(COPY.dare, lang) },
              score: of.score,
              record: of.won,
              board: matchBoard(of.spec, lang),
              stats: [
                { label: tr(MATCH_UI.points, lang), value: of.tally.points },
                { label: tr(COPY.rally, lang), value: of.tally.longest },
                { label: tr(MATCH_UI.errors, lang), value: of.tally.errors },
                { label: tr(MATCH_UI.theirs, lang), value: of.tally.theirErrors + of.tally.theirFaults },
              ],
            }
          : {
              ...shared,
              words: { title: tr(COPY.game, lang), record: tr(COPY.newBest, lang), dare: tr(COPY.dare, lang) },
              score: of.score,
              record: of.record,
              board: fullBoard(of.mode, of.level, lang),
              stats: [
                { label: tr(COPY.winners, lang), value: of.winners },
                { label: tr(COPY.perfects, lang), value: of.perfect },
                { label: tr(COPY.combo, lang), value: of.combo },
                { label: tr(COPY.rally, lang), value: of.rally },
              ],
            },
      );
      if (gone) return;
      url = URL.createObjectURL(blob);
      const shareable = !!navigator.canShare?.({ files: [cardFile(blob, of.score)] });
      setCard({ of, url, blob, shareable });
    })().catch(() => {});
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [phase, result, matchResult, lang]);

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

  /** Starts the practice game, or with `d` that level. */
  const start = (d: DrillId | null = null) => {
    unlockAudio();
    clock.resume();
    setResult(null);
    setLevelResult(null);
    setMatchResult(null);
    setCardOpen(false);
    setPlayOpen(false);
    pickWay(d ? "levels" : "practice");
    setInMatch(false);
    setDrill(d);
    setPhase("play");
    highlight.current = null;
    const now = clock.at(performance.now() / 1000);
    const seed = Math.floor(Math.random() * 1e9);
    if (d) {
      track("game_start", { drill: d, venue });
      game.play(d, now, seed);
      return;
    }
    track("game_start", { mode, level, venue });
    game.setMode(mode);
    game.begin(now, seed, LEVELS[level]);
  };

  /** Starts a match: to 7 or 11, singles or doubles, at a difficulty, as picked; or `spec` for one played again. */
  const startMatch = (spec: MatchSpec = { to: matchTo, mode, level }) => {
    unlockAudio();
    clock.resume();
    setResult(null);
    setLevelResult(null);
    setMatchResult(null);
    setCardOpen(false);
    setPlayOpen(false);
    pickWay("match");
    setDrill(null);
    setInMatch(true);
    setPhase("play");
    highlight.current = null;
    track("match_start", { to: spec.to, mode: spec.mode, level: spec.level, venue });
    game.startMatch(spec, clock.at(performance.now() / 1000), Math.floor(Math.random() * 1e9));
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
        text:
          "kind" in r
            ? t(MATCH_UI.shareText, { result: t(r.won ? MATCH_UI.shareWon : MATCH_UI.shareLost), score: r.score, board: matchBoard(r.spec, lang), link: cardLink() })
            : t(COPY.shareText, { n: r.score, board: fullBoard(r.mode, r.level, lang), link: cardLink() }),
      });
      track("card_share", { method: "share", ...cardProps(r) });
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
    if (game.match && !game.over) {
      // A match left half way is not recorded.
      const { A, B } = game.board.score;
      track("match_quit", { to: game.match.to, mode: game.match.mode, level: game.match.level, you: A, them: B, points: game.tally.points });
      game.end();
    } else if (!game.over) {
      // A level left half way is not scored: its stars are for finishing it.
      if (!game.drill) saveBest(mode, level, game.score);
      game.end();
    }
    clock.resume();
    setCardOpen(false);
    setInMatch(false);
    setPhase("menu");
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // On the start screen a finger only draws: the trail says the game is played by swiping.
    if (phase !== "play" && phase !== "menu") return;
    // A tap during a replay skips it.
    if (phase === "play" && game.replayAt(clock.now) !== null) {
      game.skipReplay(clock.now);
      return;
    }
    // Keeps the swipe ours if the finger slides off an edge. A pointer the browser no longer tracks cannot be captured.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    down.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, h: swipeHeight(e.pointerType), path: [[0, 0]] };
    setTrail({ points: [[e.clientX, e.clientY]], live: true });
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    setTrail((t) => (t ? { ...t, points: [...t.points.slice(-24), [e.clientX, e.clientY]] } : t));
    if (d.path.length < 120) d.path.push([e.clientX - d.x, e.clientY - d.y]);
    if (phase !== "play") return;
    // Where it would land if the finger lifted now, drawn faintly on the court.
    game.aim({ dx: e.clientX - d.x, dy: e.clientY - d.y, ms: e.timeStamp - d.t, h: d.h, path: d.path });
  };

  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    down.current = null;
    if (phase !== "play") return setTrail((t) => (t ? { ...t, live: false } : t));
    strike({ dx: e.clientX - d.x, dy: e.clientY - d.y, ms: e.timeStamp - d.t, h: d.h, path: [...d.path, [e.clientX - d.x, e.clientY - d.y]] }, e.timeStamp);
  };

  /** A swipe finished at `stamp` (an event's time, in ms), by a finger or on the keys: the hit. */
  const strike = (swipe: Swipe, stamp: number) => {
    // The hit happens when the finger lifts, judged on the game's clock, which a hit-stop can pause.
    const at = clock.at(stamp / 1000);
    const contact = game.contact;
    game.aim(null);
    const result = game.swipe(swipe, at);
    if (result !== "ignored" && "vibrate" in navigator) navigator.vibrate(result === "whiff" ? 30 : game.feedback?.grade === "perfect" ? [14, 40, 10] : 12);
    const intent = swipeToIntent(swipe);
    const len = Math.hypot(swipe.dx, swipe.dy) / swipe.h;
    setDebug({ len, speed: len / (Math.max(swipe.ms, 16) / 1000), ms: swipe.ms, dt: contact ? at - contact.at : null, kind: intent.kind, depth: intent.depth, clearance: intent.clearance });
    setTrail((t) => (t ? { ...t, live: false } : t));
  };

  // On a keyboard the keys make the swipe (see lib/game/keys): Space held is its length and letting
  // go the hit, left and right lean it, up floats it, down smashes. It is drawn as a finger's would
  // be, from where a thumb rests, and the court shows where it would land.
  const keyStrike = useEffectEvent(strike);
  useEffect(() => {
    if (phase !== "play") return;
    let frame = 0;
    const drop = () => {
      cancelAnimationFrame(frame);
      keys.cancel();
      game.aim(null);
      setTrail(null);
    };
    const follow = () => {
      const s = keys.swipe(performance.now());
      if (!s) return;
      game.aim(s);
      const from: [number, number] = [window.innerWidth / 2, window.innerHeight * 0.72];
      const k = MOUSE_H / s.h;
      setTrail({ points: [from, [from[0] + s.dx * k, from[1] + s.dy * k]], live: true });
      frame = requestAnimationFrame(follow);
    };
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]") !== null;
    const down = (e: KeyboardEvent) => {
      const key = keyOf(e.code);
      if (!key || e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
      // The keys are the game's while it is played: Space does not press the button last clicked, nor do the arrows scroll.
      e.preventDefault();
      if (e.repeat) return;
      // As a tap does, Space skips a replay.
      if (key === "swing" && game.replayAt(clock.now) !== null) return game.skipReplay(clock.now);
      keys.press(key, e.timeStamp);
      if (key === "swing") {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(follow);
      }
    };
    const up = (e: KeyboardEvent) => {
      const key = keyOf(e.code);
      if (!key || typing(e)) return;
      e.preventDefault();
      const swipe = keys.release(key, e.timeStamp);
      if (!swipe) return;
      cancelAnimationFrame(frame);
      keyStrike(swipe, e.timeStamp);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    // A window that loses the keyboard never hears the keys come up.
    window.addEventListener("blur", drop);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", drop);
      drop();
    };
  }, [phase, game, clock, keys]);

  const fb = hud.feedback;
  const outcomeText = fb?.outcome && fb.outcome !== "in" ? (fb.grade === "winner" ? THEIR_OUTCOME : OUTCOME)[fb.outcome] : null;
  const outcome = outcomeText ? t(outcomeText) : null;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-slate-900 text-ink" style={{ touchAction: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
      <style>{`@keyframes fp-pop { from { opacity: 0; transform: scale(0.6) } 60% { opacity: 1; transform: scale(1.08) } to { transform: scale(1) } }
@keyframes fp-bump { from { transform: scale(1.25) } to { transform: scale(1) } }
@keyframes fp-lose { from { transform: scale(1.8); opacity: 1; filter: none } to { transform: scale(1) } }
@keyframes fp-special { from { opacity: 0; transform: scale(2.2) rotate(-4deg); filter: blur(6px) } 45% { opacity: 1; transform: scale(0.94) rotate(1deg); filter: none } 70% { transform: scale(1.04) } to { transform: scale(1) } }
@keyframes fp-bars { from { transform: scaleY(0) } to { transform: scaleY(1) } }
@keyframes fp-blip { 0%, 60% { opacity: 1 } 61%, 100% { opacity: 0.25 } }
@keyframes fp-call { from { opacity: 0; transform: translateY(8px) scale(0.92) } 12% { opacity: 1; transform: none } 75% { opacity: 1 } to { opacity: 0 } }
${CUT_IN_KEYFRAMES}`}</style>
      <div className="absolute inset-0">
        {/* The challenges are always singles: the practice's pick of doubles shows only in practice. */}
        <GameScene game={game} clock={clock} venue={venue} mode={drill && phase !== "menu" ? "singles" : mode} stillsRef={stillsRef} onShown={setShownVenue} />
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
        {inMatch && hud.board ? (
          <MatchHud board={hud.board} spec={{ to: hud.board.winAt as MatchTo, mode, level }} />
        ) : drill ? (
          <LevelHud drill={drill} score={hud.score} streak={hud.streak} tries={hud.tries} lives={hud.lives} />
        ) : (
          <>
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
          </>
        )}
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
      {/* A power shot struck: the cut-in. */}
      {fb && phase === "play" && fb.special && fb.grade !== "saved" && fb.grade !== "winner" && (
        <PowerCutIn key={fb.id} special={fb.special} lang={lang} calm={calm} points={fb.points} mult={fb.mult} />
      )}
      {fb && phase === "play" && fb.special && fb.grade === "winner" && !replaying && (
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

      {/* A power point played again: letterboxed like television, a tap skips it. */}
      {replaying && phase === "play" && (
        <div className="pointer-events-none absolute inset-0 z-10" aria-live="polite">
          <div className="absolute inset-x-0 top-0 h-[10vh] origin-top animate-[fp-bars_0.25s_ease-out_both] bg-black/85" />
          <div className="absolute inset-x-0 bottom-0 h-[10vh] origin-bottom animate-[fp-bars_0.25s_ease-out_both] bg-black/85" />
          <div className="absolute left-5 top-[max(env(safe-area-inset-top),14px)] flex items-center gap-2 font-brand text-xl tracking-widest text-ink">
            <span className="h-2.5 w-2.5 rounded-full bg-error motion-safe:animate-[fp-blip_1s_linear_infinite]" />
            {t(COPY.replay)}
          </div>
          <div className="absolute inset-x-0 bottom-[max(env(safe-area-inset-bottom),18px)] text-center text-sm text-ink/80">{t(COPY.skipReplay)}</div>
        </div>
      )}

      {/* A level's ruling on your ball, and before the first one what the level is about. */}
      {(drill || inMatch) && phase === "play" && hud.call && !fb && <CallNote key={hud.call.id} call={hud.call} />}
      {/* Before each serve the score is called, with who serves and from where. The middle of the
          screen says one thing at a time: the call gives way to a ruling or to the first hit. */}
      {inMatch && phase === "play" && hud.board && !hud.call && !fb && !hud.over && hud.pointNo > 0 && (
        <ScoreCall key={hud.pointNo} board={hud.board} server={hud.server} first={hud.pointNo === 1} />
      )}
      {drill && phase === "play" && !hud.call && !fb && hud.tries <= 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-[26%] flex animate-[fp-pop_0.45s_ease-out_both] flex-col items-center gap-1 px-8 text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]">
          <div className="text-sm tracking-widest text-ink/70">{t(LEVEL_UI.levelN, { n: DRILL_IDS.indexOf(drill) + 1 })}</div>
          <div className="text-3xl font-bold">{t(DRILL_COPY[drill].name)}</div>
          <div className="max-w-xs text-balance text-base text-ink/90">{t(DRILL_COPY[drill].goal)}</div>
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
          <h2 className="mb-2 text-3xl font-bold">{t(inMatch ? MATCH_UI.paused : COPY.paused)}</h2>
          <button onClick={resume} className={`${PRIMARY} w-full max-w-xs py-3 text-lg`}>
            {t(COPY.resume)}
          </button>
          {inMatch ? (
            <>
              {/* A match has no results until it is won: leaving it is leaving it. */}
              <button onClick={toMenu} className={`${SECONDARY} w-full max-w-xs py-3 text-lg`}>
                {t(MATCH_UI.forfeit)}
              </button>
              <p className="text-xs text-ink/60">{t(MATCH_UI.forfeitNote)}</p>
            </>
          ) : (
            <>
              <button onClick={quit} className={`${SECONDARY} w-full max-w-xs py-3 text-lg`}>
                {t(COPY.endGame)}
              </button>
              <button onClick={toMenu} className="mt-1 py-2 text-sm text-ink/80 active:text-ink">
                {t(COPY.toMenu)}
              </button>
            </>
          )}
          <SoundSwitches venue={venue} className="mt-4 max-w-xs" />
        </div>
      )}

      {phase === "over" && levelResult && <LevelOver r={levelResult} onStart={(d) => start(d)} onMenu={toMenu} />}

      {phase === "over" && matchResult && (
        <MatchOver
          r={matchResult}
          cardReady={card?.of === matchResult}
          onCard={() => setCardOpen(true)}
          onMatch={startMatch}
          onLevel={(d) => start(d)}
          onMenu={toMenu}
        />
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
          <button onClick={() => start()} className="mt-3 w-full max-w-xs rounded-full bg-white py-3 text-lg font-semibold text-on-accent transition hover:bg-slate-100 active:scale-[0.98]">
            {t(COPY.again)}
          </button>
          <button onClick={toMenu} className={`${SECONDARY} mt-3 w-full max-w-xs py-3 text-base`}>
            {t(COPY.toMenuCourt)}
          </button>
        </div>
      )}

      {phase === "over" && cardOpen && card && card.of === (result ?? matchResult) && (
        <FullScreenDialog
          onClose={() => setCardOpen(false)}
          label={t(COPY.card)}
          className="flex-col items-center justify-center gap-4 bg-glass-dialog px-6 py-[max(env(safe-area-inset-top),24px)] backdrop-blur-sm open:flex"
        >
          {/* A picture drawn on the phone, shown as it is: there is nothing for the image optimiser to do. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.url} alt={"kind" in card.of ? t(MATCH_UI.cardAlt, { score: card.of.score }) : t(COPY.cardAlt, { n: card.of.score })} className="max-h-[64vh] min-h-0 w-auto max-w-full rounded-2xl shadow-2xl ring-1 ring-hairline" />
          <div className="flex w-full max-w-xs gap-3">
            {card.shareable && (
              <button onClick={shareCard} className={`${PRIMARY} flex-1 py-3 text-lg`}>
                {t(COPY.share)}
              </button>
            )}
            <a
              href={card.url}
              download={`finger-pickle-${card.of.score}.png`}
              onClick={() => track("card_share", { method: "save", ...cardProps(card.of) })}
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
        // Touches on the open court fall through to it, to draw; the title, tips and buttons keep theirs.
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-glass-dialog via-glass to-transparent px-6 pb-[max(env(safe-area-inset-bottom),32px)] md:pb-10">
          {/* The Japanese name is the longest: a size down keeps it on one line on a phone. */}
          <h1 className={`whitespace-nowrap text-center font-bold leading-tight tracking-tight md:text-6xl ${lang === "ja" ? "text-[2.1rem]" : "text-5xl"}`}>{t(COPY.game)}</h1>
          <TipTicker
            className="pointer-events-auto mt-5 w-full max-w-xs md:max-w-2xl"
            tips={TIPS.map((tip, i) => (
              <Marked key={i} text={t(fine ? tip.keys : tip.touch)} />
            ))}
            label={(n) => t(COPY.tip, { n })}
          />
          <div className="pointer-events-auto mt-5 flex w-full max-w-xs flex-col gap-5 md:max-w-2xl md:flex-row md:gap-3">
            {/* The settings fold into one line, so the court stays in view; a tap opens them in a sheet. */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-haspopup="dialog"
              className="flex w-full items-center gap-3 rounded-2xl bg-fill-strong py-2.5 pl-4 pr-3 text-left ring-2 ring-hairline-strong transition hover:bg-white/15 active:scale-[0.98] md:flex-1"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{tr(SCENES[venue].name, lang)}</span>
                <span className="block truncate text-xs text-ink/60">
                  {!hydrated ? "\u00a0" : music || sound ? [music && t(COPY.music), sound && t(COPY.effects)].filter(Boolean).join(sep(lang)) : t(COPY.muted)}
                </span>
              </span>
              <span className="shrink-0 text-xs text-ink/60">{t(COPY.change)}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink/60" />
            </button>
            {/* One way in: the sheet it opens has the practice, the match and the levels. */}
            <button type="button" onClick={() => setPlayOpen(true)} aria-haspopup="dialog" className={`${PRIMARY} w-full py-3 text-lg md:w-64 md:shrink-0`}>
              {t(COPY.play)}
            </button>
          </div>
        </div>
      )}

      <BottomSheet open={phase === "menu" && settingsOpen} onClose={() => setSettingsOpen(false)} title={t(COPY.settings)} closeLabel={t(COPY.close)}>
        <div className="px-1.5 pb-1 pt-2">
            <div className="w-full">
              <div className="mb-2 text-xs tracking-widest text-ink/60">{t(COPY.court)}</div>
              {/* One row that scrolls sideways, running out to the sheet's edges so a cut-off pill says there are more.
                  A row that scrolls sideways clips up and down too: room above and below, taken back by the margin,
                  keeps the pills' rings and the keyboard's focus ring whole. */}
              <div
                ref={courtRow}
                className="-mx-[1.125rem] -my-1.5 flex touch-pan-x gap-2 overflow-x-auto overscroll-x-contain scroll-px-[1.125rem] px-[1.125rem] py-1.5"
                role="radiogroup"
                aria-label={t(COPY.court)}
              >
                {VENUES.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={venue === id}
                    onClick={() => pickVenue(id)}
                    data-on={venue === id || undefined}
                    className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 text-sm transition active:scale-95 ${
                      venue === id ? "bg-white font-semibold text-on-accent" : "bg-fill-strong text-ink/85 ring-2 ring-hairline-strong"
                    }`}
                  >
                    {tr(SCENES[id].name, lang)}
                  </button>
                ))}
              </div>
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

      <BottomSheet open={phase === "menu" && playOpen} onClose={() => setPlayOpen(false)} title={t(COPY.play)} closeLabel={t(COPY.close)}>
        <PlaySetup to={matchTo} mode={mode} level={level} onPractice={() => start()} onMatch={() => startMatch()} onLevel={(id) => start(id)} />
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
  // The switches are kept in this browser, which the server cannot see: off until hydrated, on both.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const rows = [
    { label: tr(COPY.music, lang), Icon: MusicNotes, on: hydrated && music, toggle: toggleMusic },
    { label: tr(COPY.effects, lang), Icon: SpeakerHigh, on: hydrated && sound, toggle: toggleSound },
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
            className="flex min-h-11 items-center gap-2 rounded-2xl bg-fill-strong px-3 text-sm ring-2 ring-hairline-strong transition active:scale-95"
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

/** A level's three stars, filled as earned; with `goals`, what each one takes under it. */
function StarRow({ stars, goals, size = "h-5 w-5", className = "" }: { stars: number; goals?: readonly number[]; size?: string; className?: string }) {
  const lang = useLang();
  return (
    <div className={`flex gap-1.5 ${className}`} role="img" aria-label={fill(tr(LEVEL_UI.stars, lang), { n: stars })}>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col items-center">
          <Star weight={i < stars ? "fill" : "duotone"} className={`${size} ${i < stars ? "" : "text-ink/35"}`} style={i < stars ? { color: CHARGED } : undefined} />
          {goals && <span className="font-brand text-2xs leading-tight text-ink/60">{goals[i]}</span>}
        </div>
      ))}
    </div>
  );
}

/** The top bar while a level is played: its count and the stars it is on for, and the balls to go or left. */
function LevelHud({ drill, score, streak, tries, lives }: { drill: DrillId; score: number; streak: number; tries: number; lives: number }) {
  const lang = useLang();
  const spec = DRILLS[drill];
  const dinks = drill === "dink";
  // At the dink duel the run now is the big number; the stars are for the longest.
  const big = dinks ? streak : score;
  const label = drill === "serve" ? COPY.score : dinks ? LEVEL_UI.inARow : LEVEL_UI.made;
  return (
    <>
      <div>
        <div className="text-xs tracking-widest text-ink/70">{tr(label, lang)}</div>
        <div key={big} className={`font-brand text-5xl leading-none drop-shadow ${big ? "animate-[fp-bump_0.25s_ease-out]" : ""}`}>
          {big}
        </div>
        <StarRow stars={starsFor(drill, score)} goals={spec.stars} className="mt-2" />
      </div>
      <div className="flex flex-col items-end">
        <div className="text-xs tracking-widest text-ink/70">{tr(DRILL_COPY[drill].name, lang)}</div>
        {spec.balls ? (
          <div className="font-brand text-2xl leading-none drop-shadow" aria-label={fill(tr(LEVEL_UI.ballOf, lang), { n: Math.min(Math.max(tries, 1), spec.balls), total: spec.balls })}>
            {Math.min(Math.max(tries, 1), spec.balls)}
            <span className="text-base text-ink/60"> / {spec.balls}</span>
          </div>
        ) : (
          <div className="mt-1 flex gap-1" role="img" aria-label={fill(tr(COPY.balls, lang), { n: lives })}>
            {Array.from({ length: LIVES }, (_, i) => (
              <Logo
                key={i < lives ? `on-${i}` : `off-${i}`}
                className={`h-5 w-5 ${i < lives ? "drop-shadow-[0_0_6px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]" : "animate-[fp-lose_0.5s_ease-out] opacity-35 grayscale"}`}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

/** A level's ruling on your ball: a serve's verdict, a fault and why, or one that counted. */
function CallNote({ call }: { call: Call }) {
  const lang = useLang();
  const title = call.code === "serve" ? call.verdict!.title : CALL_COPY[call.code].title;
  // In a match each fault is explained the first time only; after that its name is enough.
  const why = call.ok || call.brief ? null : call.code === "serve" ? call.verdict!.desc : CALL_COPY[call.code].why;
  // A fault of the opponent's is good news, and says whose it was.
  const good = call.ok || call.them;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[30%] flex animate-[fp-pop_0.45s_ease-out_both] flex-col items-center gap-1 px-8 text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
      <div className={`text-3xl font-bold ${good ? "text-accent" : "text-error"}`}>{call.them ? fill(tr(MATCH_UI.them_, lang), { title: tr(title, lang) }) : tr(title, lang)}</div>
      {call.points > 0 && <div className="font-brand text-2xl text-ink">+{call.points}</div>}
      {why && <div className="max-w-xs text-balance text-base text-ink/90">{tr(why, lang)}</div>}
    </div>
  );
}

/** One level in the menu's list: its number, name and goal, and the stars earned there. */
function LevelRow({ id, n, onPick }: { id: DrillId; n: number; onPick: (id: DrillId) => void }) {
  const lang = useLang();
  const best = useDrillBest(id);
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      className="flex w-full items-center gap-3 rounded-2xl bg-fill-strong py-3 pl-3 pr-4 text-left ring-2 ring-hairline-strong transition hover:bg-fill-hover active:scale-[0.98]"
    >
      <span className="w-7 shrink-0 text-center font-brand text-2xl text-ink/60">{n}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{tr(DRILL_COPY[id].name, lang)}</span>
        <span className="mt-0.5 block text-xs leading-snug text-ink/60">{tr(DRILL_COPY[id].goal, lang)}</span>
      </span>
      <StarRow stars={starsFor(id, best)} size="h-4 w-4" className="shrink-0 gap-0.5" />
    </button>
  );
}

/** How a level went: its stars and score, and on to the next level, again, or the rule in 3D. */
function LevelOver({ r, onStart, onMenu }: { r: LevelResult; onStart: (d: DrillId) => void; onMenu: () => void }) {
  const lang = useLang();
  const t = (text: Text, vars?: Record<string, string | number>) => (vars ? fill(tr(text, lang), vars) : tr(text, lang));
  const next = DRILL_IDS[DRILL_IDS.indexOf(r.drill) + 1];
  const onward = next && r.stars > 0;
  const unit = r.drill === "serve" ? COPY.score : r.drill === "dink" ? LEVEL_UI.longestRun : LEVEL_UI.made;
  const chapter = DRILLS[r.drill].chapter;
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-end bg-gradient-to-t from-glass-dialog via-slate-950/80 to-slate-950/30 px-6 pb-[max(env(safe-area-inset-bottom),32px)]">
      <div className="text-sm tracking-widest text-ink/70">{t(LEVEL_UI.levelOver, { name: t(DRILL_COPY[r.drill].name) })}</div>
      {r.record && (
        <div className="mt-3 animate-[fp-pop_0.45s_ease-out_both] rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent shadow-[0_0_20px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]">{t(COPY.newBest)}</div>
      )}
      <StarRow stars={r.stars} size="h-12 w-12" className="mt-4 animate-[fp-pop_0.45s_ease-out_both] gap-3" />
      <div className="mt-3 font-brand text-8xl leading-none drop-shadow">{r.score}</div>
      <div className="mt-1 text-sm text-ink/70">
        {t(unit)}
        {sep(lang)}
        {t(COPY.bestN, { n: r.best })}
      </div>
      <div className="mt-2 text-xs text-ink/60">
        {t(LEVEL_UI.starGoals)} {DRILLS[r.drill].stars.map((n, i) => `${"★".repeat(i + 1)} ${n}`).join(sep(lang))}
      </div>
      <button onClick={() => onStart(onward ? next : r.drill)} className={`${PRIMARY} mt-6 w-full max-w-xs py-3 text-lg`}>
        {onward ? t(LEVEL_UI.nextLevel) : t(COPY.again)}
      </button>
      {onward && (
        <button onClick={() => onStart(r.drill)} className={`${SECONDARY} mt-3 w-full max-w-xs py-3 text-base`}>
          {t(COPY.again)}
        </button>
      )}
      <Link
        href={`/?ch=${chapter}`}
        onClick={() => track("learn_link_click", { from: "game", drill: r.drill, chapter })}
        className={`${SECONDARY} mt-3 w-full max-w-xs py-3 text-center text-base`}
      >
        {t(LEVEL_UI.learnRule)}
      </Link>
      <button onClick={onMenu} className="mt-2 py-2 text-sm text-ink/80 active:text-ink">
        {t(COPY.toMenu)}
      </button>
    </div>
  );
}

/** The top bar in a match: your points against theirs, whose serve, and the game it is. */
function MatchHud({ board, spec }: { board: Board; spec: MatchSpec }) {
  const lang = useLang();
  const t = (text: Text, vars?: Record<string, string | number>) => (vars ? fill(tr(text, lang), vars) : tr(text, lang));
  const side = (team: "A" | "B", label: Text) => (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-1 text-xs tracking-widest text-ink/70">
        {/* The ball marks the side serving. */}
        {board.serving === team && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />}
        {t(label)}
      </div>
      <div key={board.score[team]} className={`font-brand text-5xl leading-none drop-shadow ${board.score[team] ? "animate-[fp-bump_0.25s_ease-out]" : ""}`}>
        {board.score[team]}
      </div>
    </div>
  );
  return (
    <>
      <div>
        <div className="flex items-end gap-3">
          {side("A", MATCH_UI.you)}
          <div className="pb-1 font-brand text-2xl text-ink/50">:</div>
          {side("B", MATCH_UI.them)}
        </div>
        <div className="mt-1.5 text-xs text-ink/70">{t(board.serving === "A" ? MATCH_UI.youServe : MATCH_UI.theyServe)}</div>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <div className="text-xs tracking-widest text-ink/70">{matchBoard(spec, lang)}</div>
        {gamePoint(board) && (
          <div key={`${board.score.A}-${board.score.B}`} className="animate-[fp-pop_0.35s_ease-out_both] rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-on-accent">
            {t(MATCH_UI.gamePoint)}
          </div>
        )}
      </div>
    </>
  );
}

/** The score called before a serve, as a referee would: the numbers, who serves and from which side, and what the last rally changed. */
function ScoreCall({ board, server, first }: { board: Board; server: string; first: boolean }) {
  const lang = useLang();
  const t = (text: Text) => tr(text, lang);
  const e = board.event;
  const news: Text | null = first
    ? board.serving === "A"
      ? MATCH_UI.coinYou
      : MATCH_UI.coinThem
    : e.kind === "sideOut"
      ? MATCH_UI.sideOut
      : e.kind === "secondServer"
        ? MATCH_UI.secondServer
        : e.kind === "point"
          ? e.team === "A"
            ? MATCH_UI.pointYou
            : MATCH_UI.pointThem
          : null;
  const who = board.serving === "B" ? MATCH_UI.theyServe : server === "nearMate" ? MATCH_UI.mateServe : MATCH_UI.youServe;
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-[20%] flex animate-[fp-call_2.4s_ease-out_both] flex-col items-center gap-1 px-8 text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]"
      aria-live="polite"
    >
      {news && <div className="text-base font-semibold text-ink/90">{t(news)}</div>}
      <div className="font-brand text-6xl leading-none tracking-wider">{calledScore(board).join("-")}</div>
      <div className="text-sm text-ink/80">
        {t(who)}
        {sep(lang)}
        {t(serverOnRight(board) ? MATCH_UI.fromRight : MATCH_UI.fromLeft)}
      </div>
    </div>
  );
}

/** The record for a match's length, mode and difficulty, in a line: wins and losses, the run of wins, the biggest win. */
function RecordLine({ rec, className = "" }: { rec: MatchRecord; className?: string }) {
  const lang = useLang();
  const t = (text: Text, vars: Record<string, string | number>) => fill(tr(text, lang), vars);
  if (!rec.w && !rec.l) return <p className={className}>{tr(MATCH_UI.noRecord, lang)}</p>;
  const parts = [t(MATCH_UI.record, { w: rec.w, l: rec.l })];
  if (rec.run > 1) parts.push(t(MATCH_UI.runN, { n: rec.run }));
  if (rec.margin) parts.push(t(MATCH_UI.biggestN, { n: rec.margin }));
  return <p className={className}>{parts.join(sep(lang))}</p>;
}

/** A choice in the play sheet, white when picked or, with `accent`, in the accent colour. */
const pill = (on: boolean, accent = false) =>
  `min-h-9 rounded-full text-sm transition active:scale-95 ${on ? `${accent ? "bg-accent" : "bg-white"} font-bold text-on-accent` : "bg-fill-strong text-ink/85 ring-2 ring-hairline-strong"}`;

/** The menu's sheet: the practice, a match or the levels, switched at the top, and what each needs before it starts. */
function PlaySetup({
  to,
  mode,
  level,
  onPractice,
  onMatch,
  onLevel,
}: {
  to: MatchTo;
  mode: Mode;
  level: Level;
  onPractice: () => void;
  onMatch: () => void;
  onLevel: (id: DrillId) => void;
}) {
  const lang = useLang();
  const way = useWay("practice");
  const label: Record<Way, Text> = { practice: COPY.practice, match: MATCH_UI.match, levels: LEVEL_UI.levels };
  return (
    <div className="px-1.5 pb-1 pt-2">
      <div role="group" aria-label={tr(COPY.way, lang)}>
        <Segmented<Way> value={way} options={WAYS.map((id) => ({ value: id, label: tr(label[id], lang) }))} onChange={pickWay} />
      </div>
      <div className="mt-4">
        {way === "practice" && <PracticeSetup mode={mode} level={level} onStart={onPractice} />}
        {way === "match" && <MatchSetup to={to} mode={mode} level={level} onStart={onMatch} />}
        {way === "levels" && (
          <>
            <p className="text-sm text-ink/70">{tr(LEVEL_UI.levelsAbout, lang)}</p>
            <div className="mt-4 flex flex-col gap-2">
              {DRILL_IDS.map((id, i) => (
                <LevelRow key={id} id={id} n={i + 1} onPick={onLevel} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Singles or doubles, and how hard the opponent is, with `best` beside the difficulty if there is a record to show. */
function Opponent({ mode, level, best }: { mode: Mode; level: Level; best?: number }) {
  const lang = useLang();
  const t = (text: Text) => tr(text, lang);
  return (
    <>
      <div className="mt-5">
        <div className="mb-2 text-xs tracking-widest text-ink/60">{t(COPY.mode)}</div>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t(COPY.mode)}>
          {MODE_IDS.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => pickMode(id)} className={pill(mode === id)}>
              {t(MODE_COPY[id])}
            </button>
          ))}
        </div>
        {mode === "doubles" && <p className="mt-2 text-xs text-ink/60">{t(COPY.doublesNote)}</p>}
      </div>
      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs tracking-widest text-ink/60">
          <span>{t(COPY.difficulty)}</span>
          {best !== undefined && (
            <span>
              {t(COPY.best)} <b className="font-brand text-sm text-ink">{best}</b>
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t(COPY.difficulty)}>
          {LEVEL_IDS.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={level === id} onClick={() => pickLevel(id)} className={pill(level === id, true)}>
              {t(LEVEL_COPY[id].name)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink/60">{t(LEVEL_COPY[level].about)}</p>
      </div>
    </>
  );
}

/** Setting up the practice game. */
function PracticeSetup({ mode, level, onStart }: { mode: Mode; level: Level; onStart: () => void }) {
  const lang = useLang();
  const best = useBest(mode, level);
  return (
    <>
      <p className="text-sm text-ink/70">{tr(COPY.practiceAbout, lang)}</p>
      <Opponent mode={mode} level={level} best={best} />
      <button type="button" onClick={onStart} className={`${PRIMARY} mt-6 w-full py-3`}>
        {tr(COPY.start, lang)}
      </button>
    </>
  );
}

/** Setting up a match: its length, singles or doubles, the difficulty, and the record for those. */
function MatchSetup({ to, mode, level, onStart }: { to: MatchTo; mode: Mode; level: Level; onStart: () => void }) {
  const lang = useLang();
  const t = (text: Text, vars?: Record<string, string | number>) => (vars ? fill(tr(text, lang), vars) : tr(text, lang));
  const rec = useMatchRecord(to, mode, level);
  return (
    <>
      <p className="text-sm text-ink/70">{t(MATCH_UI.about)}</p>
      <div className="mt-5">
        <div className="mb-2 text-xs tracking-widest text-ink/60">{t(MATCH_UI.length)}</div>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t(MATCH_UI.length)}>
          {MATCH_TO.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={to === n} onClick={() => pickMatchTo(String(n) as "7" | "11")} className={pill(to === n)}>
              {t(MATCH_UI.toN, { n })}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink/60">{t(MATCH_UI.winBy2)}</p>
      </div>
      <Opponent mode={mode} level={level} />
      <RecordLine rec={rec} className="mt-5 text-center text-sm text-ink/80" />
      <button type="button" onClick={onStart} className={`${PRIMARY} mt-3 w-full py-3`}>
        {t(MATCH_UI.start)}
      </button>
    </>
  );
}

/**
 * What to play next after a match: the challenge for the fault made most, if any was made twice
 * or more; otherwise a harder opponent after an easy win, or an easier one after a heavy loss.
 */
function nextFor(r: MatchResult): { drill: DrillId; fault: keyof Tally["faults"]; n: number } | { level: Level; harder: boolean } | null {
  const faults = Object.entries(r.tally.faults) as [keyof Tally["faults"], number][];
  const [fault, n] = faults.reduce((a, b) => (b[1] > a[1] ? b : a));
  if (n >= 2) return { drill: FAULT_DRILL[fault], fault, n };
  const i = LEVEL_IDS.indexOf(r.spec.level);
  const margin = Math.abs(r.you - r.them);
  if (r.won && margin >= 4 && i < LEVEL_IDS.length - 1) return { level: LEVEL_IDS[i + 1], harder: true };
  if (!r.won && margin >= 4 && i > 0) return { level: LEVEL_IDS[i - 1], harder: false };
  return null;
}

/** How a match went: won or lost and the score, the play on each side, the record, and what to play next. */
function MatchOver({
  r,
  cardReady,
  onCard,
  onMatch,
  onLevel,
  onMenu,
}: {
  r: MatchResult;
  cardReady: boolean;
  onCard: () => void;
  onMatch: (spec: MatchSpec) => void;
  onLevel: (d: DrillId) => void;
  onMenu: () => void;
}) {
  const lang = useLang();
  const t = (text: Text, vars?: Record<string, string | number>) => (vars ? fill(tr(text, lang), vars) : tr(text, lang));
  const tally = r.tally;
  const faults = tally.faults.serve + tally.faults.bounce + tally.faults.kitchen;
  const next = nextFor(r);
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-end overflow-y-auto bg-gradient-to-t from-glass-dialog via-slate-950/80 to-slate-950/30 px-6 pb-[max(env(safe-area-inset-bottom),28px)] pt-[max(env(safe-area-inset-top),16px)]">
      <div className="text-sm tracking-widest text-ink/70">{t(MATCH_UI.over, { board: matchBoard(r.spec, lang) })}</div>
      <div className={`mt-3 animate-[fp-pop_0.45s_ease-out_both] text-4xl font-black ${r.won ? "text-accent" : "text-ink"}`}>{t(r.won ? MATCH_UI.won : MATCH_UI.lost)}</div>
      <div className="mt-1 font-brand text-7xl leading-none drop-shadow">{r.score}</div>
      <div className="mt-1 text-sm text-ink/70">{t(MATCH_UI.minutes, { n: r.minutes })}</div>
      <dl className="mt-5 grid w-full max-w-xs grid-cols-3 gap-2 text-center">
        {(
          [
            [t(MATCH_UI.points), tally.points],
            [t(COPY.rally), tally.longest],
            [t(MATCH_UI.serves), tally.serves ? `${tally.servesIn}/${tally.serves}` : "–"],
            [t(MATCH_UI.errors), tally.errors],
            [t(MATCH_UI.faults), faults],
            [t(MATCH_UI.theirs), tally.theirErrors + tally.theirFaults],
          ] as const
        ).map(([label, n]) => (
          // The number shows above its label, but the label comes first, as a list of terms wants.
          <div key={label} className="flex flex-col-reverse rounded-2xl bg-fill-strong py-2.5 ring-1 ring-hairline">
            <dt className="mt-1 px-1 text-xs leading-tight text-ink/70">{label}</dt>
            <dd className="font-brand text-2xl leading-none">{n}</dd>
          </div>
        ))}
      </dl>
      <RecordLine rec={r.rec} className="mt-3 text-sm text-ink/80" />
      {next && (
        <div className="mt-4 flex w-full max-w-xs items-center gap-3 rounded-2xl bg-fill-strong py-2.5 pl-4 pr-2.5 ring-1 ring-hairline-strong">
          <div className="min-w-0 flex-1">
            <div className="text-xs tracking-widest text-ink/60">{t(MATCH_UI.suggest)}</div>
            <div className="text-sm leading-snug">
              {"drill" in next
                ? t(MATCH_UI.faultedN, { fault: t(FAULT_NAME[next.fault]), n: next.n })
                : t(next.harder ? MATCH_UI.easyWin : MATCH_UI.bigLoss, { level: t(LEVEL_COPY[next.level].name) })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => ("drill" in next ? onLevel(next.drill) : onMatch({ ...r.spec, level: next.level }))}
            className={`${SECONDARY} shrink-0 px-3 py-2 text-sm`}
          >
            {"drill" in next ? t(MATCH_UI.goLevel, { level: t(DRILL_COPY[next.drill].name) }) : t(LEVEL_COPY[next.level].name)}
          </button>
        </div>
      )}
      <button onClick={onCard} disabled={!cardReady} className={`${PRIMARY} mt-5 w-full max-w-xs py-3 text-lg`}>
        {cardReady ? t(COPY.shareCard) : t(COPY.makingCard)}
      </button>
      <button onClick={() => onMatch(r.spec)} className={`${SECONDARY} mt-3 w-full max-w-xs py-3 text-lg`}>
        {t(MATCH_UI.again)}
      </button>
      <button onClick={onMenu} className="mt-2 py-2 text-sm text-ink/80 active:text-ink">
        {t(COPY.toMenu)}
      </button>
    </div>
  );
}
