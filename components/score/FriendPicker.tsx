"use client";

import { useEffect, useState } from "react";
import { Check, ChevronLeft, X } from "@/components/ui/icons";
import { lastNight, type Friend } from "@/lib/friends";
import type { Level } from "@/lib/rotation";
import { FIELD, LEVEL_LABEL, LevelChip, PAGE, PRIMARY, SECONDARY } from "./ui";

/** Past this many, a search field helps more than scrolling. */
const SEARCH_FROM = 12;

/**
 * A page of their own for picking tonight's players from people this phone has played with.
 * Picked names are added in the order they were tapped, after those already on the list.
 */
export function FriendPicker({
  friends,
  taken,
  room,
  onAdd,
  onForget,
  onLevel,
  onClose,
}: {
  friends: Friend[];
  /** Names already on tonight's list. */
  taken: string[];
  /** How many more names fit on the list. */
  room: number;
  onAdd: (names: string[]) => void;
  onForget: (name: string) => void;
  onLevel: (name: string, level: Level) => void;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [managing, setManaging] = useState(false);

  // The page covers the form: Escape goes back, and the form behind does not scroll.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const shown = q ? friends.filter((f) => f.name.toLowerCase().includes(q)) : friends;
  const free = (name: string) => !taken.includes(name);
  const last = lastNight(friends).filter((f) => free(f.name));
  const full = picked.length >= room;
  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : full ? p : [...p, name]));

  return (
    <div className={`fixed inset-0 z-40 overflow-y-auto ${PAGE}`} role="dialog" aria-modal="true" aria-labelledby="friend-picker-title">
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-edge pt-edge">
        <header className="flex items-center justify-between gap-2">
          <button type="button" onClick={onClose} className={`${SECONDARY} flex h-11 items-center gap-1 pr-4 pl-2 text-sm`}>
            <ChevronLeft className="h-5 w-5" />
            返回
          </button>
          <button type="button" onClick={() => setManaging((m) => !m)} className="h-11 px-3 text-sm font-medium text-ink-caption hover:text-ink">
            {managing ? "完成" : "管理"}
          </button>
        </header>
        <h1 id="friend-picker-title" className="mt-5 text-2xl leading-tight font-bold tracking-tight">
          常打的球友
        </h1>
        <p className="mt-1 text-sm text-ink-caption">
          {managing ? "點「程度」改他的程度；按 × 從這台手機忘記他，不影響已經打過的比賽。" : "點今天來的人，會照你點的順序排進名單。只存在這台手機。"}
        </p>

        {!managing && last.length > 0 && (
          <button
            type="button"
            disabled={last.length > room}
            onClick={() => setPicked((p) => [...p, ...last.map((f) => f.name).filter((n) => !p.includes(n))].slice(0, room))}
            className={`${SECONDARY} mt-4 h-11 text-sm disabled:opacity-40`}
          >
            選上次的 {last.length} 人
          </button>
        )}

        {friends.length > SEARCH_FROM && (
          <input className={`${FIELD} mt-4`} value={query} placeholder="找名字" aria-label="找名字" onChange={(e) => setQuery(e.target.value)} />
        )}

        <ul className="mt-4 flex flex-col gap-1.5 pb-4">
          {shown.map((f) => {
            const n = picked.indexOf(f.name);
            const already = !free(f.name);
            if (managing) {
              return (
                <li key={f.name} className="flex items-center gap-2 rounded-xl bg-fill py-1 pr-1 pl-4">
                  <span className="min-w-0 flex-1 truncate font-semibold">{f.name}</span>
                  <LevelChip name={f.name} level={f.level} onChange={(l) => onLevel(f.name, l)} />
                  <button
                    type="button"
                    aria-label={`忘記 ${f.name}`}
                    onClick={() => {
                      setPicked((p) => p.filter((x) => x !== f.name));
                      onForget(f.name);
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              );
            }
            return (
              <li key={f.name}>
                <button
                  type="button"
                  disabled={already || (full && n < 0)}
                  aria-pressed={n >= 0}
                  onClick={() => toggle(f.name)}
                  className={`flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left transition disabled:opacity-40 ${n >= 0 ? "bg-accent/15 ring-2 ring-accent" : "bg-fill hover:bg-fill-strong"}`}
                >
                  <span
                    aria-hidden
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${n >= 0 ? "bg-accent text-on-accent" : "ring-1 ring-hairline"}`}
                  >
                    {n >= 0 ? n + 1 : already ? <Check className="h-3.5 w-3.5" /> : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{f.name}</span>
                  <span className="shrink-0 text-xs text-ink-caption">{already ? "已在名單" : `${f.level ? `${LEVEL_LABEL[f.level]}・` : ""}來過 ${f.times} 次`}</span>
                </button>
              </li>
            );
          })}
          {shown.length === 0 && <li className="py-6 text-center text-sm text-ink-caption">{q ? "沒有這個名字" : "還沒有記下任何人"}</li>}
        </ul>

        {!managing && (
          <div className="sticky bottom-0 mt-auto -mx-edge bg-gradient-to-t from-page via-page to-transparent px-edge pt-4 pb-edge">
            {full && room > 0 && <p className="mb-2 text-center text-xs text-warning">名單最多 {taken.length + room} 人，滿了</p>}
            <button type="button" disabled={!picked.length} onClick={() => onAdd(picked)} className={`${PRIMARY} h-14 w-full text-lg disabled:opacity-40`}>
              {picked.length ? `加入 ${picked.length} 人` : "點選今天來的人"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
