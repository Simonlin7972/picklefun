"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DialogActions, DialogHeader, FullScreenDialog, Modal } from "@/components/ui/primitives";
import { calledScore, type Game, type Team } from "@/lib/scoring";
import { activeTimeout, TIMEOUT_SECONDS, timeoutsAllowed, timeoutsLeft, type Match } from "@/lib/scoreboard";
import { useLang } from "../useLang";
import { COMMON } from "./copy/common";
import { joinCall, PLAY } from "./copy/play";
import { TEAM_COLOR } from "./CourtMini";
import { speak } from "./hooks";
import { speechLang, teamName, useText } from "./i18n";
import { PAGE, PRIMARY, SECONDARY } from "./ui";

/** Seconds left on the clock: counted from when the time-out was called, so a reload picks it up. */
const secondsLeft = (at: string, now: number) => Math.max(0, TIMEOUT_SECONDS - (now - Date.parse(at)) / 1000);

/** The last stretch, when the clock turns to the accent and says to get ready. */
const SOON = 15;

const clockText = (s: number) => {
  const whole = Math.ceil(s);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

/** Asks which team calls the time-out, with how many each has left. A sheet on a phone. */
export function TimeoutPicker({ open, match, sides, onPick, onClose }: { open: boolean; match: Match; sides: Team[]; onPick: (team: Team) => void; onClose: () => void }) {
  const titleId = useId();
  const lang = useLang();
  const t = useText();
  const { setup } = match;
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-5">
        <DialogHeader id={titleId} title={t(PLAY.timeoutQ)} sub={t(PLAY.timeoutRule, { n: timeoutsAllowed(setup.winAt) })} />
        <div className="grid grid-cols-2 gap-2">
          {sides.map((team) => {
            const left = timeoutsLeft(match, team);
            return (
              <button
                key={team}
                type="button"
                disabled={left === 0}
                onClick={() => {
                  onClose();
                  onPick(team);
                }}
                className="flex min-h-24 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-3 text-ink shadow-lg ring-2 shadow-black/20 ring-hairline-strong transition hover:brightness-110 active:scale-[0.97] disabled:opacity-40 disabled:hover:brightness-100 disabled:active:scale-100"
                style={{ background: TEAM_COLOR[team] }}
              >
                <span className="line-clamp-2 max-w-full text-center text-lg leading-tight font-bold [overflow-wrap:anywhere]">{teamName(setup.teamNames[team], team, lang)}</span>
                <span className="text-xs font-medium text-ink/85">{left ? t(PLAY.timeoutsLeft, { n: left }) : t(PLAY.timeoutsGone)}</span>
              </button>
            );
          })}
        </div>
        <DialogActions>
          <button type="button" onClick={onClose} className={`${SECONDARY} h-11 px-5 text-sm`}>
            {t(COMMON.cancel)}
          </button>
        </DialogActions>
      </div>
    </Modal>
  );
}

/**
 * The time-out under way, over the whole screen: a minute counting down, the call to resume at,
 * and the button that sends the players back on. When the minute is up it says so, out loud too
 * if the score is being read out, and buzzes the phone; the players still come back with the button.
 */
export function TimeoutClock({ match, game, voice, onResume, onMistake }: { match: Match; game: Game; voice: boolean; onResume: () => void; onMistake: () => void }) {
  const active = activeTimeout(match);
  const lang = useLang();
  const t = useText();
  const titleId = useId();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);

  const left = active ? secondsLeft(active.at, now) : TIMEOUT_SECONDS;
  const up = left <= 0;
  const soon = !up && left <= SOON;

  // Said once, when the clock reaches zero while this screen is open.
  const told = useRef(false);
  useEffect(() => {
    if (!up || told.current) return;
    told.current = true;
    navigator.vibrate?.([200, 100, 200]);
    if (voice) speak(t(PLAY.timeoutUpSpoken), speechLang(lang));
  }, [up, voice, lang, t]);

  if (!active) return null;
  const team = active.team;
  const name = teamName(match.setup.teamNames[team], team, lang);
  // Drawn as a ring that empties as the minute runs out.
  const R = 88;
  const C = 2 * Math.PI * R;

  return (
    <FullScreenDialog onClose={onResume} labelledBy={titleId} className={PAGE}>
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col items-center px-edge pt-[max(var(--edge),env(safe-area-inset-top))] pb-[max(var(--edge),env(safe-area-inset-bottom))] side:max-w-3xl side:flex-row side:gap-8">
        <div className="flex flex-1 flex-col items-center justify-center gap-5 side:gap-3">
          <h2 id={titleId} className="flex items-center gap-2 text-lg font-bold">
            <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: TEAM_COLOR[team] }} />
            {t(PLAY.timeoutOf, { team: name })}
          </h2>
          <div className="relative aspect-square w-[min(72vw,16rem)] side:w-[min(52vh,12rem)]" role="timer" aria-live="off" aria-label={up ? t(PLAY.timeoutUp) : t(PLAY.timeoutClock, { time: clockText(left) })}>
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
              <circle cx={100} cy={100} r={R} fill="none" strokeWidth={10} className="stroke-hairline" />
              <circle
                cx={100}
                cy={100}
                r={R}
                fill="none"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - left / TIMEOUT_SECONDS)}
                className={`transition-[stroke-dashoffset] duration-300 ease-linear ${up || soon ? "stroke-accent" : ""}`}
                style={{ stroke: up || soon ? undefined : TEAM_COLOR[team] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-6xl leading-none font-extrabold tabular-nums side:text-5xl ${up || soon ? "text-accent" : "text-ink"}`}>{up ? "0:00" : clockText(left)}</span>
            </div>
          </div>
          {/* Said politely, once, when the clock turns: not every second. */}
          <p aria-live="polite" className={`h-5 text-sm font-semibold ${up || soon ? "text-accent" : "text-transparent"}`}>
            {up ? t(PLAY.timeoutUp) : soon ? t(PLAY.timeoutSoon) : ""}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 side:max-w-xs side:justify-center">
          <p className="text-center text-sm text-ink-secondary">
            {t(PLAY.timeoutScore, { call: joinCall(calledScore(game), lang) })}
            <span className="mx-1.5 text-ink-hint">·</span>
            {t(PLAY.timeoutLeftAfter, { n: timeoutsLeft(match, team) })}
          </p>
          <button type="button" onClick={onResume} className={`${PRIMARY} mt-2 h-14 text-lg`}>
            {t(PLAY.timeoutResume)}
          </button>
          <button type="button" onClick={onMistake} className={`${SECONDARY} h-11 text-sm`}>
            {t(PLAY.timeoutMistake)}
          </button>
        </div>
      </div>
    </FullScreenDialog>
  );
}
