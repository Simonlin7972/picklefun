"use client";

import { useState } from "react";
import { ArrowsClockwise, Trash } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/primitives";
import type { Slot, Team } from "@/lib/scoring";
import { cleanName, DEFAULT_PLAYERS, DEFAULT_TEAM_NAMES, defaultSetup, replay, rulesLabel, WIN_AT_OPTIONS, type Match, type Setup, type WinAt } from "@/lib/scoreboard";
import { TEAM_COLOR } from "./CourtMini";
import { RosterForm } from "./RotationView";
import type { Level, Mode as RotationMode } from "@/lib/rotation";
import { Brand, Confirm, FIELD, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];

type Form = {
  teamNames: Record<Team, string>;
  players: Record<Team, [string, string]>;
  firstServing: Team;
  right: Record<Team, Slot>;
  winAt: WinAt;
};

/** A typed name shows in the field; a default one stays a placeholder, so there is nothing to delete. */
function formFrom(setup: Setup | null): Form {
  const typed = (v: string, d: string) => (v === d ? "" : v);
  return {
    teamNames: { A: setup ? typed(setup.teamNames.A, DEFAULT_TEAM_NAMES.A) : "", B: setup ? typed(setup.teamNames.B, DEFAULT_TEAM_NAMES.B) : "" },
    players: {
      A: [setup ? typed(setup.players.A[0], DEFAULT_PLAYERS.A[0]) : "", setup ? typed(setup.players.A[1], DEFAULT_PLAYERS.A[1]) : ""],
      B: [setup ? typed(setup.players.B[0], DEFAULT_PLAYERS.B[0]) : "", setup ? typed(setup.players.B[1], DEFAULT_PLAYERS.B[1]) : ""],
    },
    firstServing: setup?.firstServing ?? "A",
    right: setup ? { ...setup.right } : { A: 0, B: 0 },
    winAt: setup?.winAt ?? 11,
  };
}

function setupFrom(form: Form): Setup {
  const name = (team: Team, slot: Slot) => cleanName(form.players[team][slot], DEFAULT_PLAYERS[team][slot]);
  return {
    teamNames: { A: cleanName(form.teamNames.A, DEFAULT_TEAM_NAMES.A), B: cleanName(form.teamNames.B, DEFAULT_TEAM_NAMES.B) },
    players: { A: [name("A", 0), name("A", 1)], B: [name("B", 0), name("B", 1)] },
    firstServing: form.firstServing,
    right: { ...form.right },
    winAt: form.winAt,
  };
}

const field = FIELD;

export function SetupView({
  last,
  history,
  error,
  onStart,
  onStartRotation,
  onForget,
}: {
  last: Setup | null;
  history: Match[];
  error: string | null;
  onStart: (setup: Setup) => void;
  onStartRotation: (names: string[], winAt: WinAt, how: { mode: RotationMode; courts: number; levels: Record<string, Level> }) => void;
  onForget: (id: string) => void;
}) {
  const [form, setForm] = useState(() => formFrom(last));
  const [mode, setMode] = useState<"single" | "rotation">("single");
  const [deleting, setDeleting] = useState<Match | null>(null);
  const setPlayer = (team: Team, slot: Slot, value: string) =>
    setForm((f) => {
      const pair = [...f.players[team]] as [string, string];
      pair[slot] = value;
      return { ...f, players: { ...f.players, [team]: pair } };
    });

  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex w-full max-w-lg flex-col px-edge pt-edge pb-edge">
        <header className="flex items-center justify-between gap-2">
          <Brand title="計分器" />
        </header>
        <h1 className="mt-5 text-2xl leading-tight font-bold tracking-tight">{mode === "single" ? "開一場比賽" : "今晚輪流打"}</h1>
        <p className="mt-1 text-sm text-ink-caption">{mode === "single" ? `${rulesLabel(form.winAt)}・名字都可以不填` : "人比場地多的時候，幫你排誰上場"}</p>
        <div className="mt-4">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "single", label: "打一場" },
              { value: "rotation", label: "輪流打" },
            ]}
          />
        </div>

        {mode === "single" && (
          <button type="button" onClick={() => onStart({ ...defaultSetup(), winAt: form.winAt })} className={`${PRIMARY} mt-4 flex h-16 flex-col items-center justify-center`}>
            <span className="text-lg leading-tight">直接開始</span>
            <span className="text-xs font-medium opacity-75">不用填名字，打 {form.winAt} 分。名字之後在 ⋯ 裡補</span>
          </button>
        )}

        {mode === "rotation" ? (
          <RosterForm winAt={form.winAt} onWinAt={(winAt) => setForm((f) => ({ ...f, winAt }))} onStart={(names, how) => onStartRotation(names, form.winAt, how)} />
        ) : (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            onStart(setupFrom(form));
          }}
        >
          {TEAMS.map((team) => {
            const rightSlot = form.right[team];
            const leftSlot = (1 - rightSlot) as Slot;
            return (
              <fieldset key={team} className={`${PANEL} flex flex-col gap-2 p-3`}>
                <legend className="sr-only">{DEFAULT_TEAM_NAMES[team]}</legend>
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                  <input
                    className={`${field} font-bold`}
                    value={form.teamNames[team]}
                    placeholder={DEFAULT_TEAM_NAMES[team]}
                    maxLength={40}
                    aria-label={`${DEFAULT_TEAM_NAMES[team]}的隊名`}
                    onChange={(e) => setForm((f) => ({ ...f, teamNames: { ...f.teamNames, [team]: e.target.value } }))}
                  />
                </div>
                <div className="flex items-stretch gap-2">
                  <div className="flex flex-1 flex-col gap-2">
                    {([rightSlot, leftSlot] as Slot[]).map((slot, i) => (
                      <label key={slot} className="flex items-center gap-2">
                        <span className="w-[4.5rem] shrink-0 text-xs font-medium text-ink-caption">{i === 0 ? "開局站右" : "站左"}</span>
                        <input
                          className={field}
                          value={form.players[team][slot]}
                          placeholder={DEFAULT_PLAYERS[team][slot]}
                          maxLength={40}
                          aria-label={`${DEFAULT_TEAM_NAMES[team]}${i === 0 ? "開局站右" : "站左"}的球員`}
                          onChange={(e) => setPlayer(team, slot, e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={`${SECONDARY} flex w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl text-xs`}
                    aria-label={`${DEFAULT_TEAM_NAMES[team]}左右交換`}
                    onClick={() => setForm((f) => ({ ...f, right: { ...f.right, [team]: (1 - f.right[team]) as Slot } }))}
                  >
                    <ArrowsClockwise className="h-5 w-5" />
                    交換
                  </button>
                </div>
              </fieldset>
            );
          })}

          <div className={`${PANEL} p-3`}>
            <p className="mb-2 text-xs font-medium text-ink-caption">打到幾分？</p>
            <Segmented
              value={form.winAt}
              onChange={(winAt) => setForm((f) => ({ ...f, winAt }))}
              options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: `${n} 分` }))}
            />
            <p className="mt-2 text-xs leading-relaxed text-ink-caption">都要領先 2 分才算贏。人多、想快點輪的時候打 7 分。</p>
          </div>

          <div className={`${PANEL} p-3`}>
            <p className="mb-2 text-xs font-medium text-ink-caption">哪一隊先發球？</p>
            <Segmented
              value={form.firstServing}
              onChange={(firstServing) => setForm((f) => ({ ...f, firstServing }))}
              options={TEAMS.map((team) => ({
                value: team,
                label: (
                  <span className="inline-flex max-w-full items-center gap-1.5">
                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                    <span className="truncate">{cleanName(form.teamNames[team], DEFAULT_TEAM_NAMES[team])}</span>
                  </span>
                ),
              }))}
            />
            <p className="mt-2 text-xs leading-relaxed text-ink-caption">「左右」以球員面向球網為準。先發隊由站右的人發第一球，報 0–0–2。</p>
          </div>

          {error && <p className="rounded-xl bg-fault/15 px-3 py-2 text-sm text-fault-soft ring-1 ring-fault/40">{error}</p>}

          <button type="submit" className={`${PRIMARY} mt-1 h-14 text-lg`}>
            開始比賽
          </button>
        </form>
        )}

        {history.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 text-xs font-medium text-ink-caption">最近的比賽・存在這台手機</h2>
            <ul className="flex flex-col gap-1.5">
              {history.map((m) => (
                <HistoryRow key={m.id} match={m} onDelete={() => setDeleting(m)} />
              ))}
            </ul>
          </section>
        )}
      </div>

      <Confirm
        open={deleting !== null}
        title="刪掉這場紀錄？"
        confirmLabel="刪除"
        onConfirm={() => deleting && onForget(deleting.id)}
        onClose={() => setDeleting(null)}
      >
        {deleting && `${dateLabel(deleting.startedAt)}　${deleting.setup.teamNames.A} ${replay(deleting).score.A}–${replay(deleting).score.B} ${deleting.setup.teamNames.B}`}
        <br />
        刪掉之後就找不回來。
      </Confirm>
    </div>
  );
}

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });

function HistoryRow({ match, onDelete }: { match: Match; onDelete: () => void }) {
  const { setup } = match;
  const g = replay(match);
  const side = (team: Team) => (
    <span className={`flex min-w-0 flex-1 items-center gap-1.5 ${team === "B" ? "flex-row-reverse text-right" : ""}`}>
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
      <span className={`truncate ${g.winner === team ? "font-bold text-ink" : "text-ink-secondary"}`}>{setup.players[team].join("・")}</span>
    </span>
  );
  return (
    <li className="flex items-center gap-1 rounded-xl bg-fill py-2 pr-1 pl-3 text-sm">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-xs text-ink-hint">
          <span>
            {dateLabel(match.startedAt)}
            {setup.winAt !== 11 && `・${setup.winAt} 分`}
            {match.final && "・打完輸入"}
          </span>
          <span className={match.status === "completed" ? "text-accent" : undefined}>{match.status === "completed" ? "已完賽" : "未完賽"}</span>
        </div>
        <div className="mt-1 flex items-center gap-3">
          {side("A")}
          <span className="shrink-0 text-base font-bold tabular-nums">
            {g.score.A} – {g.score.B}
          </span>
          {side("B")}
        </div>
      </div>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`刪除 ${dateLabel(match.startedAt)} 這場紀錄`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
      >
        <Trash className="h-5 w-5" />
      </button>
    </li>
  );
}
