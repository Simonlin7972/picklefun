"use client";

import { useState } from "react";
import { Check, X } from "@/components/ui/icons";
import { BottomBar } from "@/components/ui/primitives";
import { addFriend, forgetFriend, lastNight, MAX_FRIENDS, setFriendLevel, type Friend } from "@/lib/friends";
import { Confirm, FIELD, LEVEL_LABEL, LevelChip, PRIMARY, SECONDARY, SubPage } from "./ui";
import { useText } from "./i18n";
import { COMMON } from "./copy/common";
import { byCount, PAGES } from "./copy/pages";

/** Past this many, a search field helps more than scrolling. */
const SEARCH_FROM = 12;

/**
 * A page of their own for picking tonight's players from people this phone has played with.
 * Picked names are added in the order they were tapped, after those already on the list.
 * 管理 edits a copy of the list (add someone, change a level, forget someone) that only counts
 * once 儲存 is pressed; leaving with changes not saved asks first.
 */
export function FriendPicker({
  friends,
  taken,
  room,
  onAdd,
  onSave,
  onClose,
  hint,
  fullHint,
  manageOnly = false,
}: {
  friends: Friend[];
  /** Names already on tonight's list. */
  taken: string[];
  /** How many more names fit on the list. */
  room: number;
  onAdd: (names: string[]) => void;
  /** The list as edited under 管理, when 儲存 is pressed. */
  onSave: (friends: Friend[]) => void;
  onClose: () => void;
  /** What picking does, when it is not adding to tonight's list. Already in the language on screen. */
  hint?: string;
  /** Said when no more can be picked. */
  fullHint?: string;
  /** Only to look after the list, as from the ⋯ menu: nothing is picked. */
  manageOnly?: boolean;
}) {
  const t = useText();
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  // The list being edited under 管理; null while picking.
  const [draft, setDraft] = useState<Friend[] | null>(manageOnly ? friends : null);
  const [newName, setNewName] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const managing = draft !== null;
  const changed = managing && JSON.stringify(draft) !== JSON.stringify(friends);

  const edit = (next: Friend[]) => {
    setDraft(next);
    setNote(null);
  };
  const add = () => {
    const name = newName.trim();
    if (!name || !draft) return;
    if (draft.some((f) => f.name === name)) return setNote(t(PAGES.already, { name }));
    if (draft.length >= MAX_FRIENDS) return setNote(t(PAGES.maxRegulars, { n: MAX_FRIENDS }));
    edit(addFriend(draft, name));
    setNewName("");
  };
  /** Puts the edits away: back to picking, or off the page when it only manages. */
  const stopManaging = () => {
    setNewName("");
    setNote(null);
    if (manageOnly) onClose();
    else setDraft(null);
  };
  const save = () => {
    if (!draft) return;
    onSave(draft);
    setPicked((p) => p.filter((n) => draft.some((f) => f.name === n)));
    stopManaging();
  };
  const back = () => (changed ? setLeaving(true) : onClose());

  const list = draft ?? friends;
  const q = query.trim().toLowerCase();
  const shown = q ? list.filter((f) => f.name.toLowerCase().includes(q)) : list;
  const free = (name: string) => !taken.includes(name);
  const last = lastNight(friends).filter((f) => free(f.name));
  const full = picked.length >= room;
  /** A regular's level, if rated, and how often they came. */
  const timesLabel = (f: Friend) => {
    const times = f.times ? t(byCount(f.times, PAGES.times, PAGES.timesOne), { n: f.times }) : t(PAGES.neverPlayed);
    return f.level ? t(PAGES.levelAndTimes, { level: t(LEVEL_LABEL[f.level]), times }) : times;
  };
  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : full ? p : [...p, name]));

  return (
    <SubPage
      title={t(PAGES.regulars)}
      onClose={back}
      hint={managing ? t(PAGES.manageHint) : (hint ?? t(PAGES.regularsHint))}
      action={
        !managing && (
          <button type="button" onClick={() => setDraft(friends)} className="h-11 px-3 text-sm font-medium text-ink-caption hover:text-ink">
            {t(PAGES.manage)}
          </button>
        )
      }
    >
        {managing && (
          <div className="mt-4">
            <div className="flex gap-2">
              <input
                className={`${FIELD} h-11`}
                value={newName}
                maxLength={40}
                autoComplete="off"
                enterKeyHint="done"
                placeholder={t(PAGES.newName)}
                aria-label={t(PAGES.newName)}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setNote(null);
                }}
                onKeyDown={(e) => {
                  // Enter only adds: this page can sit inside the rotation's form, which Enter would send.
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  add();
                }}
              />
              <button type="button" disabled={!newName.trim()} onClick={add} className={`${SECONDARY} h-11 shrink-0 px-5 text-sm`}>
                {t(PAGES.add)}
              </button>
            </div>
            {note && <p className="mt-2 text-xs text-warning">{note}</p>}
          </div>
        )}

        {!managing && last.length > 0 && last.length <= room && (
          <button
            type="button"
            onClick={() => setPicked((p) => [...p, ...last.map((f) => f.name).filter((n) => !p.includes(n))].slice(0, room))}
            className={`${SECONDARY} mt-4 h-11 text-sm`}
          >
            {t(PAGES.pickLast, { n: last.length })}
          </button>
        )}

        {list.length > SEARCH_FROM && (
          <input className={`${FIELD} mt-4`} value={query} placeholder={t(PAGES.findName)} aria-label={t(PAGES.findName)} onChange={(e) => setQuery(e.target.value)} />
        )}

        <ul className="mt-4 flex flex-col gap-1.5 pb-4">
          {shown.map((f) => {
            const n = picked.indexOf(f.name);
            const already = !free(f.name);
            if (managing) {
              return (
                <li key={f.name} className="flex items-center gap-2 rounded-xl bg-fill py-1 pr-1 pl-4">
                  <span className="min-w-0 flex-1 truncate font-semibold">{f.name}</span>
                  <LevelChip name={f.name} level={f.level} onChange={(l) => edit(setFriendLevel(list, f.name, l))} />
                  <button
                    type="button"
                    aria-label={t(PAGES.forget, { name: f.name })}
                    onClick={() => edit(forgetFriend(list, f.name))}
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
                  <span className="shrink-0 text-xs text-ink-caption">{already ? t(PAGES.onList) : timesLabel(f)}</span>
                </button>
              </li>
            );
          })}
          {shown.length === 0 && <li className="py-6 text-center text-sm text-ink-caption">{t(q ? PAGES.noSuchName : managing ? PAGES.noneYetManage : PAGES.noneYetPick)}</li>}
        </ul>

        {managing ? (
          <BottomBar className="mt-auto">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={stopManaging} className={`${SECONDARY} h-14 text-lg`}>
                {t(COMMON.cancel)}
              </button>
              <button type="button" disabled={!changed} onClick={save} className={`${PRIMARY} h-14 text-lg`}>
                {t(COMMON.save)}
              </button>
            </div>
          </BottomBar>
        ) : (
          <BottomBar className="mt-auto">
            {full && room > 0 && <p className="text-center text-xs text-warning">{fullHint ?? t(PAGES.listFull, { n: taken.length + room })}</p>}
            <button type="button" disabled={!picked.length} onClick={() => onAdd(picked)} className={`${PRIMARY} h-14 w-full text-lg disabled:opacity-40`}>
              {picked.length ? t(byCount(picked.length, PAGES.addN, PAGES.addNOne), { n: picked.length }) : t(PAGES.tapWhoCame)}
            </button>
          </BottomBar>
        )}

        <Confirm
          open={leaving}
          title={t(PAGES.unsavedTitle)}
          confirmLabel={t(PAGES.discard)}
          cancelLabel={t(PAGES.keepEditing)}
          onConfirm={onClose}
          onClose={() => setLeaving(false)}
        >
          {t(PAGES.unsavedBody)}
        </Confirm>
    </SubPage>
  );
}
