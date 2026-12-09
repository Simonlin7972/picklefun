"use client";

import { use, useRef, useState } from "react";
import { browser } from "react-dom";
import { callOf, type Team } from "@/lib/scoring";
import {
  abortMatch,
  addRally,
  archive,
  forget,
  load,
  replay,
  save,
  startMatch,
  undoRally,
  type Match,
  type Saved,
  type Setup,
} from "@/lib/scoreboard";
import { TEAM_COLOR } from "./CourtMini";
import { PlayView } from "./PlayView";
import { SetupView } from "./SetupView";
import { speak, useOffline, useVoice, useWakeLock } from "./hooks";
import { Brand, Confirm, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

/** Taps closer together than this are taken as one tap that registered twice. */
const DOUBLE_TAP_MS = 350;

const SAVE_FAILED = "存不進這台手機（可能是私密瀏覽或空間不足），這一下沒有記下，請再按一次。";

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

const newId = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export default function Scoreboard() {
  use(browser("The scoreboard reads its matches from localStorage."));
  const [saved, setSaved] = useState<Saved>(load);
  const [view, setView] = useState<View>(() => firstView(saved));
  const [error, setError] = useState<string | null>(null);
  const lastTap = useRef(0);
  const [voice, setVoice] = useVoice();

  const match = saved.current;
  const playing = view === "play" && match?.status === "running";
  useWakeLock(playing);
  useOffline();

  /** Saves first and shows the change only once the phone has it. */
  const commit = (next: Saved): boolean => {
    if (!save(next)) {
      setError(SAVE_FAILED);
      return false;
    }
    setError(null);
    setSaved(next);
    return true;
  };

  const tooSoon = () => {
    const now = performance.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) return true;
    lastTap.current = now;
    return false;
  };

  const start = (setup: Setup) => {
    const now = new Date().toISOString();
    const next = { ...archive(saved, now), current: startMatch(setup, now, newId()) };
    if (!commit(next)) return;
    setView("play");
    lastTap.current = performance.now();
  };

  const rally = (team: Team) => {
    if (!match || tooSoon()) return;
    const updated = addRally(match, team, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    const game = replay(updated);
    if (game.winner) {
      if (voice) speak(`比賽結束，${updated.setup.teamNames[game.winner]}獲勝，${game.score[game.winner]}比${game.score[game.winner === "A" ? "B" : "A"]}`);
    } else if (voice) {
      speak(callOf(game).join("、"));
    }
  };

  const undo = () => {
    if (!match || tooSoon()) return;
    const updated = undoRally(match, new Date().toISOString());
    if (updated === match || !commit({ ...saved, current: updated })) return;
    if (voice) speak(callOf(replay(updated)).join("、"));
  };

  const abort = () => {
    if (!match) return;
    commit({ ...saved, current: abortMatch(match, new Date().toISOString()) });
  };

  const next = () => {
    if (!commit(archive(saved, new Date().toISOString()))) return;
    setView("setup");
  };

  const lastSetup: Setup | null = match?.setup ?? saved.history[0]?.setup ?? null;

  if (view === "resume" && match) {
    return <Resume match={match} onContinue={() => setView("play")} onStop={() => { abort(); setView("play"); }} />;
  }
  if (view === "play" && match) {
    return (
      <PlayView
        match={match}
        game={replay(match)}
        error={error}
        voice={voice}
        onRally={rally}
        onUndo={undo}
        onAbort={abort}
        onNext={next}
        onVoice={setVoice}
      />
    );
  }
  return <SetupView key={match?.id ?? "new"} last={lastSetup} history={saved.history} error={error} onStart={start} onForget={(id) => commit(forget(saved, id))} />;
}

function Resume({ match, onContinue, onStop }: { match: Match; onContinue: () => void; onStop: () => void }) {
  const { setup } = match;
  const g = replay(match);
  const [asking, setAsking] = useState(false);
  const side = (team: Team) => (
    <span className={`flex min-w-0 flex-1 items-center gap-1.5 ${team === "A" ? "justify-end" : ""}`}>
      {team === "B" && <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR.B }} />}
      <span className="truncate text-sm font-semibold">{setup.teamNames[team]}</span>
      {team === "A" && <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR.A }} />}
    </span>
  );
  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-edge pt-edge pb-edge">
        <header>
          <Brand title="計分器" />
        </header>
        <div className="flex flex-1 flex-col justify-center gap-3">
          <div className={`${PANEL} flex flex-col items-center gap-2 px-4 py-6 text-center`}>
            <p className="text-xs font-medium text-slate-400">上次的比賽還沒打完</p>
            <div className="flex w-full items-center gap-3">
              {side("A")}
              <span className="shrink-0 text-5xl leading-none font-extrabold tabular-nums">
                {g.score.A}
                <span className="mx-1.5 text-slate-500">–</span>
                {g.score.B}
              </span>
              {side("B")}
            </div>
            <p className="text-xs text-slate-400">已記 {match.rallies.length} 球</p>
          </div>
          <button type="button" onClick={onContinue} className={`${PRIMARY} h-14 text-lg`}>
            繼續這場比賽
          </button>
          <button type="button" onClick={() => setAsking(true)} className={`${SECONDARY} h-11 text-sm`}>
            中止，改開新的一場
          </button>
        </div>
      </div>
      <Confirm open={asking} title="中止這場比賽？" confirmLabel="中止" onConfirm={onStop} onClose={() => setAsking(false)}>
        比分會保存成「未完賽」，不判勝負。
      </Confirm>
    </div>
  );
}
