"use client";

import { useState } from "react";
import { Check, X } from "@/components/ui/icons";
import { BottomBar, OUTLINE_PICKED } from "@/components/ui/primitives";
import { addFriend, lastNight, MAX_FRIENDS, type Friend } from "@/lib/friends";
import { renamedTo, type Renames } from "@/lib/records";
import { Confirm, FIELD, LEVEL_LABEL, LevelChip, PRIMARY, SECONDARY, SubPage } from "./ui";
import { useText } from "./i18n";
import { COMMON } from "./copy/common";
import { byCount, PAGES } from "./copy/pages";

/** One person on the list being edited: `from` is the name they had when editing began, null when just added. */
type Row = { key: string; from: string | null; friend: Friend };
const rowsOf = (friends: Friend[]): Row[] => friends.map((f) => ({ key: f.name, from: f.name, friend: f }));

/** Past this many, a search field helps more than scrolling. */
const SEARCH_FROM = 12;

/**
 * A page of their own for picking tonight's players from people this phone has played with.
 * Picked names are added in the order they were tapped, after those already on the list.
 * 管理 edits a copy of the list (add someone, rename them, change a level, forget someone) that only
 * counts once 儲存 is pressed; leaving with changes not saved asks first. A rename goes with the
 * save, so the caller can carry it into past records.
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
  /** The list as edited under 管理, when 儲存 is pressed, and who was renamed (old name to new). */
  onSave: (friends: Friend[], renames: Renames) => void;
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
  const [draft, setDraft] = useState<Row[] | null>(manageOnly ? rowsOf(friends) : null);
  const [newName, setNewName] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const managing = draft !== null;
  const changed = managing && JSON.stringify(draft.map((r) => r.friend)) !== JSON.stringify(friends);
  // Each row's trouble with its name, if any: empty, or the same as another row's.
  const trouble = (r: Row): string | null => {
    const name = r.friend.name.trim();
    if (!name) return t(PAGES.nameEmpty);
    return draft?.some((o) => o.key !== r.key && o.friend.name.trim() === name) ? t(PAGES.already, { name }) : null;
  };
  const valid = !draft?.some(trouble);

  const edit = (next: Row[]) => {
    setDraft(next);
    setNote(null);
  };
  const change = (key: string, to: (f: Friend) => Friend) => draft && edit(draft.map((r) => (r.key === key ? { ...r, friend: to(r.friend) } : r)));
  const add = () => {
    const name = newName.trim();
    if (!name || !draft) return;
    const now = draft.map((r) => r.friend);
    if (now.some((f) => f.name.trim() === name)) return setNote(t(PAGES.already, { name }));
    if (now.length >= MAX_FRIENDS) return setNote(t(PAGES.maxRegulars, { n: MAX_FRIENDS }));
    edit([...draft, { key: `new:${draft.length}:${name}`, from: null, friend: addFriend(now, name).at(-1)! }]);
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
    if (!draft || !valid) return;
    const next = draft.map((r) => ({ ...r.friend, name: r.friend.name.trim() }));
    const renames: Renames = Object.fromEntries(draft.filter((r) => r.from !== null && r.from !== r.friend.name.trim()).map((r) => [r.from, r.friend.name.trim()]));
    onSave(next, renames);
    setPicked((p) => p.map((n) => renamedTo(renames, n)).filter((n) => next.some((f) => f.name === n)));
    stopManaging();
  };
  const back = () => (changed ? setLeaving(true) : onClose());

  const list = draft ? draft.map((r) => r.friend) : friends;
  const q = query.trim().toLowerCase();
  const shown = q ? friends.filter((f) => f.name.toLowerCase().includes(q)) : friends;
  const shownRows = draft && q ? draft.filter((r) => r.friend.name.toLowerCase().includes(q)) : draft;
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
          <button type="button" onClick={() => setDraft(rowsOf(friends))} className="h-11 px-3 text-sm font-medium text-ink-caption hover:text-ink">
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

        {shownRows ? (
          <ul className="mt-4 flex flex-col gap-1.5 pb-4">
            {shownRows.map((r) => {
              const name = r.friend.name.trim();
              const problem = trouble(r);
              return (
                <li key={r.key}>
                  <div className="flex items-center gap-1.5">
                    <input
                      className={`${FIELD} font-semibold aria-invalid:ring-warning/70`}
                      value={r.friend.name}
                      maxLength={40}
                      autoComplete="off"
                      enterKeyHint="done"
                      aria-label={t(PAGES.nameOf, { name: r.from ?? name })}
                      aria-invalid={!!problem}
                      onChange={(e) => change(r.key, (f) => ({ ...f, name: e.target.value }))}
                      onKeyDown={(e) => {
                        // Enter puts the name down: this page can sit inside the rotation's form, which Enter would send.
                        if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                        e.preventDefault();
                        e.currentTarget.blur();
                      }}
                    />
                    <LevelChip name={name} level={r.friend.level} onChange={(l) => change(r.key, (f) => ({ ...f, level: l }))} />
                    <button
                      type="button"
                      aria-label={t(PAGES.forget, { name })}
                      onClick={() => draft && edit(draft.filter((o) => o.key !== r.key))}
                      className="flex h-11 w-8 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {problem && <p className="mt-1 pl-1 text-xs text-warning">{problem}</p>}
                </li>
              );
            })}
            {shownRows.length === 0 && <li className="py-6 text-center text-sm text-ink-caption">{t(q ? PAGES.noSuchName : PAGES.noneYetManage)}</li>}
          </ul>
        ) : (
        <ul className="mt-4 flex flex-col gap-1.5 pb-4">
          {shown.map((f) => {
            const n = picked.indexOf(f.name);
            const already = !free(f.name);
            return (
              <li key={f.name}>
                <button
                  type="button"
                  disabled={already || (full && n < 0)}
                  aria-pressed={n >= 0}
                  onClick={() => toggle(f.name)}
                  className={`flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left transition disabled:opacity-40 ${n >= 0 ? `bg-accent/15 ${OUTLINE_PICKED}` : "bg-fill hover:bg-fill-strong"}`}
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
          {shown.length === 0 && <li className="py-6 text-center text-sm text-ink-caption">{t(q ? PAGES.noSuchName : PAGES.noneYetPick)}</li>}
        </ul>
        )}

        {managing ? (
          <BottomBar className="mt-auto">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={stopManaging} className={`${SECONDARY} h-14 text-lg`}>
                {t(COMMON.cancel)}
              </button>
              <button type="button" disabled={!changed || !valid} onClick={save} className={`${PRIMARY} h-14 text-lg`}>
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
