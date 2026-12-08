"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";

const SEEN_KEY = "picklefun.hintSeen";

const COPY = {
  open: { zh: "操作說明", en: "How to get around" },
  title: { zh: "怎麼看球場", en: "Getting around" },
  dragMouse: { zh: "拖曳：轉視角", en: "Drag to turn the view" },
  dragTouch: { zh: "單指拖曳：轉視角", en: "Drag with one finger to turn" },
  zoomMouse: { zh: "滾輪：縮放", en: "Scroll to zoom" },
  zoomTouch: { zh: "雙指開合：縮放", en: "Pinch to zoom" },
  tapMouse: { zh: "點場地的區域：看說明", en: "Click a part of the court to learn about it" },
  tapTouch: { zh: "點場地的區域：看說明", en: "Tap a part of the court to learn about it" },
  keys: { zh: "← →：換章　空白鍵：播放／暫停", en: "← → change chapter · Space plays or pauses" },
  ok: { zh: "知道了", en: "Got it" },
} satisfies Record<string, Bilingual>;

const ICONS = {
  drag: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  zoom: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5M11 8v6M8 11h6",
  tap: "M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4.5 15a1.5 1.5 0 0 1 2.4-1.8L9 15",
  keys: "M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-lime-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const subscribeNothing = () => () => {};
const coarse = () => matchMedia("(pointer: coarse)").matches;

function readSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

/**
 * The ? button at the bottom right, and the card it opens on how to move around the court.
 * Until a visitor has opened it once, a dot on the button points it out.
 */
export function Help({ className = "" }: { className?: string }) {
  const lang = useApp((s) => s.lang);
  const chapter = useApp((s) => s.chapter);
  const touch = useSyncExternalStore(subscribeNothing, coarse, () => false);
  // Read on the client only, so the server-rendered page and the first render agree.
  const storedSeen = useSyncExternalStore(subscribeNothing, readSeen, () => true);
  const [opened, setOpened] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  const toggle = () => {
    setOpen((o) => !o);
    if (!opened) {
      setOpened(true);
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Storage blocked: the dot just comes back next visit.
      }
    }
  };

  // Close on Escape or a click anywhere else.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Parts of the court can be clicked in the tour and the glossary.
  const rows: [string, Bilingual][] = [
    [ICONS.drag, touch ? COPY.dragTouch : COPY.dragMouse],
    [ICONS.zoom, touch ? COPY.zoomTouch : COPY.zoomMouse],
    ...(chapter === "tour" || chapter === "glossary" ? [[ICONS.tap, touch ? COPY.tapTouch : COPY.tapMouse] as [string, Bilingual]] : []),
    ...(touch ? [] : [[ICONS.keys, COPY.keys] as [string, Bilingual]]),
  ];

  return (
    <div ref={root} className={`pointer-events-auto relative ${className}`}>
      {open && (
        <div
          id={`${id}-card`}
          role="dialog"
          aria-labelledby={`${id}-title`}
          className="hint-in absolute bottom-full right-0 mb-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl bg-slate-950/90 p-4 text-white shadow-xl shadow-black/30 ring-1 ring-white/10 backdrop-blur-md"
        >
          <p id={`${id}-title`} className="text-base font-bold">
            {COPY.title[lang]}
          </p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {rows.map(([icon, text]) => (
              <li key={icon} className="flex items-center gap-3 text-sm text-slate-200">
                <Icon d={icon} />
                {text[lang]}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                button.current?.focus();
              }}
              className="h-9 rounded-full bg-lime-300 px-4 text-sm font-semibold text-slate-950 transition hover:bg-lime-200"
            >
              {COPY.ok[lang]}
            </button>
          </div>
        </div>
      )}
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={open ? `${id}-card` : undefined}
        aria-label={COPY.open[lang]}
        title={COPY.open[lang]}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-white ring-1 backdrop-blur-md transition ${
          open ? "bg-slate-900/90 ring-white/25" : "bg-slate-950/70 ring-white/10 hover:bg-slate-900/80"
        }`}
      >
        ?
        {!storedSeen && !opened && (
          <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-lime-300 ring-2 ring-slate-950" aria-hidden />
        )}
      </button>
    </div>
  );
}
