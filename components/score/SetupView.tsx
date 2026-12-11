"use client";

import { useState } from "react";
import { ArrowsClockwise, ChevronRight, DotsThree, Question } from "@/components/ui/icons";
import { BottomBar, glassTrigger, Menu, MenuItem, MenuSeparator, Switch } from "@/components/ui/primitives";
import { install, useInstall } from "@/components/usePwa";
import { track } from "@/lib/analytics";
import { forgetFriend, loadFriends, remember, saveFriends, setFriendLevel, type Friend } from "@/lib/friends";
import { FriendPicker } from "./FriendPicker";
import { HistoryPage } from "./HistoryPage";
import { RecordsPage } from "./RecordsPage";
import { BackupPage } from "./BackupPage";
import { loadNights, saveNights, type Night } from "@/lib/records";
import { Segmented } from "@/components/ui/primitives";
import type { Slot, Team } from "@/lib/scoring";
import { cleanName, DEFAULT_PLAYERS, DEFAULT_TEAM_NAMES, defaultSetup, rulesLabel, WIN_AT_OPTIONS, type Match, type Setup, type WinAt } from "@/lib/scoreboard";
import { TEAM_COLOR } from "./CourtMini";
import { RosterForm } from "./RotationView";
import type { Level, Mode as RotationMode } from "@/lib/rotation";
import { Brand, FIELD, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];
/** The order picked names fill the empty places in: each team's player on the right first. */
const PLACES: [Team, Slot][] = [
  ["A", 0],
  ["A", 1],
  ["B", 0],
  ["B", 1],
];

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
  onHistory,
  voice,
  onVoice,
}: {
  last: Setup | null;
  history: Match[];
  error: string | null;
  onStart: (setup: Setup) => void;
  onStartRotation: (names: string[], winAt: WinAt, how: { mode: RotationMode; courts: number; levels: Record<string, Level> }) => void;
  onForget: (id: string) => void;
  /** Replaces the kept matches, as when a backup is added back. Returns false when it could not be saved. */
  onHistory: (history: Match[]) => boolean;
  voice: boolean;
  onVoice: (on: boolean) => void;
}) {
  const [form, setForm] = useState(() => formFrom(last));
  const [mode, setMode] = useState<"single" | "rotation">("single");
  const [page, setPage] = useState<"history" | "friends" | "records" | "backup" | null>(null);
  const open = (next: typeof page) => {
    if (next === "records" || next === "backup") setNights(loadNights());
    setPage(next);
  };
  const [nights, setNights] = useState<Night[]>([]);
  const [friends, setFriends] = useState(loadFriends);
  const [choosing, setChoosing] = useState(false);
  const changeFriends = (next: Friend[]) => saveFriends(next) && setFriends(next);
  const forgetName = (name: string) => changeFriends(forgetFriend(friends, name));
  const rateName = (name: string, level: Level) => changeFriends(setFriendLevel(friends, name, level));
  const installable = useInstall((s) => s.prompt !== null);
  // The places in the order they show: right then left, as each team stands at the start.
  const places = PLACES.map(([team, i]): [Team, Slot] => [team, (i === 0 ? form.right[team] : 1 - form.right[team]) as Slot]);
  const typedNames = places.map(([team, slot]) => form.players[team][slot].trim()).filter(Boolean);
  const empty = places.filter(([team, slot]) => !form.players[team][slot].trim());
  const setPlayer = (team: Team, slot: Slot, value: string) =>
    setForm((f) => {
      const pair = [...f.players[team]] as [string, string];
      pair[slot] = value;
      return { ...f, players: { ...f.players, [team]: pair } };
    });

  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex w-full max-w-lg flex-col px-edge pt-edge">
        <header className="flex items-center justify-between gap-2">
          <Brand title="計分器" />
          <Menu
            label="更多"
            closeLabel="關閉"
            className="relative ml-auto"
            panelClassName="min-w-64"
            button={(props, open) => (
              <button {...props} aria-label="更多" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${glassTrigger(open)}`}>
                <DotsThree className="h-5 w-5" />
              </button>
            )}
          >
            <MenuItem opens onSelect={() => open("records")}>球友戰績</MenuItem>
            <MenuItem opens onSelect={() => open("history")} className="justify-between">
              最近的比賽
              <span className="text-xs text-ink-caption tabular-nums">{history.length} 場</span>
            </MenuItem>
            <MenuItem opens onSelect={() => open("friends")} className="justify-between">
              常打的球友
              <span className="text-xs text-ink-caption tabular-nums">{friends.length} 位</span>
            </MenuItem>
            <MenuItem opens onSelect={() => open("backup")}>備份紀錄</MenuItem>
            <MenuSeparator />
            <MenuItem checked={voice} keepOpen onSelect={() => onVoice(!voice)} className="justify-between">
              念出報分
              <Switch on={voice} />
            </MenuItem>
            {installable && <MenuItem onSelect={() => void install()}>加到主畫面，在球場上一點就開</MenuItem>}
            <MenuItem href="/?ch=score" onSelect={() => track("open_3d", { from: "score_setup", chapter: "score", demo: "" })} className="justify-between">
              看不懂報分？看 3D 計分教學
              <Question className="h-4 w-4 shrink-0 text-ink-caption" />
            </MenuItem>
          </Menu>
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
          <RosterForm friends={friends} onFriends={changeFriends} winAt={form.winAt} onWinAt={(winAt) => setForm((f) => ({ ...f, winAt }))} onStart={(names, how) => onStartRotation(names, form.winAt, how)} />
        ) : (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (typedNames.length) saveFriends(remember(loadFriends(), typedNames, new Date().toISOString()));
            onStart(setupFrom(form));
          }}
        >
          {friends.length > 0 && empty.length > 0 && (
            <button type="button" onClick={() => setChoosing(true)} className={`${SECONDARY} flex h-11 items-center justify-center gap-1 text-sm`}>
              從常打的球友選（{friends.length} 位）
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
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

          <BottomBar>
            <button type="submit" className={`${PRIMARY} h-14 text-lg`}>
              開始比賽
            </button>
          </BottomBar>
        </form>
        )}

      </div>

      {choosing && (
        <FriendPicker
          friends={friends}
          taken={typedNames}
          room={empty.length}
          hint="點今天這場的人，照你點的順序填進空的位置：橘隊右、橘隊左、藍隊右、藍隊左。"
          fullHint="空的位置都選好了"
          onAdd={(picked) => {
            setForm((f) => {
              const players = { A: [...f.players.A] as [string, string], B: [...f.players.B] as [string, string] };
              picked.forEach((name, n) => {
                const [team, slot] = empty[n];
                players[team][slot] = name;
              });
              return { ...f, players };
            });
            setChoosing(false);
          }}
          onForget={forgetName}
          onLevel={rateName}
          onClose={() => setChoosing(false)}
        />
      )}
      {page === "friends" && <FriendPicker friends={friends} taken={[]} room={0} manageOnly onAdd={() => {}} onForget={forgetName} onLevel={rateName} onClose={() => setPage(null)} />}
      {page === "history" && <HistoryPage history={history} onForget={onForget} onClose={() => setPage(null)} />}
      {page === "records" && <RecordsPage history={history} nights={nights} onClose={() => setPage(null)} />}
      {page === "backup" && (
        <BackupPage
          records={{ history, friends, nights }}
          onRestore={(next) => {
            const ok = saveFriends(next.friends) && saveNights(next.nights) && onHistory(next.history);
            if (ok) {
              setFriends(next.friends);
              setNights(next.nights);
            }
            return ok;
          }}
          onClose={() => setPage(null)}
        />
      )}
    </div>
  );
}
