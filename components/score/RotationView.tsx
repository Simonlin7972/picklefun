"use client";

import { useId, useRef, useState } from "react";
import { ArrowsClockwise, ChevronRight, Export, X } from "@/components/ui/icons";
import { track } from "@/lib/analytics";
import { sharePicture, tablePicture } from "@/lib/shareImage";
import { loadNights } from "@/lib/records";
import { forgetFriend, loadFriends, remember, saveFriends, setFriendLevel, type Friend } from "@/lib/friends";
import { BottomBar, DialogHeader, Modal, Segmented } from "@/components/ui/primitives";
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
import { TEAM_COLOR } from "./CourtMini";
import { FriendPicker } from "./FriendPicker";
import { Brand, Confirm, FIELD, LevelChip, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];
const clean = (n: string) => (n.trim() ? cleanName(n, "") : "");

const MODE_LABEL: Record<Mode, string> = { mixer: "交流", winnerStays: "贏的留下" };
const MODE_HINT: Record<Mode, string> = {
  mixer: "每場換人搭檔，讓每個人都跟每個人搭過。打最少場的先上。互相不認識、想多認識人的時候用。",
  winnerStays: "贏的留在場上，連贏 2 場兩隊都下。只能一面場，想比輸贏的時候用。",
};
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
  onFriends: (next: Friend[]) => void;
  winAt: WinAt;
  onWinAt: (w: WinAt) => void;
  onStart: (names: string[], how: { mode: Mode; courts: number; levels: Record<string, Level> }) => void;
}) {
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
        <legend className="sr-only">今天的人</legend>
        <span className="flex items-center justify-between text-xs font-medium text-ink-caption">
          今天的人，照到場順序
          <span className={ok ? "text-accent" : undefined}>{names.length} 人</span>
        </span>
        {friends.length > 0 && (
          <button type="button" onClick={() => setChoosing(true)} className={`${SECONDARY} flex h-11 items-center justify-center gap-1 text-sm`}>
            從常打的球友選（{friends.length} 位）
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
        <NameList names={typed} onChange={setTyped} max={MAX_PLAYERS} levelOf={levelOf} onLevel={(name, level) => setRated((r) => ({ ...r, [name.trim()]: level }))} />
        {first.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-xl bg-fill px-3 py-2 text-sm" aria-label="第一場">
            {first.map((l, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <span className="text-xs text-ink-caption">{first.length > 1 ? `第 ${i + 1} 面場` : "第一場"}</span>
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
          {MIN_PLAYERS}–{MAX_PLAYERS} 人。第 1、2 位一隊，第 3、4 位一隊，打第一場{courts > 1 ? "，第 5–8 位上第 2 面場，依此類推" : ""}。可以整串名單貼進來，開始後也能點兩個人互換。「程度」可以不填；填了會盡量讓程度接近的人同場、兩隊實力平均（第一場也會照程度調整），下次會記得。
        </span>
      </fieldset>

      <div className={`${PANEL} flex flex-col gap-2 p-3`}>
        <p className="text-xs font-medium text-ink-caption">怎麼換人？</p>
        <Segmented value={mode} onChange={setPicked} options={(["mixer", "winnerStays"] as const).map((m) => ({ value: m, label: MODE_LABEL[m] }))} />
        <p className="text-xs leading-relaxed text-ink-caption">{MODE_HINT[mode]}</p>
        {mode === "mixer" && (
          <>
            <p className="mt-1 text-xs font-medium text-ink-caption">幾面場？</p>
            <Segmented value={courts} onChange={setCourts} options={COURT_OPTIONS} />
          </>
        )}
      </div>

      <div className={`${PANEL} p-3`}>
        <p className="mb-2 text-xs font-medium text-ink-caption">打到幾分？</p>
        <Segmented value={winAt} onChange={onWinAt} options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: `${n} 分` }))} />
      </div>

      <BottomBar>
        <button type="submit" disabled={!ok} className={`${PRIMARY} h-14 text-lg`}>
          開始輪流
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
          onForget={(name) => onFriends(forgetFriend(friends, name))}
          onLevel={(name, level) => {
            onFriends(setFriendLevel(friends, name, level));
            setRated((r) => Object.fromEntries(Object.entries(r).filter(([n]) => n !== name)));
          }}
          onClose={() => setChoosing(false)}
        />
      )}
    </form>
  );
}

const PLACEHOLDERS = ["小明", "阿華", "Simon", "Kevin"];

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
  return (
    <ol className="flex flex-col gap-1.5">
      {shown.map((name, i) => (
        <li key={i} className="flex items-center gap-2">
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
            aria-label={`第 ${i + 1} 位`}
            placeholder={PLACEHOLDERS[i] ?? "再加一位"}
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
          {name.trim() ? <LevelChip name={name.trim()} level={levelOf(name)} onChange={(l) => onLevel(name, l)} /> : <span aria-hidden className="w-12 shrink-0" />}
          {name.trim() ? (
            <button
              type="button"
              aria-label={`拿掉 ${name}`}
              onClick={() => put(shown.filter((_, j) => j !== i))}
              className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span aria-hidden className="w-9 shrink-0" />
          )}
        </li>
      ))}
    </ol>
  );
}

const COURT_OPTIONS = Array.from({ length: MAX_COURTS }, (_, i) => ({ value: i + 1, label: `${i + 1} 面` }));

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
  const busyNote = !court ? (multi ? "每面場都在打，有一面打完就能上" : "場上這場打完就能上") : null;

  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex w-full max-w-lg flex-col px-edge pt-edge pb-edge">
        <header className="flex items-center justify-between gap-2">
          <Brand title="計分器" />
        </header>
        <h1 className="mt-5 text-2xl leading-tight font-bold tracking-tight">今晚輪流</h1>
        <p className="mt-1 text-sm text-ink-caption">
          {here} 人・{mixer ? `${session.courts} 面場・` : ""}已打 {session.games.length} 場・
          {mixer ? "交流：每場換人搭檔，打最少的先上" : "贏的留下，連贏 2 場兩隊都下"}
        </p>
        {mixer && (
          <div className="mt-3 flex items-center gap-3">
            <span className="shrink-0 text-xs font-medium text-ink-caption">場地</span>
            <div className="flex-1">
              <Segmented value={session.courts} onChange={(courts) => change({ ...session, courts })} options={COURT_OPTIONS} />
            </div>
          </div>
        )}

        {session.onCourt.length > 0 && (
          <section className="mt-4 flex flex-col gap-2" aria-label="場上">
            {[...session.onCourt]
              .sort((a, b) => a.court - b.court)
              .map((g) => {
                const mine = g.scored && g.matchId === scoringId;
                return (
                  <div key={g.matchId} className={`${PANEL} flex flex-col gap-2 p-3`}>
                    <p className="flex items-center gap-2 text-xs font-medium text-ink-caption">
                      {multi ? `第 ${g.court} 面場` : "場上"}
                      {mine && <span className="rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">這台記分中</span>}
                    </p>
                    {TEAMS.map((team) => (
                      <p key={team} className="flex items-center gap-2 text-base font-bold">
                        <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                        <span className="truncate">{pairNames(g[team])}</span>
                      </p>
                    ))}
                    {mine ? (
                      <button type="button" onClick={onResume} className={`${PRIMARY} h-11 text-sm`}>
                        回到記分
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button type="button" disabled={!!scoringId} onClick={() => onScore(g)} className={`${SECONDARY} h-11 flex-1 text-sm disabled:opacity-40`}>
                          記分
                        </button>
                        <button type="button" onClick={() => setFinishing(g)} className={`${SECONDARY} h-11 flex-1 text-sm`}>
                          打完了
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
          </section>
        )}

        <section className={`${PANEL} mt-4 flex flex-col gap-3 p-3`} aria-label="下一場">
          <p className="flex items-center justify-between gap-2 text-xs font-medium text-ink-caption">
            {multi && court ? `下一場・第 ${court} 面場` : "下一場"}
            {next && <span className={picked ? "text-accent" : undefined}>{picked ? `${nameOf(picked)} 要跟誰換？再點一個人` : "點兩個人可以互換"}</span>}
          </p>
          {next ? (
            TEAMS.map((team) => {
              const pair = next[team];
              const r = right[team];
              const badge = mixer ? null : team === "A" && next.streak > 0 ? `留在場上・連贏 ${next.streak}` : "新上場";
              return (
                <div key={team} className="flex items-center gap-2">
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-caption">
                      <span className="font-semibold text-ink-body">{DEFAULT_TEAM_NAMES[team]}</span>
                      {badge && <span>{badge}</span>}
                      {next.firstServing === team && <span className="rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">先發球</span>}
                    </div>
                    <p className="mt-1 flex min-w-0 items-center gap-1.5">
                      {[pair[r], pair[1 - r]].map((id, i) => (
                        <span key={id} className="flex min-w-0 items-center gap-1">
                          <span className="text-xs font-medium text-ink-caption">{i === 0 ? "右" : "左"}</span>
                          <NameChip name={nameOf(id)} picked={picked === id} onPick={canPick(id) ? () => pick(id) : undefined} />
                        </span>
                      ))}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`${DEFAULT_TEAM_NAMES[team]}左右交換`}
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
              {mixer && session.onCourt.length ? "沒在打的人不到 4 個，等場上打完。" : "可以上場的人不到 4 個。加人，或讓休息的人回來。"}
            </p>
          )}
          {next && !!next.repeats && session.onCourt.length > 0 && (
            <p className="rounded-xl bg-warning/10 px-3 py-2 text-xs leading-relaxed text-warning">
              這組有人搭過了。等場上另一場打完再排，可以換到新隊友。
            </p>
          )}
          <Segmented value={session.winAt} onChange={(winAt) => change({ ...session, winAt })} options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: `${n} 分` }))} />
          {error && <p className="rounded-xl bg-fault/15 px-3 py-2 text-sm text-fault-soft ring-1 ring-fault/40">{error}</p>}
          {busyNote && next && <p className="text-xs text-ink-caption">{busyNote}</p>}
          {multi ? (
            <>
              <button type="button" disabled={!next || !court} onClick={() => next && onPlay(next, right, session.winAt, false)} className={`${PRIMARY} h-14 text-lg disabled:opacity-40`}>
                {court ? `上第 ${court} 面場` : "等場地空出來"}
              </button>
              <button
                type="button"
                disabled={!next || !court || !!scoringId}
                onClick={() => next && onPlay(next, right, session.winAt, true)}
                className={`${SECONDARY} h-11 text-sm disabled:opacity-40`}
              >
                上場，並在這台手機記分
              </button>
            </>
          ) : (
            <button type="button" disabled={!next || !court} onClick={() => next && onPlay(next, right, session.winAt, true)} className={`${PRIMARY} h-14 text-lg disabled:opacity-40`}>
              開始這場
            </button>
          )}
          {later.length > 0 && (
            <div className="border-t border-hairline pt-2" aria-label="之後">
              <p className="text-xs text-ink-caption">之後（有人加入、先走、休息就會重排）</p>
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

        <section className="mt-6" aria-label={mixer ? "名單" : "排隊"}>
          <h2 className="mb-2 text-xs font-medium text-ink-caption">{mixer ? "名單・打最少場的先上" : "排隊・上面的先上"}</h2>
          <ol className="flex flex-col gap-1.5">
            {holders.map((id) => (
              <QueueRow key={id} name={nameOf(id)} tag="在場上" tone="on" level={levelOf(id)} onLevel={(l) => rate(id, l)} onRemove={() => setRemoving(id)} />
            ))}
            {session.waiting.map((id, i) => {
              const resting = session.resting.includes(id);
              const on = playing.has(id);
              return (
                <QueueRow
                  key={id}
                  index={mixer ? undefined : i + 1}
                  name={nameOf(id)}
                  note={mixer ? `${played.get(id) ?? 0} 場` : undefined}
                  tag={on ? "場上" : resting ? "休息中" : nextIds.includes(id) ? "下一場" : null}
                  tone={on ? "on" : resting ? "rest" : "next"}
                  restLabel={resting ? "回來" : "休息"}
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
            <input className={FIELD} value={newName} maxLength={40} placeholder="晚到的人" aria-label="加入的人" onChange={(e) => setNewName(e.target.value)} />
            <button type="submit" disabled={!clean(newName) || here >= MAX_PLAYERS} className={`${SECONDARY} h-11 shrink-0 px-5 text-sm`}>
              加入
            </button>
          </form>
        </section>

        {session.games.length > 0 && <Results session={session} />}

        <button type="button" onClick={() => setEnding(true)} className={`${SECONDARY} mt-8 h-11 text-sm`}>
          結束今晚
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
        title={`${removing ? nameOf(removing) : ""} 要先走？`}
        confirmLabel="先走"
        onConfirm={() => removing && change(removePlayer(session, removing))}
        onClose={() => setRemoving(null)}
      >
        {removing && playing.has(removing) ? "他正在場上，這場打完後就不再排他。" : "之後不會再排他上場，"}已經打的場數會留在戰績裡。
      </Confirm>
      <Confirm open={ending} title="結束今晚的輪流？" confirmLabel="結束" onConfirm={onEnd} onClose={() => setEnding(false)}>
        排隊會清掉。今晚每一場的輸贏留在「⋯ → 球友戰績」，記了分的比賽也在「最近的比賽」。
      </Confirm>
    </div>
  );
}

/** A game this phone did not score is over: who won, if anyone remembers. */
function FinishDialog({ game, names, onFinish, onClose }: { game: CourtGame | null; names: (p: Pair) => string; onFinish: (winner: Team | null) => void; onClose: () => void }) {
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
            <DialogHeader id={titleId} title={`第 ${game.court} 面場打完了，誰贏？`} sub="只用在今晚戰績，不影響誰下一場上。" />
          </div>
          {TEAMS.map((team) => (
            <button key={team} type="button" onClick={() => done(team)} className={`${SECONDARY} flex h-12 items-center gap-2 px-4 text-left text-base font-semibold`}>
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
              <span className="truncate">{names(game[team])} 贏</span>
            </button>
          ))}
          <button type="button" onClick={() => done(null)} className={`${SECONDARY} h-12 text-base`}>
            不記輸贏
          </button>
          <button type="button" onClick={onClose} className="mt-1 h-10 text-sm text-ink-caption">
            還沒打完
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
  // The name keeps the room; games played and where they are sit on a small line under it.
  const sub = [note, tag].filter(Boolean);
  const label = (
    <>
      <span className="block truncate font-semibold">{name}</span>
      {sub.length > 0 && (
        <span className="block truncate text-2xs leading-tight text-ink-caption">
          {note}
          {note && tag && "・"}
          {tag && <span className={tone === "rest" ? undefined : "font-bold text-accent"}>{tag}</span>}
        </span>
      )}
    </>
  );
  return (
    <li className={`flex items-center gap-2 rounded-xl py-1 pr-1 pl-3 text-sm transition ${picked ? "bg-accent/15 ring-2 ring-accent" : "bg-fill"} ${tone === "rest" ? "opacity-60" : ""}`}>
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
        aria-label={`${name} 先走`}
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

function Results({ session }: { session: Session }) {
  const rows = stats(session);
  const mixer = session.mode === "mixer";
  return (
    <details className="mt-6">
      <summary className="cursor-pointer py-2 text-sm font-semibold">今晚戰績</summary>
      <table className="mt-1 w-full text-sm">
        <thead>
          <tr className="text-xs text-ink-caption">
            <th className="py-1 text-left font-medium">名字</th>
            <th className="py-1 text-right font-medium">打</th>
            <th className="py-1 text-right font-medium">贏</th>
            {mixer && <th className="py-1 text-right font-medium">搭過幾人</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className={`border-t border-hairline ${p.left ? "text-ink-hint" : ""}`}>
              <td className="py-1.5">
                {p.name}
                {p.left && <span className="ml-1 text-xs">（先走）</span>}
              </td>
              <td className="py-1.5 text-right tabular-nums">{p.played}</td>
              <td className="py-1.5 text-right tabular-nums">{p.won}</td>
              {mixer && <td className="py-1.5 text-right tabular-nums">{p.partners}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={() => void shareNight(session)} className={`${SECONDARY} mt-3 flex h-10 w-full items-center justify-center gap-2 text-sm`}>
        <Export className="h-4 w-4" />
        分享今晚戰績
      </button>
    </details>
  );
}

/** Tonight's table as a picture: most wins first, then the better rate. */
async function shareNight(session: Session) {
  const rows = stats(session)
    .filter((p) => p.played > 0)
    .sort((a, b) => b.won - a.won || b.won / b.played - a.won / a.played || a.name.localeCompare(b.name));
  const date = new Date(session.startedAt).toLocaleDateString("zh-TW", { month: "numeric", day: "numeric", weekday: "short" });
  const picture = tablePicture("今晚戰績", `${date}・${session.games.length} 場・${MODE_LABEL[session.mode]}`, rows);
  const outcome = await sharePicture(picture, "匹克坊今晚戰績", "今晚戰績");
  track("score_share", { what: "night", outcome });
}

