"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { SCENE_LIST, SCENES, type SceneId } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ChevronDown, Check } from "./icons";
import { focusForKeys, useFold } from "./primitives";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const LABEL: Bilingual = { zh: "場景", en: "Location", ja: "場所", vi: "Địa điểm", es: "Lugar" };

function Chevron({ open }: { open: boolean }) {
  return <ChevronDown className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform ${open ? "rotate-180" : ""}`} />;
}

/** The location menu: a pill like the other top-bar controls, opening a list of courts. */
export function ScenePicker() {
  const lang = useLang();
  const scene = useApp((s) => s.scene);
  const setScene = useApp((s) => s.setScene);
  const [open, setOpen] = useState(false);
  const fold = useFold(open);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const options = () => Array.from(list.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? []);

  // Open on the current location for the keyboard; close on a click anywhere else.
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

  const pick = (next: SceneId) => {
    setScene(next);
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
        aria-label={`${tr(LABEL, lang)}: ${tr(SCENES[scene].name, lang)}`}
        className={`flex h-10 items-center gap-2 rounded-full pl-4 pr-3 text-sm font-medium text-ink ring-1 backdrop-blur-md transition pointer-coarse:h-11 ${
          open ? "bg-glass-hover ring-hairline-strong" : "bg-glass ring-hairline hover:bg-glass-hover"
        }`}
      >
        <span className="whitespace-nowrap">{tr(SCENES[scene].name, lang)}</span>
        <Chevron open={open} />
      </button>

      {fold.shown && (
        <ul
          ref={list}
          inert={fold.closing}
          onAnimationEnd={fold.onAnimationEnd}
          id={`${id}-list`}
          role="listbox"
          aria-label={tr(LABEL, lang)}
          onKeyDown={onListKey}
          className={`${fold.fold} absolute right-0 top-full z-40 mt-2 origin-top-right flex min-w-48 flex-col gap-0.5 rounded-2xl bg-glass-popover p-1.5 shadow-xl shadow-black/30 ring-1 ring-hairline backdrop-blur-md`}
        >
          <li className="px-3 pb-1 pt-1.5 text-xs font-medium text-ink-caption" aria-hidden>
            {tr(LABEL, lang)}
          </li>
          {SCENE_LIST.map((s) => {
            const active = s.id === scene;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => pick(s.id)}
                  className={`flex h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-accent/70 pointer-coarse:h-11 ${
                    active ? "bg-accent text-on-accent" : "text-ink-body hover:bg-fill-strong hover:text-ink focus-visible:bg-fill-strong"
                  }`}
                >
                  {tr(s.name, lang)}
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
