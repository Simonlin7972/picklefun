"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { Check, Translate } from "./icons";
import { focusForKeys } from "./primitives";
import { ENABLED_LOCALES, localeOf, tr, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";

const LABEL: Bilingual = { zh: "語言", en: "Language", ja: "言語", vi: "Ngôn ngữ", es: "Idioma" };

/**
 * The language menu: a round button beside the location menu, opening a list of every
 * language the site speaks, each written in itself.
 */
export function LanguagePicker() {
  const lang = useLang();
  const setLang = useApp((s) => s.setLang);
  const [open, setOpen] = useState(false);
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
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${tr(LABEL, lang)}: ${localeOf(lang).name}`}
        title={tr(LABEL, lang)}
        className={`flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 backdrop-blur-md transition pointer-coarse:h-11 pointer-coarse:w-11 ${
          open ? "bg-slate-900/90 ring-white/25" : "bg-slate-950/70 ring-white/10 hover:bg-slate-900/80"
        }`}
      >
        <Translate className="h-5 w-5" />
      </button>

      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={tr(LABEL, lang)}
          onKeyDown={onListKey}
          className="absolute right-0 top-full z-40 mt-2 flex min-w-44 flex-col gap-0.5 rounded-2xl bg-slate-950/85 p-1.5 shadow-xl shadow-black/30 ring-1 ring-white/10 backdrop-blur-md"
        >
          <li className="px-3 pb-1 pt-1.5 text-xs font-medium text-slate-400" aria-hidden>
            {tr(LABEL, lang)}
          </li>
          {ENABLED_LOCALES.map((l) => {
            const active = l.id === lang;
            return (
              <li key={l.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  lang={l.html}
                  onClick={() => pick(l.id)}
                  className={`flex h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-lime-300/70 pointer-coarse:h-11 ${
                    active ? "bg-lime-300 text-slate-950" : "text-slate-200 hover:bg-white/10 hover:text-white focus-visible:bg-white/10"
                  }`}
                >
                  {l.name}
                  {active && <Check className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
