"use client";

import { use, useLayoutEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { bucket, track } from "@/lib/analytics";
import { loadFriends, remember, saveFriends } from "@/lib/friends";
import { loadNights, nightOf, saveNights } from "@/lib/records";
import { begin, freeCourt, loadSession, record, saveSession, setScored, startSession, unbegin, type CourtGame, type Level, type Lineup, type Mode, type Session } from "@/lib/rotation";
import { calledScore, otherTeam, type Slot, type Team } from "@/lib/scoring";
import type { Text } from "@/lib/i18n";
import {
  abortMatch,
  addRally,
  archive,
  callTimeout,
  cancelTimeout,
  endTimeout,
  enterScore,
  forget,
  load,
  rename,
  replay,
  save,
  setFirstServing,
  startMatch,
  undoRally,
  type Match,
  type Saved,
  type Setup,
  type WinAt,
  DEFAULT_TEAM_NAMES,
} from "@/lib/scoreboard";
import { useLang } from "../useLang";
import { COMMON } from "./copy/common";
import { joinCall, PLAY } from "./copy/play";
import { TEAM_COLOR } from "./CourtMini";
import { speechLang, teamName, useText } from "./i18n";
import { PlayView } from "./PlayView";
import { RotationView } from "./RotationView";
import { SetupView } from "./SetupView";
import { speak, useOffline, useVoice, useWakeLock } from "./hooks";
import { Brand, Confirm, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

/** Taps closer together than this are taken as one tap that registered twice. */
const DOUBLE_TAP_MS = 350;

type View = "setup" | "resume" | "play";

function firstView(saved: Saved): View {
  const m = saved.current;
  if (!m) return "setup";
  if (m.status !== "running") return "play";
  // A match with no rally yet has nothing to lose: back to the form, its names filled in.
  if (m.rallies.length === 0) return "setup";
  // Coming back to a game in progress asks first, so a stray tap on the way in scores nothing.
  return "resume";
}

/**
 * Tonight's rotation, with any game scored on this phone that never got its first rally put
 * back: winner stays forgets it was started, the mixer keeps it on court but no longer scored.
 */
function freshSession(saved: Saved): Session | null {
  let s = loadSession();
  const m = saved.current;
  for (const g of s?.onCourt ?? []) {
    if (!s || !g.scored) continue;
    const started = m && m.id === g.matchId && (m.status !== "running" || m.rallies.length > 0);
    if (!started) s = s.mode === "mixer" ? setScored(s, g.matchId, false) : unbegin(s, g.matchId);
  }
  return s;
}

/** Matches already reported as finished, so an undo and a winning rally again, or a corrected final score, count once. */
const reported = new Set<string>();

/** Whether a finished match still has to be reported; asking marks it as done. */
function firstReport(id: string): boolean {
  if (reported.has(id)) return false;
  reported.add(id);
  return true;
}

/** Reports a finished match: how it was scored and roughly how long it took, never names or the score. */
function trackFinish(m: Match, how: "live" | "typed", rotation: boolean) {
  if (!firstReport(m.id)) return;
  const minutes = m.endedAt ? (Date.parse(m.endedAt) - Date.parse(m.startedAt)) / 60_000 : 0;
  track("score_finish", {
    how,
    win_at: m.setup.winAt,
    mode: rotation ? "rotation" : "single",
    rallies: how === "live" ? bucket(m.rallies.length, [10, 20, 30, 40]) : null,
    minutes: how === "live" ? bucket(minutes, [5, 10, 15, 20, 30]) : null,
  });
}

const newId = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/** `onPlaying` is told whether a match or a night of rotation is under way, rather than being set up. */
export default function Scoreboard({ onPlaying }: { onPlaying: (playing: boolean) => void }) {
  use(browser("The scoreboard reads its matches from localStorage."));
  const [saved, setSaved] = useState<Saved>(load);
  const [view, setView] = useState<View>(() => firstView(saved));
  const [session, setSession] = useState<Session | null>(() => freshSession(saved));
  // Kept as a text, so it follows the language menu while it shows.
  const [error, setError] = useState<Text | null>(null);
  const lang = useLang();
  const t = useText();
  const say = (text: string) => speak(text, speechLang(lang));
  const sayOver = (m: Match, winner: Team, score: Record<Team, number>) =>
    say(t(PLAY.overSpoken, { team: teamName(m.setup.teamNames[winner], winner, lang), w: score[winner], l: score[otherTeam(winner)] }));
  const lastTap = useRef(0);
  const [voice, setVoice] = useVoice();

  const match = saved.current;
  const playing = view === "play" && match?.status === "running";
  useWakeLock(playing);
  useOffline(lang);
  // Told before the screen is drawn, so what goes under the setup page never shows under a match.
  const underWay = view !== "setup" || session !== null;
  useLayoutEffect(() => onPlaying(underWay), [onPlaying, underWay]);
  const inRotation = (m: Match) => !!session?.onCourt.some((g) => g.scored && g.matchId === m.id);
  /** The rotation game being scored now, if any: only one game at a time can be kept on this phone. */
  const scoringId = match?.status === "running" && inRotation(match) ? match.id : null;

  /** Saves first and shows the change only once the phone has it. */
  const commit = (next: Saved): boolean => {
    if (!save(next)) {
      setError(PLAY.saveFailed);
      return false;
    }
    setError(null);
    setSaved(next);
    return true;
  };

  const commitSession = (next: Session | null): boolean => {
    if (!saveSession(next)) {
      setError(PLAY.saveFailed);
      return false;
    }
    setError(null);
    setSession(next);
    return true;
  };

  const tooSoon = () => {
    const now = performance.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) return true;
    lastTap.current = now;
    return false;
  };

  /** Starts a match and returns its id, or null when it could not be saved. */
  const start = (setup: Setup, mode: "single" | "rotation" = "single", id = newId()): string | null => {
    const now = new Date().toISOString();
    const next = { ...archive(saved, now), current: startMatch(setup, now, id) };
    if (!commit(next)) return null;
    track("score_start", { win_at: setup.winAt, mode });
    setView("play");
    lastTap.current = performance.now();
    return id;
  };

  const startRotation = (names: string[], winAt: WinAt, how: { mode: Mode; courts: number; levels: Record<string, Level> }) => {
    const now = new Date().toISOString();
    if (commitSession(startSession(names, winAt, newId(), now, how))) {
      // Next time, tonight's people can be picked instead of typed.
      saveFriends(remember(loadFriends(), names, now, how.levels));
      track("rotation_start", { players: names.length, win_at: winAt, how: how.mode, courts: how.courts });
    }
  };

  const setupOf = (s: Session, l: Pick<Lineup, "A" | "B" | "firstServing">, right: Record<Team, Slot>, winAt: WinAt): Setup => {
    const name = (id: string) => s.players.find((p) => p.id === id)?.name ?? "";
    return {
      teamNames: { ...DEFAULT_TEAM_NAMES },
      players: { A: [name(l.A[0]), name(l.A[1])], B: [name(l.B[0]), name(l.B[1])] },
      firstServing: l.firstServing,
      right,
      winAt,
    };
  };

  /** Sends the next four on the free court, scoring their game on this phone when `score`. */
  const playRotation = (l: Lineup, right: Record<Team, Slot>, winAt: WinAt, score: boolean) => {
    if (!session) return;
    const court = freeCourt(session);
    if (!court) return;
    const id = newId();
    if (score && !start(setupOf(session, l, right, winAt), "rotation", id)) return;
    commitSession(begin({ ...session, winAt }, id, l, { court, scored: score }));
  };

  /** Starts keeping the score of a game already on court. */
  const scoreCourt = (g: CourtGame) => {
    if (!session || scoringId) return;
    if (start(setupOf(session, { ...g, firstServing: "A" }, { A: 0, B: 0 }, session.winAt), "rotation", g.matchId)) commitSession(setScored(session, g.matchId, true));
  };

  /** A game this phone did not score is over: `winner` is null when no one said who won. */
  const finishCourt = (matchId: string, winner: Team | null) => {
    if (!session || !commitSession(record(session, winner, matchId))) return;
    // Played on our court rota all the same, so it counts as a finished game.
    if (firstReport(matchId)) track("score_finish", { how: "result", win_at: session.winAt, mode: "rotation", rallies: null, minutes: null });
  };

  const rally = (team: Team) => {
    if (!match || tooSoon()) return;
    const updated = addRally(match, team, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    const game = replay(updated);
    if (game.winner) trackFinish(updated, "live", inRotation(updated));
    if (game.winner) {
      if (voice) sayOver(updated, game.winner, game.score);
    } else if (voice) {
      say(joinCall(calledScore(game), lang));
    }
  };

  const undo = () => {
    if (!match || tooSoon()) return;
    const updated = undoRally(match, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    if (voice) say(joinCall(calledScore(replay(updated)), lang));
  };

  const typeScore = (score: Record<Team, number>) => {
    if (!match) return;
    const updated = enterScore(match, score, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    const w = replay(updated).winner;
    if (w) trackFinish(updated, "typed", inRotation(updated));
    if (voice && w) sayOver(updated, w, score);
  };

  const firstServing = (team: Team) => {
    if (!match) return;
    const updated = setFirstServing(match, team);
    if (updated !== match) commit({ ...saved, current: updated });
  };

  const abort = () => {
    if (!match) return;
    if (commit({ ...saved, current: abortMatch(match, new Date().toISOString()) })) track("score_abort", { rallies: bucket(match.rallies.length, [10, 20, 30, 40]) });
  };

  const next = () => {
    // A game of tonight's rotation is filed first: who won decides who plays next.
    if (match && session && inRotation(match) && !commitSession(record(session, replay(match).winner, match.id))) return;
    if (!commit(archive(saved, new Date().toISOString()))) return;
    setView("setup");
  };

  /**
   * A stopped game dropped as if it never started: not kept in the history, and in a rotation
   * taken off court without counting, so the same four can be sent on again.
   */
  const cancel = () => {
    if (!match || match.status !== "aborted") return;
    const rotation = inRotation(match);
    if (rotation && session && !commitSession(unbegin(session, match.id))) return;
    if (!commit({ ...saved, current: null })) return;
    track("score_cancel", { rotation, rallies: bucket(match.rallies.length, [10, 20, 30, 40]) });
    setView("setup");
  };

  const timeout = (team: Team) => {
    if (!match) return;
    const updated = callTimeout(match, team, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    track("score_timeout", { win_at: match.setup.winAt, rallies: bucket(match.rallies.length, [10, 20, 30, 40]) });
    if (voice) say(t(PLAY.timeoutCalledSpoken, { team: teamName(match.setup.teamNames[team], team, lang) }));
  };

  const resume = () => {
    if (!match) return;
    const updated = endTimeout(match, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    if (voice) say(joinCall(calledScore(replay(updated)), lang));
  };

  const timeoutMistake = () => {
    if (match) commit({ ...saved, current: cancelTimeout(match) });
  };

  const toggleVoice = (on: boolean) => {
    setVoice(on);
    track("score_voice", { on });
  };

  const shownError = error && t(error);
  const lastSetup: Setup | null = match?.setup ?? saved.history[0]?.setup ?? null;

  if (view === "resume" && match) {
    return <Resume match={match} onContinue={() => setView("play")} onStop={() => { abort(); setView("play"); }} />;
  }
  if (view === "play" && match) {
    return (
      <PlayView
        match={match}
        game={replay(match)}
        error={shownError}
        voice={voice}
        onRally={rally}
        onUndo={undo}
        onAbort={abort}
        onNext={next}
        nextLabel={t(inRotation(match) ? PLAY.nextInRotation : PLAY.playAgain)}
        onVoice={toggleVoice}
        onEnterScore={typeScore}
        onFirstServing={firstServing}
        onRename={inRotation(match) ? undefined : (names) => commit({ ...saved, current: rename(match, names) })}
        onBack={session?.mode === "mixer" && inRotation(match) ? () => setView("setup") : undefined}
        onCancel={cancel}
        onTimeout={timeout}
        onResume={resume}
        onTimeoutMistake={timeoutMistake}
      />
    );
  }
  if (session) {
    return (
      <RotationView
        session={session}
        error={shownError}
        scoringId={scoringId}
        onChange={commitSession}
        onPlay={playRotation}
        onScore={scoreCourt}
        onFinish={finishCourt}
        onResume={() => setView("play")}
        onEnd={() => {
          // The night's games stay for the record page; the queue itself is gone.
          const night = nightOf(session, new Date().toISOString());
          if (night) saveNights([night, ...loadNights().filter((n) => n.id !== night.id)]);
          commitSession(null);
        }}
      />
    );
  }
  return <SetupView onStartRotation={startRotation} key={match?.id ?? "new"} last={lastSetup} history={saved.history} error={shownError} onStart={start} onForget={(id) => commit(forget(saved, id))} onHistory={(history) => commit({ ...saved, history })} voice={voice} onVoice={toggleVoice} />;
}

function Resume({ match, onContinue, onStop }: { match: Match; onContinue: () => void; onStop: () => void }) {
  const { setup } = match;
  const g = replay(match);
  const [asking, setAsking] = useState(false);
  const lang = useLang();
  const t = useText();
  const side = (team: Team) => (
    <span className={`flex min-w-0 flex-1 items-center gap-1.5 ${team === "A" ? "justify-end" : ""}`}>
      {team === "B" && <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR.B }} />}
      <span className="truncate text-sm font-semibold">{teamName(setup.teamNames[team], team, lang)}</span>
      {team === "A" && <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR.A }} />}
    </span>
  );
  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-edge pt-edge pb-edge">
        <header>
          <Brand title={t(COMMON.scoreboard)} />
        </header>
        <div className="flex flex-1 flex-col justify-center gap-3">
          <div className={`${PANEL} flex flex-col items-center gap-2 px-4 py-6 text-center`}>
            <p className="text-xs font-medium text-ink-caption">{t(PLAY.unfinished)}</p>
            <div className="flex w-full items-center gap-3">
              {side("A")}
              <span className="shrink-0 text-5xl leading-none font-extrabold tabular-nums">
                {g.score.A}
                <span className="mx-1.5 text-ink-hint">–</span>
                {g.score.B}
              </span>
              {side("B")}
            </div>
            <p className="text-xs text-ink-caption">{t(PLAY.ralliesKept, { n: match.rallies.length })}</p>
          </div>
          <button type="button" onClick={onContinue} className={`${PRIMARY} h-14 text-lg`}>
            {t(PLAY.continue)}
          </button>
          <button type="button" onClick={() => setAsking(true)} className={`${SECONDARY} h-11 text-sm`}>
            {t(PLAY.stopForNew)}
          </button>
        </div>
      </div>
      <Confirm open={asking} title={t(PLAY.stopTitle)} confirmLabel={t(PLAY.stop)} onConfirm={onStop} onClose={() => setAsking(false)}>
        {t(PLAY.stopBody)}
      </Confirm>
    </div>
  );
}
