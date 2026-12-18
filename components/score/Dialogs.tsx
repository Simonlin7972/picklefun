"use client";

import { useId, useState } from "react";
import { DialogActions, DialogHeader, Modal } from "@/components/ui/primitives";
import type { Game, Slot, Team } from "@/lib/scoring";
import { DEFAULT_PLAYERS, DEFAULT_TEAM_NAMES, lineup, scoreProblem, type Setup } from "@/lib/scoreboard";
import { useLang } from "../useLang";
import { COMMON } from "./copy/common";
import { PLAY } from "./copy/play";
import { SETUP } from "./copy/setup";
import { TEAM_COLOR } from "./CourtMini";
import { teamName, useText } from "./i18n";
import { FIELD, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];

/** The final score of a game nobody had a free hand to keep, typed in once it is over. */
export function ScoreDialog({
  open,
  setup,
  start,
  onSave,
  onClose,
}: {
  open: boolean;
  setup: Setup;
  /** What the fields start at: a score typed earlier, or what was kept so far. */
  start: Record<Team, number> | null;
  onSave: (score: Record<Team, number>) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} size="md">
      {open && <ScoreForm titleId={titleId} setup={setup} start={start} onSave={onSave} onClose={onClose} />}
    </Modal>
  );
}

function ScoreForm({
  titleId,
  setup,
  start,
  onSave,
  onClose,
}: {
  titleId: string;
  setup: Setup;
  start: Record<Team, number> | null;
  onSave: (score: Record<Team, number>) => void;
  onClose: () => void;
}) {
  const [typed, setTyped] = useState<Record<Team, string>>({ A: start ? String(start.A) : "", B: start ? String(start.B) : "" });
  const score = { A: Number(typed.A), B: Number(typed.B) };
  const filled = typed.A !== "" && typed.B !== "";
  const lang = useLang();
  const t = useText();
  const problem = filled ? scoreProblem(score, setup.winAt, lang) : null;
  const step = (team: Team, by: number) => setTyped((t) => ({ ...t, [team]: String(Math.min(99, Math.max(0, (Number(t[team]) || 0) + by))) }));

  return (
    <form
      className="flex flex-col gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!filled || problem?.block) return;
        onClose();
        onSave(score);
      }}
    >
      <DialogHeader id={titleId} title={t(PLAY.scoreTitle)} sub={t(PLAY.scoreSub, { n: setup.winAt })} />
      {TEAMS.map((team) => (
        <div key={team} className="flex items-center gap-2">
          <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
          <label htmlFor={`${titleId}-${team}`} className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{teamName(setup.teamNames[team], team, lang)}</span>
            <span className="block truncate text-xs text-ink-caption">{lineup(setup, team).join("・")}</span>
          </label>
          <button type="button" aria-label={t(PLAY.minusOne, { team: teamName(setup.teamNames[team], team, lang) })} onClick={() => step(team, -1)} className={`${SECONDARY} h-11 w-11 shrink-0 text-xl`}>
            −
          </button>
          <input
            id={`${titleId}-${team}`}
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            value={typed[team]}
            placeholder="0"
            onChange={(e) => setTyped((t) => ({ ...t, [team]: e.target.value.replace(/\D/g, "").slice(0, 2) }))}
            className={`${FIELD} h-12 w-16! text-center text-2xl! font-extrabold tabular-nums`}
          />
          <button type="button" aria-label={t(PLAY.plusOne, { team: teamName(setup.teamNames[team], team, lang) })} onClick={() => step(team, 1)} className={`${SECONDARY} h-11 w-11 shrink-0 text-xl`}>
            +
          </button>
        </div>
      ))}
      <p role="status" className={`min-h-5 text-sm ${problem?.block ? "text-error" : "text-warning"}`}>
        {problem?.text}
      </p>
      <DialogActions>
        <button type="button" onClick={onClose} className={`${SECONDARY} h-11 px-5 text-sm`}>
          {t(COMMON.cancel)}
        </button>
        <button type="submit" disabled={!filled || problem?.block} className={`${PRIMARY} h-11 px-5 text-sm disabled:opacity-40`}>
          {t(problem ? PLAY.saveAnyway : COMMON.save)}
        </button>
      </DialogActions>
    </form>
  );
}

/** Names put in or corrected during or after the game; a blank goes back to the default. */
export function RenameDialog({
  open,
  setup,
  game,
  onSave,
  onClose,
}: {
  open: boolean;
  setup: Setup;
  game: Game;
  onSave: (names: { teamNames: Record<Team, string>; players: Record<Team, [string, string]> }) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} size="md">
      {open && <RenameForm titleId={titleId} setup={setup} game={game} onSave={onSave} onClose={onClose} />}
    </Modal>
  );
}

function RenameForm({
  titleId,
  setup,
  game,
  onSave,
  onClose,
}: {
  titleId: string;
  setup: Setup;
  game: Game;
  onSave: (names: { teamNames: Record<Team, string>; players: Record<Team, [string, string]> }) => void;
  onClose: () => void;
}) {
  const lang = useLang();
  const t = useText();
  // A default name stays a placeholder, so there is nothing to delete before typing.
  const typed = (v: string, d: string) => (v === d ? "" : v);
  const [teamNames, setTeamNames] = useState<Record<Team, string>>({ A: typed(setup.teamNames.A, DEFAULT_TEAM_NAMES.A), B: typed(setup.teamNames.B, DEFAULT_TEAM_NAMES.B) });
  const [players, setPlayers] = useState<Record<Team, [string, string]>>({
    A: [typed(setup.players.A[0], DEFAULT_PLAYERS.A[0]), typed(setup.players.A[1], DEFAULT_PLAYERS.A[1])],
    B: [typed(setup.players.B[0], DEFAULT_PLAYERS.B[0]), typed(setup.players.B[1], DEFAULT_PLAYERS.B[1])],
  });
  const setPlayer = (team: Team, slot: Slot, value: string) =>
    setPlayers((p) => {
      const pair = [...p[team]] as [string, string];
      pair[slot] = value;
      return { ...p, [team]: pair };
    });

  return (
    <form
      className="flex flex-col gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        onClose();
        onSave({ teamNames, players });
      }}
    >
      <DialogHeader id={titleId} title={t(PLAY.rename)} />
      {TEAMS.map((team) => {
        // Listed by where each player stands now, so the right name goes on the right person.
        // In singles the one player is listed alone, with no side.
        const order: Slot[] = setup.singles ? [0] : [game.right[team], (1 - game.right[team]) as Slot];
        return (
          <fieldset key={team} className="flex flex-col gap-2">
            <legend className="sr-only">{teamName(setup.teamNames[team], team, lang)}</legend>
            <div className="flex items-center gap-2">
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
              <input
                className={`${FIELD} font-bold`}
                aria-label={t(PLAY.teamNameField)}
                value={teamNames[team]}
                placeholder={teamName(DEFAULT_TEAM_NAMES[team], team, lang)}
                maxLength={40}
                onChange={(e) => setTeamNames((t) => ({ ...t, [team]: e.target.value }))}
              />
            </div>
            {order.map((slot, i) => (
              <label key={slot} className="flex items-center gap-2 pl-5">
                <span className="w-14 shrink-0 text-xs text-ink-caption">{t(setup.singles ? SETUP.player : i === 0 ? PLAY.nowRight : PLAY.nowLeft)}</span>
                <input
                  className={FIELD}
                  value={players[team][slot]}
                  placeholder={DEFAULT_PLAYERS[team][slot]}
                  maxLength={40}
                  onChange={(e) => setPlayer(team, slot, e.target.value)}
                />
              </label>
            ))}
          </fieldset>
        );
      })}
      <DialogActions>
        <button type="button" onClick={onClose} className={`${SECONDARY} h-11 px-5 text-sm`}>
          {t(COMMON.cancel)}
        </button>
        <button type="submit" className={`${PRIMARY} h-11 px-5 text-sm`}>
          {t(COMMON.save)}
        </button>
      </DialogActions>
    </form>
  );
}
