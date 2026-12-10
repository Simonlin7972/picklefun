"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { Check, Translate } from "./icons";
import { BottomSheet, focusForKeys, useFold, useLayout } from "./primitives";
import { ENABLED_LOCALES, localeOf, tr, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";

const LABEL: Bilingual = { zh: "語言", en: "Language", ja: "言語", vi: "Ngôn ngữ", es: "Idioma" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar" };

/**
 * The language menu: a round button beside the location menu, opening a list of every
 * language the site speaks, each written in itself.
 */
export function LanguagePicker() {
  const lang = useLang();
  const setLang = useApp((s) => s.setLang);
  const [open, setOpen] = useState(false);
  // A phone has the languages in a sheet from the bottom, where the thumb is; a wider screen drops them down.
  const phone = useLayout() !== "desk";
  const fold = useFold(open && !phone);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const options = () => Array.from(list.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? []);

  // Open on the current language for the keyboard; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    focusForKeys(options().find((o) => o.getAttribute("aria-selected") === "true"));
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => {
    setOpen(false);
    focusForKeys(trigger.current);
  };

  const pick = (next: Lang) => {
    setLang(next);
    close();
  };

  const onListKey = (e: KeyboardEvent) => {
    const items = options();
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const move = (i: number) => items[(i + items.length) % items.length]?.focus();
    if (e.key === "ArrowDown") move(at + 1);
    else if (e.key === "ArrowUp") move(at - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(items.length - 1);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") setOpen(false);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  };

  const rows = ENABLED_LOCALES.map((l) => {
    const active = l.id === lang;
    return (
      <li key={l.id}>
        <button
          type="button"
          role="option"
          aria-selected={active}
          lang={l.html}
          onClick={() => pick(l.id)}
          className={`flex h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-accent/70 pointer-coarse:h-11 ${
            active ? "bg-accent text-on-accent" : "text-ink-body hover:bg-fill-strong hover:text-ink focus-visible:bg-fill-strong"
          }`}
        >
          {l.name}
          {active && <Check className="h-4 w-4 shrink-0" />}
        </button>
      </li>
    );
  });

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        aria-haspopup={phone ? "dialog" : "listbox"}
        aria-expanded={open}
        aria-controls={phone ? undefined : `${id}-list`}
        aria-label={`${tr(LABEL, lang)}: ${localeOf(lang).name}`}
        title={tr(LABEL, lang)}
        className={`flex h-10 w-10 items-center justify-center rounded-full text-ink ring-1 backdrop-blur-md transition pointer-coarse:h-11 pointer-coarse:w-11 ${
          open ? "bg-glass-hover ring-hairline-strong" : "bg-glass ring-hairline hover:bg-glass-hover"
        }`}
      >
        <Translate className="h-5 w-5" />
      </button>

      {fold.shown && !phone && (
        <ul
          ref={list}
          inert={fold.closing}
          onAnimationEnd={fold.onAnimationEnd}
          id={`${id}-list`}
          role="listbox"
          aria-label={tr(LABEL, lang)}
          onKeyDown={onListKey}
          className={`${fold.fold} absolute right-0 top-full z-40 mt-2 origin-top-right flex min-w-44 flex-col gap-0.5 rounded-2xl bg-glass-popover p-1.5 shadow-xl shadow-black/30 ring-1 ring-hairline backdrop-blur-md`}
        >
          <li className="px-3 pb-1 pt-1.5 text-xs font-medium text-ink-caption" aria-hidden>
            {tr(LABEL, lang)}
          </li>
          {rows}
        </ul>
      )}
      {/* The same list, in a sheet: a tap picks the language and closes it. */}
      {phone && (
        <BottomSheet open={open} onClose={() => setOpen(false)} title={tr(LABEL, lang)} closeLabel={tr(CLOSE, lang)}>
          <ul ref={list} role="listbox" aria-label={tr(LABEL, lang)} className="flex flex-col gap-1">
            {rows}
          </ul>
        </BottomSheet>
      )}
    </div>
  );
}
