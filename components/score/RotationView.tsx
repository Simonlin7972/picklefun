"use client";

import { useState } from "react";
import { ArrowsClockwise, X } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/primitives";
import { addPlayer, lineup, MAX_PLAYERS, MIN_PLAYERS, parseNames, removePlayer, stats, swap, toggleRest, type Lineup, type Session } from "@/lib/rotation";
import type { Slot, Team } from "@/lib/scoring";
import { cleanName, DEFAULT_TEAM_NAMES, WIN_AT_OPTIONS, type WinAt } from "@/lib/scoreboard";
import { TEAM_COLOR } from "./CourtMini";
import { Brand, Confirm, FIELD, PAGE, PANEL, PRIMARY, SECONDARY } from "./ui";

const TEAMS: Team[] = ["A", "B"];
const clean = (n: string) => (n.trim() ? cleanName(n, "") : "");

/** The list of tonight's players, typed in one go on the setup page. */
export function RosterForm({ winAt, onWinAt, onStart }: { winAt: WinAt; onWinAt: (w: WinAt) => void; onStart: (names: string[]) => void }) {
  const [text, setText] = useState("");
  const names = parseNames(text, clean);
  const ok = names.length >= MIN_PLAYERS && names.length <= MAX_PLAYERS;
  return (
    <form
      className="mt-4 flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onStart(names);
      }}
    >
      <label className={`${PANEL} flex flex-col gap-2 p-3`}>
        <span className="flex items-center justify-between text-xs font-medium text-ink-caption">
          今天的人，照到場順序
          <span className={ok ? "text-accent" : undefined}>{names.length} 人</span>
        </span>
        <textarea
          className={`${FIELD} h-48 resize-none py-2 leading-relaxed`}
          value={text}
          placeholder={"一行一個名字\n小明\n阿華\nSimon\nKevin"}
          onChange={(e) => setText(e.target.value)}
        />
        {names.length >= 4 && (
          <div className="flex flex-col gap-1 rounded-xl bg-fill px-3 py-2 text-sm" aria-label="第一場">
            <span className="text-xs text-ink-caption">第一場</span>
            {TEAMS.map((team, i) => (
              <span key={team} className="flex items-center gap-2 font-semibold">
                <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                {names[i * 2]}・{names[i * 2 + 1]}
              </span>
            ))}
          </div>
        )}
        <span className="text-xs leading-relaxed text-ink-caption">
          {MIN_PLAYERS}–{MAX_PLAYERS} 人。第 1、2 位一隊，第 3、4 位一隊，打第一場；其他人照順序排隊。想換誰跟誰一隊，調整名字的順序。
        </span>
      </label>

      <div className={`${PANEL} p-3`}>
        <p className="mb-2 text-xs font-medium text-ink-caption">打到幾分？</p>
        <Segmented value={winAt} onChange={onWinAt} options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: `${n} 分` }))} />
      </div>

      <button type="submit" disabled={!ok} className={`${PRIMARY} mt-1 h-14 text-lg disabled:opacity-40`}>
        開始輪流
      </button>
    </form>
  );
}

type Props = {
  session: Session;
  error: string | null;
  onChange: (s: Session) => void;
  onPlay: (l: Lineup, right: Record<Team, Slot>, winAt: WinAt) => void;
  onEnd: () => void;
};

/** Tonight: who plays next, who waits, and how everyone has done. */
export function RotationView({ session, error, onChange, onPlay, onEnd }: Props) {
  const next = lineup(session);
  const [rightBy, setRightBy] = useState<{ key: string; right: Record<Team, Slot> }>({ key: "", right: { A: 0, B: 0 } });
  const key = next ? [...next.A, ...next.B].join() : "";
  // Who starts on the right resets whenever the lineup changes.
  const right = rightBy.key === key ? rightBy.right : { A: 0 as Slot, B: 0 as Slot };
  const [newName, setNewName] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  /** The first of two people tapped to trade places. */
  const [picked, setPicked] = useState<string | null>(null);

  const nameOf = (id: string) => session.players.find((p) => p.id === id)?.name ?? "";
  const here = session.players.filter((p) => !p.left).length;
  const nextIds = next ? [...next.A, ...next.B] : [];
  const holders = session.holder?.pair ?? [];
  const canPick = (id: string) => session.waiting.includes(id) && !session.resting.includes(id);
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

  const add = () => {
    const name = clean(newName);
    if (!name) return;
    const taken = new Set(session.players.map((p) => p.name));
    let unique = name;
    for (let i = 2; taken.has(unique); i++) unique = `${name} ${i}`;
    change(addPlayer(session, unique));
    setNewName("");
  };

  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <div className="mx-auto flex w-full max-w-lg flex-col px-edge pt-edge pb-edge">
        <header className="flex items-center justify-between gap-2">
          <Brand title="計分器" />
        </header>
        <h1 className="mt-5 text-2xl leading-tight font-bold tracking-tight">今晚輪流</h1>
        <p className="mt-1 text-sm text-ink-caption">
          {here} 人・已打 {session.games.length} 場・贏的留下，連贏 2 場兩隊都下
        </p>

        <section className={`${PANEL} mt-4 flex flex-col gap-3 p-3`} aria-label="下一場">
          <p className="flex items-center justify-between gap-2 text-xs font-medium text-ink-caption">
            下一場
            {next && <span className={picked ? "text-accent" : undefined}>{picked ? `${nameOf(picked)} 要跟誰換？再點一個人` : "點兩個人可以互換"}</span>}
          </p>
          {next ? (
            TEAMS.map((team) => {
              const pair = next[team];
              const r = right[team];
              const badge = team === "A" && next.streak > 0 ? `留在場上・連贏 ${next.streak}` : "新上場";
              return (
                <div key={team} className="flex items-center gap-2">
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-caption">
                      <span className="font-semibold text-ink-body">{DEFAULT_TEAM_NAMES[team]}</span>
                      <span>{badge}</span>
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
            <p className="text-sm text-warning">可以上場的人不到 4 個。加人，或讓休息的人回來。</p>
          )}
          <Segmented value={session.winAt} onChange={(winAt) => change({ ...session, winAt })} options={WIN_AT_OPTIONS.map((n) => ({ value: n, label: `${n} 分` }))} />
          {error && <p className="rounded-xl bg-fault/15 px-3 py-2 text-sm text-fault-soft ring-1 ring-fault/40">{error}</p>}
          <button type="button" disabled={!next} onClick={() => next && onPlay(next, right, session.winAt)} className={`${PRIMARY} h-14 text-lg disabled:opacity-40`}>
            開始這場
          </button>
        </section>

        <section className="mt-6" aria-label="排隊">
          <h2 className="mb-2 text-xs font-medium text-ink-caption">排隊・上面的先上</h2>
          <ol className="flex flex-col gap-1.5">
            {holders.map((id) => (
              <QueueRow key={id} name={nameOf(id)} tag="在場上" tone="on" onRemove={() => setRemoving(id)} />
            ))}
            {session.waiting.map((id, i) => {
              const resting = session.resting.includes(id);
              return (
                <QueueRow
                  key={id}
                  index={i + 1}
                  name={nameOf(id)}
                  tag={resting ? "休息中" : nextIds.includes(id) ? "下一場" : null}
                  tone={resting ? "rest" : "next"}
                  restLabel={resting ? "回來" : "休息"}
                  picked={picked === id}
                  onPick={resting ? undefined : () => pick(id)}
                  onRest={() => change(toggleRest(session, id))}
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

      <Confirm
        open={removing !== null}
        title={`${removing ? nameOf(removing) : ""} 要先走？`}
        confirmLabel="先走"
        onConfirm={() => removing && change(removePlayer(session, removing))}
        onClose={() => setRemoving(null)}
      >
        之後不會再排他上場，已經打的場數會留在戰績裡。
      </Confirm>
      <Confirm open={ending} title="結束今晚的輪流？" confirmLabel="結束" onConfirm={onEnd} onClose={() => setEnding(false)}>
        排隊和戰績會清掉。每一場的比分還留在「最近的比賽」。
      </Confirm>
    </div>
  );
}

function QueueRow({
  index,
  name,
  tag,
  tone,
  restLabel,
  picked,
  onPick,
  onRest,
  onRemove,
}: {
  index?: number;
  name: string;
  tag: string | null;
  tone: "on" | "next" | "rest";
  restLabel?: string;
  picked?: boolean;
  onPick?: () => void;
  onRest?: () => void;
  onRemove: () => void;
}) {
  const tagClass = tone === "rest" ? "bg-fill-strong text-ink-secondary" : "bg-accent text-on-accent";
  return (
    <li className={`flex items-center gap-2 rounded-xl py-1 pr-1 pl-3 text-sm transition ${picked ? "bg-accent/15 ring-2 ring-accent" : "bg-fill"} ${tone === "rest" ? "opacity-60" : ""}`}>
      <span className="w-5 shrink-0 text-xs text-ink-hint tabular-nums">{index ?? "・"}</span>
      {onPick ? (
        <button type="button" onClick={onPick} aria-pressed={picked} className="-my-1 h-11 min-w-0 flex-1 truncate text-left font-semibold">
          {name}
        </button>
      ) : (
        <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
      )}
      {tag && <span className={`shrink-0 rounded-full px-2 py-0.5 text-2xs font-bold ${tagClass}`}>{tag}</span>}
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
  return (
    <details className="mt-6">
      <summary className="cursor-pointer py-2 text-sm font-semibold">今晚戰績</summary>
      <table className="mt-1 w-full text-sm">
        <thead>
          <tr className="text-xs text-ink-caption">
            <th className="py-1 text-left font-medium">名字</th>
            <th className="py-1 text-right font-medium">打</th>
            <th className="py-1 text-right font-medium">贏</th>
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
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

