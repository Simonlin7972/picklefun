"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { SCENE_LIST, SCENES, type SceneId } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";

const LABEL: Bilingual = { zh: "場景", en: "Location" };

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 shrink-0 text-slate-300 transition-transform ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The location menu: a pill like the other top-bar controls, opening a list of courts. */
export function ScenePicker() {
  const lang = useApp((s) => s.lang);
  const scene = useApp((s) => s.scene);
  const setScene = useApp((s) => s.setScene);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const options = () => Array.from(list.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? []);

  // Open on the current location; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    options()
      .find((o) => o.getAttribute("aria-selected") === "true")
      ?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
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
        aria-label={`${LABEL[lang]}: ${SCENES[scene].name[lang]}`}
        className={`flex h-10 items-center gap-2 rounded-full pl-4 pr-3 text-sm font-medium text-white ring-1 backdrop-blur-md transition ${
          open ? "bg-slate-900/90 ring-white/25" : "bg-slate-950/70 ring-white/10 hover:bg-slate-900/80"
        }`}
      >
        <span className="whitespace-nowrap">{SCENES[scene].name[lang]}</span>
        <Chevron open={open} />
      </button>

      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={LABEL[lang]}
          onKeyDown={onListKey}
          className="absolute right-0 top-full z-40 mt-2 flex min-w-48 flex-col gap-0.5 rounded-2xl bg-slate-950/85 p-1.5 shadow-xl shadow-black/30 ring-1 ring-white/10 backdrop-blur-md"
        >
          <li className="px-3 pb-1 pt-1.5 text-xs font-medium text-slate-400" aria-hidden>
            {LABEL[lang]}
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
                  className={`flex h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-lime-300/70 ${
                    active ? "bg-lime-300 text-slate-950" : "text-slate-200 hover:bg-white/10 hover:text-white focus-visible:bg-white/10"
                  }`}
                >
                  {s.name[lang]}
                  {active && <Check />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
