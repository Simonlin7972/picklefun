"use client";

import { useState } from "react";
import { ArrowsClockwise, ChevronRight, ClockCounterClockwise, DeviceMobile, DotsThree, FloppyDisk, Question, SpeakerHigh, Trophy, UsersThree } from "@/components/ui/icons";
import { BottomBar, glassIconButton, Menu, MenuItem, MenuSeparator, Switch } from "@/components/ui/primitives";
import { LanguagePicker } from "@/components/ui/LanguagePicker";
import { install, useInstall } from "@/components/usePwa";
import { track } from "@/lib/analytics";
import { loadFriends, remember, saveFriends, type Friend } from "@/lib/friends";
import { FriendPicker } from "./FriendPicker";
import { HistoryPage } from "./HistoryPage";
import { RecordsPage } from "./RecordsPage";
import { BackupPage } from "./BackupPage";
import { loadNights, renamedTo, renameInRecords, saveNights, type Night, type Renames } from "@/lib/records";
import { Segmented } from "@/components/ui/primitives";
import type { Slot, Team } from "@/lib/scoring";
import { cleanName, DEFAULT_PLAYERS, DEFAULT_TEAM_NAMES, rulesLabel, WIN_AT_OPTIONS, type Match, type Setup, type WinAt } from "@/lib/scoreboard";
import { TEAM_COLOR } from "./CourtMini";
import { RosterForm } from "./RotationView";
import type { Level, Mode as RotationMode } from "@/lib/rotation";
import { Brand, FIELD, MENU_ICON, MENU_LABEL, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";
import { teamName, useText } from "./i18n";
import { useLang } from "../useLang";
import { COMMON } from "./copy/common";
import { SETUP } from "./copy/setup";
import { byCount, PAGES } from "./copy/pages";

const TEAMS: Team[] = ["A", "B"];
/** The order picked names fill the empty places in: each team's player on the right first. */
const PLACES: [Team, Slot][] = [
  ["A", 0],
  ["A", 1],
  ["B", 0],
  ["B", 1],
];
/** In singles each team has the one place. */
const SINGLES_PLACES: [Team, Slot][] = [
  ["A", 0],
  ["B", 0],
];

type Form = {
  teamNames: Record<Team, string>;
  players: Record<Team, [string, string]>;
  firstServing: Team;
  right: Record<Team, Slot>;
  winAt: WinAt;
  singles: boolean;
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
    singles: setup?.singles ?? false,
  };
}

function setupFrom(form: Form): Setup {
  const name = (team: Team, slot: Slot) => cleanName(form.players[team][slot], DEFAULT_PLAYERS[team][slot]);
  return {
    teamNames: { A: cleanName(form.teamNames.A, DEFAULT_TEAM_NAMES.A), B: cleanName(form.teamNames.B, DEFAULT_TEAM_NAMES.B) },
    players: { A: [name("A", 0), name("A", 1)], B: [name("B", 0), name("B", 1)] },
    firstServing: form.firstServing,
    // In singles the server stands by their own score, so there is no starting side to keep.
    right: form.singles ? { A: 0, B: 0 } : { ...form.right },
    winAt: form.winAt,
    ...(form.singles ? { singles: true } : {}),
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
  const [mode, setMode] = useState<"single" | "rotation">("rotation");
  const [page, setPage] = useState<"history" | "friends" | "records" | "backup" | null>(null);
  const open = (next: typeof page) => {
    if (next === "records" || next === "backup" || next === "history") setNights(loadNights());
    setPage(next);
  };
  const [nights, setNights] = useState<Night[]>([]);
  const [friends, setFriends] = useState(loadFriends);
  const [choosing, setChoosing] = useState(false);
  /** Saves the regulars; a rename also carries into past matches, nights and the names typed here. */
  const changeFriends = (next: Friend[], renames: Renames = {}) => {
    if (!saveFriends(next)) return;
    setFriends(next);
    if (!Object.keys(renames).length) return;
    const moved = renameInRecords({ history, nights: loadNights() }, renames);
    if (saveNights(moved.nights)) setNights(moved.nights);
    onHistory(moved.history);
    const to = (pair: [string, string]) => pair.map((n) => (n.trim() ? renamedTo(renames, n.trim()) : n)) as [string, string];
    setForm((f) => ({ ...f, players: { A: to(f.players.A), B: to(f.players.B) } }));
  };
  const installable = useInstall((s) => s.prompt !== null);
  const lang = useLang();
  const t = useText();
  const defaultTeam = (team: Team) => teamName(DEFAULT_TEAM_NAMES[team], team, lang);
  // The places in the order they show: right then left, as each team stands at the start.
  const places = form.singles ? SINGLES_PLACES : PLACES.map(([team, i]): [Team, Slot] => [team, (i === 0 ? form.right[team] : 1 - form.right[team]) as Slot]);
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
        <header className="flex items-center gap-2">
          <Brand title={t(COMMON.scoreboard)} />
          <span className="flex-1" />
          <LanguagePicker />
          <Menu
            label={t(COMMON.more)}
            closeLabel={t(COMMON.close)}
            className="relative"
            panelClassName="min-w-64"
            button={(props, open) => (
              <button {...props} aria-label={t(COMMON.more)} className={glassIconButton(open)}>
                <DotsThree className="h-5 w-5" />
              </button>
            )}
          >
            <MenuItem opens="page" onSelect={() => open("records")}>
              <Trophy className={MENU_ICON} />
              <span className={MENU_LABEL}>{t(PAGES.records)}</span>
            </MenuItem>
            <MenuItem opens="page" onSelect={() => open("history")}>
              <ClockCounterClockwise className={MENU_ICON} />
              <span className={MENU_LABEL}>{t(PAGES.history)}</span>
              <span className="text-xs text-ink-caption tabular-nums">{t(byCount(history.length, PAGES.matchesN, PAGES.matchesNOne), { n: history.length })}</span>
            </MenuItem>
            <MenuItem opens="page" onSelect={() => open("friends")}>
              <UsersThree className={MENU_ICON} />
              <span className={MENU_LABEL}>{t(PAGES.regulars)}</span>
              <span className="text-xs text-ink-caption tabular-nums">{t(byCount(friends.length, PAGES.peopleN, PAGES.peopleNOne), { n: friends.length })}</span>
            </MenuItem>
            <MenuItem opens="page" onSelect={() => open("backup")}>
              <FloppyDisk className={MENU_ICON} />
              <span className={MENU_LABEL}>{t(PAGES.backup)}</span>
            </MenuItem>
            <MenuSeparator />
            <MenuItem checked={voice} keepOpen onSelect={() => onVoice(!voice)}>
              <SpeakerHigh className={MENU_ICON} />
              <span className={MENU_LABEL}>{t(SETUP.voice)}</span>
              <Switch on={voice} />
            </MenuItem>
            {installable && (
              <MenuItem onSelect={() => void install()}>
                <DeviceMobile className={MENU_ICON} />
                <span className={MENU_LABEL}>{t(SETUP.install)}</span>
              </MenuItem>
            )}
            <MenuItem href="/?ch=score" onSelect={() => track("open_3d", { from: "score_setup", chapter: "score", demo: "" })}>
              <Question className={MENU_ICON} />
              <span className={MENU_LABEL}>{t(SETUP.lesson)}</span>
            </MenuItem>
          </Menu>
        </header>
        {/* The page's h1 is the one under this form (About.tsx), which the server sends. */}
        <h2 className="mt-5 text-2xl leading-tight font-bold tracking-tight">{t(mode === "single" ? SETUP.titleSingle : SETUP.titleRotation)}</h2>
        <p className="mt-1 text-sm text-ink-caption">{mode === "single" ? t(SETUP.subSingle, { rules: rulesLabel(form.winAt, lang, form.singles) }) : t(SETUP.subRotation)}</p>
        <div className="mt-4">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: "rotation", label: t(SETUP.rotation) },
              { value: "single", label: t(SETUP.single) },
            ]}
          />
        </div>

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
          <div className={`${PANEL} p-3`}>
            <p className="mb-2 text-xs font-medium text-ink-caption">{t(SETUP.formatQ)}</p>
            <Segmented
              value={form.singles ? "singles" : "doubles"}
              onChange={(v) => setForm((f) => ({ ...f, singles: v === "singles" }))}
              options={[
                { value: "doubles", label: t(SETUP.doubles) },
                { value: "singles", label: t(SETUP.singles) },
              ]}
            />
          </div>
          {friends.length > 0 && empty.length > 0 && (
            <button type="button" onClick={() => setChoosing(true)} className={`${SECONDARY} flex h-11 items-center justify-center gap-1 text-sm`}>
              {t(SETUP.pickRegulars, { n: friends.length })}
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
          {TEAMS.map((team) => {
            const rightSlot = form.right[team];
            const leftSlot = (1 - rightSlot) as Slot;
            return (
              <fieldset key={team} className={`${PANEL} flex flex-col gap-2 p-3`}>
                <legend className="sr-only">{defaultTeam(team)}</legend>
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                  <input
                    className={`${field} font-bold`}
                    value={form.teamNames[team]}
                    placeholder={defaultTeam(team)}
                    maxLength={40}
                    aria-label={t(SETUP.teamNameOf, { team: defaultTeam(team) })}
                    onChange={(e) => setForm((f) => ({ ...f, teamNames: { ...f.teamNames, [team]: e.target.value } }))}
                  />
                </div>
                {form.singles ? (
                  <label className="flex items-center gap-2">
                    <span className="w-[4.5rem] shrink-0 text-xs font-medium text-ink-caption">{t(SETUP.player)}</span>
                    <input
                      className={field}
                      value={form.players[team][0]}
                      placeholder={DEFAULT_PLAYERS[team][0]}
                      maxLength={40}
                      aria-label={t(SETUP.playerOf, { team: defaultTeam(team) })}
                      onChange={(e) => setPlayer(team, 0, e.target.value)}
                    />
                  </label>
                ) : (
                  <div className="flex items-stretch gap-2">
                    <div className="flex flex-1 flex-col gap-2">
                      {([rightSlot, leftSlot] as Slot[]).map((slot, i) => (
                        <label key={slot} className="flex items-center gap-2">
                          <span className="w-[4.5rem] shrink-0 text-xs font-medium text-ink-caption">{t(i === 0 ? SETUP.startsRight : SETUP.left)}</span>
                          <input
                            className={field}
                            value={form.players[team][slot]}
                            placeholder={DEFAULT_PLAYERS[team][slot]}
                            maxLength={40}
                            aria-label={t(i === 0 ? SETUP.playerRight : SETUP.playerLeft, { team: defaultTeam(team) })}
                            onChange={(e) => setPlayer(team, slot, e.target.value)}
                          />
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`${SECONDARY} flex w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl text-xs`}
                      aria-label={t(SETUP.swapOf, { team: defaultTeam(team) })}
                      onClick={() => setForm((f) => ({ ...f, right: { ...f.right, [team]: (1 - f.right[team]) as Slot } }))}
                    >
                      <ArrowsClockwise className="h-5 w-5" />
                      {t(SETUP.swap)}
                    </button>
                  </div>
                )}
              </fieldset>
            );
          })}

          <div className={`${PANEL} p-3`}>
            <p className="mb-2 text-xs font-medium text-ink-caption">{t(SETUP.winAtQ)}</p>
            <Segmented
              value={form.winAt}
              onChange={(winAt) => setForm((f) => ({ ...f, winAt }))}
              options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: t(COMMON.points, { n }) }))}
            />
            <p className="mt-2 text-xs leading-relaxed text-ink-caption">{t(SETUP.winAtNote)}</p>
          </div>

          <div className={`${PANEL} p-3`}>
            <p className="mb-2 text-xs font-medium text-ink-caption">{t(SETUP.firstServeQ)}</p>
            <Segmented
              value={form.firstServing}
              onChange={(firstServing) => setForm((f) => ({ ...f, firstServing }))}
              options={TEAMS.map((team) => ({
                value: team,
                label: (
                  <span className="inline-flex max-w-full items-center gap-1.5">
                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                    <span className="truncate">{teamName(cleanName(form.teamNames[team], DEFAULT_TEAM_NAMES[team]), team, lang)}</span>
                  </span>
                ),
              }))}
            />
            <p className="mt-2 text-xs leading-relaxed text-ink-caption">{t(form.singles ? SETUP.firstServeNoteSingles : SETUP.firstServeNote)}</p>
          </div>

          {error && <p className="rounded-xl bg-fault/15 px-3 py-2 text-sm text-fault-soft ring-1 ring-fault/40">{error}</p>}

          <BottomBar>
            <button type="submit" className={`${PRIMARY} h-14 text-lg`}>
              {t(SETUP.start)}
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
          hint={t(form.singles ? SETUP.pickHintSingles : SETUP.pickHint)}
          fullHint={t(SETUP.pickFull)}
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
          onSave={changeFriends}
          onClose={() => setChoosing(false)}
        />
      )}
      {page === "friends" && <FriendPicker friends={friends} taken={[]} room={0} manageOnly onAdd={() => {}} onSave={changeFriends} onClose={() => setPage(null)} />}
      {page === "history" && <HistoryPage history={history} nights={nights} onForget={onForget} onClose={() => setPage(null)} />}
      {page === "records" && <RecordsPage history={history} nights={nights} regulars={friends} onClose={() => setPage(null)} />}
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
