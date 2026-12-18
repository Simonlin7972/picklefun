"use client";

import { useId, useRef, useState } from "react";
import { ArrowsClockwise, ChevronRight, Export, X } from "@/components/ui/icons";
import { track } from "@/lib/analytics";
import { sharePicture, tablePicture } from "@/lib/shareImage";
import { loadNights, renamedTo, type Renames } from "@/lib/records";
import { loadFriends, remember, saveFriends, setFriendLevel, type Friend } from "@/lib/friends";
import { BottomBar, DialogHeader, Modal, OUTLINE_PICKED, ReorderGrip, Segmented, useReorder } from "@/components/ui/primitives";
import {
  addPlayer,
  begin,
  freeCourt,
  lineup,
  MAX_COURTS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  parseNames,
  removePlayer,
  setLevel,
  startSession,
  stats,
  swap,
  toggleRest,
  upcoming,
  type CourtGame,
  type Level,
  type Lineup,
  type Mode,
  type Pair,
  type Session,
} from "@/lib/rotation";
import type { Slot, Team } from "@/lib/scoring";
import { cleanName, DEFAULT_TEAM_NAMES, WIN_AT_OPTIONS, type WinAt } from "@/lib/scoreboard";
import type { Lang, Text } from "@/lib/i18n";
import { useLang } from "../useLang";
import { TEAM_COLOR } from "./CourtMini";
import { FriendPicker } from "./FriendPicker";
import { teamName, textIn, useText, type T } from "./i18n";
import { COMMON } from "./copy/common";
import { MODE_HINT, MODE_LABEL, ROTATION as R } from "./copy/rotation";
import { Brand, Confirm, FIELD, LevelChip, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];
const clean = (n: string) => (n.trim() ? cleanName(n, "") : "");

/** A count, with the text for one where a language says it differently. */
const count = (t: T, one: Text, many: Text, n: number) => t(n === 1 ? one : many, { n });
/** The choices of how many courts, for a segmented control. */
const courtOptions = (t: T) => Array.from({ length: MAX_COURTS }, (_, i) => ({ value: i + 1, label: count(t, R.courtsOne, R.courts, i + 1) }));
/** Until someone picks: a group small enough to partner everyone in an evening mixes; a bigger one plays winner stays. */
const suggestedMode = (count: number): Mode => (count <= 9 ? "mixer" : "winnerStays");

/** The list of tonight's players, typed in one go on the setup page. */
export function RosterForm({
  friends,
  onFriends,
  winAt,
  onWinAt,
  onStart,
}: {
  /** People this phone has played with, kept by the setup page so its ⋯ menu sees the same list. */
  friends: Friend[];
  /** The regulars as saved, and who was renamed (old name to new). */
  onFriends: (next: Friend[], renames: Renames) => void;
  winAt: WinAt;
  onWinAt: (w: WinAt) => void;
  onStart: (names: string[], how: { mode: Mode; courts: number; levels: Record<string, Level> }) => void;
}) {
  const t = useText();
  const [typed, setTyped] = useState<string[]>([]);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<Mode | null>(null);
  // As many courts as last night, if there was one.
  const [courtsWanted, setCourts] = useState(() => loadNights()[0]?.courts ?? 1);
  /** Levels set on this form; anyone not set here has the level remembered for them, if any. */
  const [rated, setRated] = useState<Record<string, Level>>({});
  const levelOf = (name: string): Level | undefined => rated[name.trim()] ?? friends.find((f) => f.name === name.trim())?.level;
  const names = parseNames(typed.join("\n"), clean);
  const levels = Object.fromEntries(names.flatMap((n) => (levelOf(n) ? [[n, levelOf(n)!]] : [])));
  const ok = names.length >= MIN_PLAYERS && names.length <= MAX_PLAYERS;
  const mode = picked ?? suggestedMode(names.length);
  const courts = mode === "mixer" ? courtsWanted : 1;
  // The first games, worked out the same way the night will be.
  const first: Lineup[] = [];
  const preview = names.length >= 4 ? startSession(names, winAt, "preview", "", { mode, courts, levels }) : null;
  if (preview) {
    let s = preview;
    for (let c = 1; c <= courts; c++) {
      const l = lineup(s);
      if (!l) break;
      first.push(l);
      s = begin(s, `preview-${c}`, l, { court: c });
    }
  }
  return (
    <form
      className="mt-4 flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onStart(names, { mode, courts, levels });
      }}
    >
      <fieldset className={`${PANEL} flex flex-col gap-2 p-3`}>
        <legend className="sr-only">{t(R.todaysPlayers)}</legend>
        <span className="flex items-start justify-between gap-3 text-xs font-medium text-ink-caption">
          {t(R.inOrder)}
          <span className={`shrink-0 tabular-nums ${ok ? "text-accent" : ""}`}>{count(t, R.playerCountOne, R.playerCount, names.length)}</span>
        </span>
        {friends.length > 0 && (
          <button type="button" onClick={() => setChoosing(true)} className={`${SECONDARY} flex h-11 items-center justify-center gap-1 text-sm`}>
            {t(R.fromRegulars, { n: friends.length })}
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
        <NameList names={typed} onChange={setTyped} max={MAX_PLAYERS} levelOf={levelOf} onLevel={(name, level) => setRated((r) => ({ ...r, [name.trim()]: level }))} />
        {first.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-xl bg-fill px-3 py-2 text-sm" aria-label={t(R.firstGame)}>
            {first.map((l, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <span className="text-xs text-ink-caption">{first.length > 1 ? t(R.courtN, { n: i + 1 }) : t(R.firstGame)}</span>
                {TEAMS.map((team) => (
                  <span key={team} className="flex items-center gap-2 font-semibold">
                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                    {l[team].map((id) => preview?.players.find((p) => p.id === id)?.name).join("・")}
                  </span>
                ))}
              </div>
            ))}
          </div>
        )}
        <span className="text-xs leading-relaxed text-ink-caption">
          {t(R.rosterHint, { min: MIN_PLAYERS, max: MAX_PLAYERS, order: t(courts > 1 ? R.orderCourts : R.orderOne) })}
        </span>
      </fieldset>

      <div className={`${PANEL} flex flex-col gap-2 p-3`}>
        <p className="text-xs font-medium text-ink-caption">{t(R.howRotate)}</p>
        <Segmented value={mode} onChange={setPicked} options={(["mixer", "winnerStays"] as const).map((m) => ({ value: m, label: t(MODE_LABEL[m]) }))} />
        <p className="text-xs leading-relaxed text-ink-caption">{t(MODE_HINT[mode])}</p>
        {mode === "mixer" && (
          <>
            <p className="mt-1 text-xs font-medium text-ink-caption">{t(R.howManyCourts)}</p>
            <Segmented value={courts} onChange={setCourts} options={courtOptions(t)} />
          </>
        )}
      </div>

      <div className={`${PANEL} p-3`}>
        <p className="mb-2 text-xs font-medium text-ink-caption">{t(R.playTo)}</p>
        <Segmented value={winAt} onChange={onWinAt} options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: t(COMMON.points, { n }) }))} />
      </div>

      <BottomBar>
        <button type="submit" disabled={!ok} className={`${PRIMARY} h-14 text-lg`}>
          {t(R.startRotation)}
        </button>
      </BottomBar>

      {choosing && (
        <FriendPicker
          friends={friends}
          taken={names}
          room={MAX_PLAYERS - names.length}
          onAdd={(picked) => {
            setTyped((t) => [...t.filter((n) => n.trim()), ...picked]);
            setChoosing(false);
          }}
          onSave={(next, renames) => {
            onFriends(next, renames);
            // Tonight's fields follow a rename; a level set on the list wins over one tapped on tonight's field.
            const to = (name: string) => (name.trim() ? renamedTo(renames, name.trim()) : name);
            const level = (list: Friend[], name: string) => list.find((f) => f.name === name)?.level;
            setTyped((list) => list.map(to));
            setRated((r) => Object.fromEntries(Object.entries(r).filter(([n]) => level(next, to(n)) === level(friends, n)).map(([n, l]) => [to(n), l])));
          }}
          onClose={() => setChoosing(false)}
        />
      )}
    </form>
  );
}

/**
 * One field per person, with an empty one always waiting at the end. Enter moves on; Backspace in
 * an empty field removes it; a list pasted in (from a group chat, say) becomes one field per name.
 */
function NameList({
  names,
  onChange,
  max,
  levelOf,
  onLevel,
}: {
  names: string[];
  onChange: (names: string[]) => void;
  max: number;
  levelOf: (name: string) => Level | undefined;
  onLevel: (name: string, level: Level) => void;
}) {
  const t = useText();
  // Example names for the first fields, in the language on screen.
  const examples = t(R.examples).split(",");
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => requestAnimationFrame(() => fields.current[i]?.focus());
  // Never fewer than four fields, and one empty field after the last name while there is room.
  const shown = [...names];
  while (shown.length < MIN_PLAYERS) shown.push("");
  if (shown.at(-1)?.trim() && shown.length < max) shown.push("");
  const put = (next: string[]) => {
    while (next.length && !next.at(-1)?.trim()) next.pop();
    onChange(next.slice(0, max));
  };
  // Only the people typed in so far move; the empty field waiting at the end stays last.
  const order = useReorder(names.length, (from, to) => {
    const next = [...names];
    next.splice(to, 0, ...next.splice(from, 1));
    put(next);
  });
  return (
    <ol className="flex flex-col gap-1.5">
      {shown.map((name, i) => (
        <li key={i} ref={order.row(i)} style={order.style(i)} className={`flex items-center gap-1.5 rounded-xl ${order.dragging === i ? "bg-page shadow-lg shadow-black/40" : ""}`}>
          <span className="w-5 shrink-0 text-right text-xs text-ink-hint tabular-nums">{i + 1}</span>
          <input
            ref={(el) => {
              fields.current[i] = el;
            }}
            className={`${FIELD} h-11`}
            value={name}
            maxLength={40}
            autoComplete="off"
            enterKeyHint="next"
            aria-label={t(R.playerN, { n: i + 1 })}
            placeholder={examples[i] ?? t(R.addOne)}
            onChange={(e) => put(shown.map((n, j) => (j === i ? e.target.value : n)))}
            onPaste={(e) => {
              const parts = e.clipboardData.getData("text").split(/[\n,，、]+/).map((n) => n.trim()).filter(Boolean);
              if (parts.length < 2) return;
              e.preventDefault();
              const next = [...shown.slice(0, i), ...(name.trim() ? [name] : []), ...parts, ...shown.slice(i + 1)];
              put(next);
              focus(Math.min(next.length, max - 1));
            }}
            onKeyDown={(e) => {
              // Enter while picking characters in a Chinese input method only confirms them.
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                e.preventDefault();
                if (name.trim()) focus(i + 1);
              } else if (e.key === "Backspace" && !name && i > 0 && shown.length > MIN_PLAYERS) {
                e.preventDefault();
                put(shown.filter((_, j) => j !== i));
                focus(i - 1);
              }
            }}
          />
          {/* An empty field gets the whole width; the controls come once there is a name. */}
          {name.trim() && (
            <>
              <LevelChip name={name.trim()} level={levelOf(name)} onChange={(l) => onLevel(name, l)} />
              <button
                type="button"
                aria-label={t(R.remove, { name })}
                onClick={() => put(shown.filter((_, j) => j !== i))}
                className="flex h-11 w-8 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
              >
                <X className="h-4 w-4" />
              </button>
              {i < names.length && <ReorderGrip label={t(R.drag, { name: name.trim() })} {...order.grip(i)} />}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}

type Props = {
  session: Session;
  error: string | null;
  /** The rotation game being scored on this phone now, if any. */
  scoringId: string | null;
  onChange: (s: Session) => void;
  onPlay: (l: Lineup, right: Record<Team, Slot>, winAt: WinAt, score: boolean) => void;
  onScore: (g: CourtGame) => void;
  onFinish: (matchId: string, winner: Team | null) => void;
  onResume: () => void;
  onEnd: () => void;
};

/** Tonight: the games going on, who plays next, who waits, and how everyone has done. */
export function RotationView({ session, error, scoringId, onChange, onPlay, onScore, onFinish, onResume, onEnd }: Props) {
  const t = useText();
  const lang = useLang();
  const mixer = session.mode === "mixer";
  const next = lineup(session);
  const court = freeCourt(session);
  const later = mixer ? upcoming(session, 3) : [];
  const [rightBy, setRightBy] = useState<{ key: string; right: Record<Team, Slot> }>({ key: "", right: { A: 0, B: 0 } });
  const key = next ? [...next.A, ...next.B].join() : "";
  // Who starts on the right resets whenever the lineup changes.
  const right = rightBy.key === key ? rightBy.right : { A: 0 as Slot, B: 0 as Slot };
  const [newName, setNewName] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const [finishing, setFinishing] = useState<CourtGame | null>(null);
  /** The first of two people tapped to trade places. */
  const [picked, setPicked] = useState<string | null>(null);

  const nameOf = (id: string) => session.players.find((p) => p.id === id)?.name ?? "";
  const pairNames = (pair: Pair) => pair.map(nameOf).join("・");
  const here = session.players.filter((p) => !p.left).length;
  const nextIds = next ? [...next.A, ...next.B] : [];
  const holders = session.holder?.pair ?? [];
  const playing = new Set(session.onCourt.flatMap((g) => [...g.A, ...g.B]));
  const played = new Map(stats(session).map((p) => [p.id, p.played]));
  const canPick = (id: string) => session.waiting.includes(id) && !session.resting.includes(id) && !playing.has(id);
  const pick = (id: string) => {
    if (!canPick(id)) return;
    if (!picked || !canPick(picked)) return setPicked(id);
    if (picked !== id) onChange(swap(session, picked, id));
    setPicked(null);
  };
  const change = (s: Session) => {
    setPicked(null);
    onChange(s);
  };
  const levelOf = (id: string) => session.players.find((p) => p.id === id)?.level;
  const rate = (id: string, level: Level) => {
    change(setLevel(session, id, level));
    saveFriends(setFriendLevel(loadFriends(), nameOf(id), level));
  };

  const add = () => {
    const name = clean(newName);
    if (!name) return;
    const taken = new Set(session.players.map((p) => p.name));
    let unique = name;
    for (let i = 2; taken.has(unique); i++) unique = `${name} ${i}`;
    const known = loadFriends();
    change(addPlayer(session, unique, known.find((f) => f.name === unique)?.level));
    saveFriends(remember(known, [unique], new Date().toISOString()));
    setNewName("");
  };

  const multi = session.courts > 1;
  const busyNote = !court ? t(multi ? R.allBusy : R.busy) : null;
  const facts = [
    count(t, R.playerCountOne, R.playerCount, here),
    ...(mixer ? [count(t, R.courtCountOne, R.courtCount, session.courts)] : []),
    count(t, R.gamesPlayedOne, R.gamesPlayed, session.games.length),
    t(mixer ? R.mixerRule : R.winnerStaysRule),
  ];

  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex w-full max-w-lg flex-col px-edge pt-edge pb-edge">
        <header className="flex items-center justify-between gap-2">
          <Brand title={t(COMMON.scoreboard)} />
        </header>
        <h1 className="mt-5 text-2xl leading-tight font-bold tracking-tight">{t(R.tonight)}</h1>
        <p className="mt-1 text-sm text-ink-caption">{facts.join(t(R.sep))}</p>
        {mixer && (
          <div className="mt-3 flex items-center gap-3">
            <span className="shrink-0 text-xs font-medium text-ink-caption">{t(R.courtsLabel)}</span>
            <div className="flex-1">
              <Segmented value={session.courts} onChange={(courts) => change({ ...session, courts })} options={courtOptions(t)} />
            </div>
          </div>
        )}

        {session.onCourt.length > 0 && (
          <section className="mt-4 flex flex-col gap-2" aria-label={t(R.onCourt)}>
            {[...session.onCourt]
              .sort((a, b) => a.court - b.court)
              .map((g) => {
                const mine = g.scored && g.matchId === scoringId;
                return (
                  <div key={g.matchId} className={`${PANEL} flex flex-col gap-2 p-3`}>
                    <p className="flex items-center gap-2 text-xs font-medium text-ink-caption">
                      {multi ? t(R.courtN, { n: g.court }) : t(R.onCourt)}
                      {mine && <span className="rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">{t(R.scoringHere)}</span>}
                    </p>
                    {TEAMS.map((team) => (
                      <p key={team} className="flex items-center gap-2 text-base font-bold">
                        <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                        <span className="truncate">{pairNames(g[team])}</span>
                      </p>
                    ))}
                    {mine ? (
                      <button type="button" onClick={onResume} className={`${PRIMARY} h-11 text-sm`}>
                        {t(R.backToScoring)}
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button type="button" disabled={!!scoringId} onClick={() => onScore(g)} className={`${SECONDARY} h-11 flex-1 text-sm disabled:opacity-40`}>
                          {t(R.keepScore)}
                        </button>
                        <button type="button" onClick={() => setFinishing(g)} className={`${SECONDARY} h-11 flex-1 text-sm`}>
                          {t(R.gameOver)}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
          </section>
        )}

        <section className={`${PANEL} mt-4 flex flex-col gap-3 p-3`} aria-label={t(R.nextGame)}>
          <p className="flex items-center justify-between gap-2 text-xs font-medium text-ink-caption">
            {multi && court ? t(R.nextOnCourt, { n: court }) : t(R.nextGame)}
            {next && <span className={picked ? "text-accent" : undefined}>{picked ? t(R.swapWith, { name: nameOf(picked) }) : t(R.tapTwo)}</span>}
          </p>
          {next ? (
            TEAMS.map((team) => {
              const pair = next[team];
              const r = right[team];
              const badge = mixer ? null : team === "A" && next.streak > 0 ? t(R.staying, { n: next.streak }) : t(R.comingOn);
              const teamLabel = teamName(DEFAULT_TEAM_NAMES[team], team, lang);
              return (
                <div key={team} className="flex items-center gap-2">
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-caption">
                      <span className="font-semibold text-ink-body">{teamLabel}</span>
                      {badge && <span>{badge}</span>}
                      {next.firstServing === team && <span className="rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">{t(R.servesFirst)}</span>}
                    </div>
                    <p className="mt-1 flex min-w-0 items-center gap-1.5">
                      {[pair[r], pair[1 - r]].map((id, i) => (
                        <span key={id} className="flex min-w-0 items-center gap-1">
                          <span className="text-xs font-medium text-ink-caption">{t(i === 0 ? R.right : R.left)}</span>
                          <NameChip name={nameOf(id)} picked={picked === id} onPick={canPick(id) ? () => pick(id) : undefined} />
                        </span>
                      ))}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t(R.swapSides, { team: teamLabel })}
                    onClick={() => setRightBy({ key, right: { ...right, [team]: (1 - r) as Slot } })}
                    className={`${SECONDARY} flex h-11 w-11 shrink-0 items-center justify-center`}
                  >
                    <ArrowsClockwise className="h-5 w-5" />
                  </button>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-warning">
              {t(mixer && session.onCourt.length ? R.fewFree : R.fewReady)}
            </p>
          )}
          {next && !!next.repeats && session.onCourt.length > 0 && (
            <p className="rounded-xl bg-warning/10 px-3 py-2 text-xs leading-relaxed text-warning">
              {t(R.repeats)}
            </p>
          )}
          <Segmented value={session.winAt} onChange={(winAt) => change({ ...session, winAt })} options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: t(COMMON.points, { n }) }))} />
          {error && <p className="rounded-xl bg-fault/15 px-3 py-2 text-sm text-fault-soft ring-1 ring-fault/40">{error}</p>}
          {busyNote && next && <p className="text-xs text-ink-caption">{busyNote}</p>}
          {multi ? (
            <>
              <button type="button" disabled={!next || !court} onClick={() => next && onPlay(next, right, session.winAt, false)} className={`${PRIMARY} h-14 text-lg disabled:opacity-40`}>
                {court ? t(R.goOnCourt, { n: court }) : t(R.waitCourt)}
              </button>
              <button
                type="button"
                disabled={!next || !court || !!scoringId}
                onClick={() => next && onPlay(next, right, session.winAt, true)}
                className={`${SECONDARY} h-11 text-sm disabled:opacity-40`}
              >
                {t(R.goAndScore)}
              </button>
            </>
          ) : (
            <button type="button" disabled={!next || !court} onClick={() => next && onPlay(next, right, session.winAt, true)} className={`${PRIMARY} h-14 text-lg disabled:opacity-40`}>
              {t(R.startGame)}
            </button>
          )}
          {later.length > 0 && (
            <div className="border-t border-hairline pt-2" aria-label={t(R.after)}>
              <p className="text-xs text-ink-caption">{t(R.afterNote)}</p>
              <ol className="mt-1 flex flex-col gap-0.5 text-sm">
                {later.map((l, i) => (
                  <li key={i} className="flex min-w-0 items-center gap-1.5">
                    <span className="w-4 shrink-0 text-xs text-ink-hint tabular-nums">{i + 2}</span>
                    <span className="truncate">
                      {pairNames(l.A)} <span className="text-ink-hint">vs</span> {pairNames(l.B)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>

        <section className="mt-6" aria-label={t(mixer ? R.roster : R.queue)}>
          <h2 className="mb-2 text-xs font-medium text-ink-caption">{t(mixer ? R.rosterHead : R.queueHead)}</h2>
          <ol className="flex flex-col gap-1.5">
            {holders.map((id) => (
              <QueueRow key={id} name={nameOf(id)} tag={t(R.holding)} tone="on" level={levelOf(id)} onLevel={(l) => rate(id, l)} onRemove={() => setRemoving(id)} />
            ))}
            {session.waiting.map((id, i) => {
              const resting = session.resting.includes(id);
              const on = playing.has(id);
              return (
                <QueueRow
                  key={id}
                  index={mixer ? undefined : i + 1}
                  name={nameOf(id)}
                  note={mixer ? count(t, R.gamesOne, R.games, played.get(id) ?? 0) : undefined}
                  tag={on ? t(R.onCourt) : resting ? t(R.resting) : nextIds.includes(id) ? t(R.upNext) : null}
                  tone={on ? "on" : resting ? "rest" : "next"}
                  restLabel={t(resting ? R.backIn : R.rest)}
                  picked={picked === id}
                  onPick={canPick(id) ? () => pick(id) : undefined}
                  onRest={on ? undefined : () => change(toggleRest(session, id))}
                  level={levelOf(id)}
                  onLevel={(l) => rate(id, l)}
                  onRemove={() => setRemoving(id)}
                />
              );
            })}
          </ol>
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input className={FIELD} value={newName} maxLength={40} placeholder={t(R.latecomer)} aria-label={t(R.joiner)} onChange={(e) => setNewName(e.target.value)} />
            <button type="submit" disabled={!clean(newName) || here >= MAX_PLAYERS} className={`${SECONDARY} h-11 shrink-0 px-5 text-sm`}>
              {t(R.join)}
            </button>
          </form>
        </section>

        {session.games.length > 0 && <Results session={session} lang={lang} />}

        <button type="button" onClick={() => setEnding(true)} className={`${SECONDARY} mt-8 h-11 text-sm`}>
          {t(R.endNight)}
        </button>
      </div>

      <FinishDialog
        game={finishing}
        names={pairNames}
        onFinish={(winner) => finishing && onFinish(finishing.matchId, winner)}
        onClose={() => setFinishing(null)}
      />
      <Confirm
        open={removing !== null}
        title={t(R.leaveTitle, { name: removing ? nameOf(removing) : "" })}
        confirmLabel={t(R.leave)}
        onConfirm={() => removing && change(removePlayer(session, removing))}
        onClose={() => setRemoving(null)}
      >
        {t(removing && playing.has(removing) ? R.leaveOnCourt : R.leaveOff)}
      </Confirm>
      <Confirm open={ending} title={t(R.endTitle)} confirmLabel={t(R.end)} onConfirm={onEnd} onClose={() => setEnding(false)}>
        {t(R.endBody, { records: t(R.menuRecords), recent: t(R.menuRecent) })}
      </Confirm>
    </div>
  );
}

/** A game this phone did not score is over: who won, if anyone remembers. */
function FinishDialog({ game, names, onFinish, onClose }: { game: CourtGame | null; names: (p: Pair) => string; onFinish: (winner: Team | null) => void; onClose: () => void }) {
  const t = useText();
  const titleId = useId();
  const done = (winner: Team | null) => {
    onFinish(winner);
    onClose();
  };
  return (
    <Modal open={game !== null} onClose={onClose} labelledBy={titleId} size="md">
      {game && (
        <div className="flex flex-col gap-2 p-5">
          <div className="mb-1">
            <DialogHeader id={titleId} title={t(R.whoWon, { n: game.court })} sub={t(R.whoWonSub)} />
          </div>
          {TEAMS.map((team) => (
            <button key={team} type="button" onClick={() => done(team)} className={`${SECONDARY} flex h-12 items-center gap-2 px-4 text-left text-base font-semibold`}>
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
              <span className="truncate">{t(R.won, { names: names(game[team]) })}</span>
            </button>
          ))}
          <button type="button" onClick={() => done(null)} className={`${SECONDARY} h-12 text-base`}>
            {t(R.noWinner)}
          </button>
          <button type="button" onClick={onClose} className="mt-1 h-10 text-sm text-ink-caption">
            {t(R.notDone)}
          </button>
        </div>
      )}
    </Modal>
  );
}

function QueueRow({
  index,
  name,
  note,
  tag,
  tone,
  restLabel,
  picked,
  onPick,
  onRest,
  level,
  onLevel,
  onRemove,
}: {
  index?: number;
  name: string;
  note?: string;
  tag: string | null;
  tone: "on" | "next" | "rest";
  restLabel?: string;
  picked?: boolean;
  onPick?: () => void;
  onRest?: () => void;
  level?: Level;
  onLevel: (level: Level) => void;
  onRemove: () => void;
}) {
  const t = useText();
  // The name keeps the room; games played and where they are sit on a small line under it.
  const sub = [note, tag].filter(Boolean);
  const label = (
    <>
      <span className="block truncate font-semibold">{name}</span>
      {sub.length > 0 && (
        <span className="block truncate text-2xs leading-tight text-ink-caption">
          {note}
          {note && tag && t(R.sep)}
          {tag && <span className={tone === "rest" ? undefined : "font-bold text-accent"}>{tag}</span>}
        </span>
      )}
    </>
  );
  return (
    <li className={`flex items-center gap-2 rounded-xl py-1 pr-1 pl-3 text-sm transition ${picked ? `bg-accent/15 ${OUTLINE_PICKED}` : "bg-fill"} ${tone === "rest" ? "opacity-60" : ""}`}>
      {index !== undefined && <span className="w-5 shrink-0 text-xs text-ink-hint tabular-nums">{index}</span>}
      {onPick ? (
        <button type="button" onClick={onPick} aria-pressed={picked} className="-my-1 min-h-11 min-w-0 flex-1 text-left">
          {label}
        </button>
      ) : (
        <span className="min-w-0 flex-1">{label}</span>
      )}
      <LevelChip name={name} level={level} onChange={onLevel} />
      {onRest && (
        <button type="button" onClick={onRest} className={`${SECONDARY} h-9 shrink-0 px-3 text-xs`}>
          {restLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={t(R.leaving, { name })}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
      >
        <X className="h-4 w-4" />
      </button>
    </li>
  );
}

/** A name in the next game: tap it, then someone else, to trade their places. */
function NameChip({ name, picked, onPick }: { name: string; picked: boolean; onPick?: () => void }) {
  if (!onPick) return <span className="truncate text-base font-bold">{name}</span>;
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={picked}
      className={`min-h-9 min-w-0 truncate rounded-lg px-2 text-base font-bold transition ${picked ? "bg-accent text-on-accent" : "bg-fill-strong hover:bg-white/15"}`}
    >
      {name}
    </button>
  );
}

function Results({ session, lang }: { session: Session; lang: Lang }) {
  const t = useText();
  const rows = stats(session);
  const mixer = session.mode === "mixer";
  return (
    <details className="mt-6">
      <summary className="cursor-pointer py-2 text-sm font-semibold">{t(R.results)}</summary>
      <table className="mt-1 w-full text-sm">
        <thead>
          <tr className="text-xs text-ink-caption">
            <th className="py-1 text-left font-medium">{t(R.name)}</th>
            <th className="py-1 text-right font-medium">{t(R.played)}</th>
            <th className="py-1 text-right font-medium">{t(R.wins)}</th>
            {mixer && <th className="py-1 text-right font-medium">{t(R.partners)}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className={`border-t border-hairline ${p.left ? "text-ink-hint" : ""}`}>
              <td className="py-1.5">
                {p.name}
                {p.left && <span className="ml-1 text-xs">{t(R.wentHome)}</span>}
              </td>
              <td className="py-1.5 text-right tabular-nums">{p.played}</td>
              <td className="py-1.5 text-right tabular-nums">{p.won}</td>
              {mixer && <td className="py-1.5 text-right tabular-nums">{p.partners}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={() => void shareNight(session, lang)} className={`${SECONDARY} mt-3 flex h-10 w-full items-center justify-center gap-2 text-sm`}>
        <Export className="h-4 w-4" />
        {t(R.share)}
      </button>
    </details>
  );
}

/** Tonight's table as a picture: most wins first, then the better rate. */
async function shareNight(session: Session, lang: Lang) {
  const t = textIn(lang);
  const rows = stats(session)
    .filter((p) => p.played > 0)
    .sort((a, b) => b.won - a.won || b.won / b.played - a.won / a.played || a.name.localeCompare(b.name));
  const locale = lang === "zh" ? "zh-TW" : lang === "zh-Hans" ? "zh-CN" : lang;
  const date = new Date(session.startedAt).toLocaleDateString(locale, { month: "numeric", day: "numeric", weekday: "short" });
  const subtitle = [date, count(t, R.gamesOne, R.games, session.games.length), t(MODE_LABEL[session.mode])].join(t(R.sep));
  const picture = await tablePicture(t(R.results), subtitle, rows, lang);
  const outcome = await sharePicture(picture, t(R.fileName), t(R.results));
  track("score_share", { what: "night", outcome });
}

