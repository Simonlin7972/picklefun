"use client";

import { useEffect, useLayoutEffect, useRef, type ComponentType } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { useApp, type ChapterId } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { BouncePanel } from "./BouncePanel";
import { CasesPanel } from "./CasesPanel";
import { GlossaryPanel } from "./GlossaryPanel";
import { Help } from "./Help";
import { KitchenPanel } from "./KitchenPanel";
import { Logo } from "./Logo";
import { MoreMenu } from "./MoreMenu";
import { ScenePicker } from "./ScenePicker";
import { ScorePanel } from "./ScorePanel";
import { ServePanel } from "./ServePanel";
import { altOf } from "./shared";
import { TourPanel } from "./TourPanel";

const PANEL: Record<ChapterId, ComponentType> = {
  tour: TourPanel,
  serve: ServePanel,
  bounce: BouncePanel,
  kitchen: KitchenPanel,
  score: ScorePanel,
  cases: CasesPanel,
  glossary: GlossaryPanel,
};

const COPY = {
  brandSub: { zh: "", en: "Pickleball starter simulator" },
  collapse: { zh: "收起", en: "Hide" },
  expand: { zh: "展開", en: "Show" },
  collapseLong: { zh: "收起說明", en: "Hide the panel" },
  expandLong: { zh: "展開說明", en: "Show the panel" },
} satisfies Record<string, Bilingual>;

function TopBar() {
  const lang = useApp((s) => s.lang);
  return (
    <header className="flex items-start justify-between gap-2 p-3 md:gap-3 md:p-4">
      <div className="pointer-events-auto flex shrink-0 items-center gap-2.5 rounded-2xl bg-slate-950/70 px-3 py-2.5 md:px-4 ring-1 ring-white/10 backdrop-blur-md">
        <Logo className="h-7 w-7 shrink-0" />
        <div>
          <p className="font-brand text-xl font-extrabold leading-none text-white">
            Pickle<span className="text-lime-300">Fun</span>
          </p>
          {/* In Chinese the name alone says it; English gets a line saying what the site is. */}
          {COPY.brandSub[lang] && <p className="whitespace-nowrap text-xs text-slate-300">{COPY.brandSub[lang]}</p>}
        </div>
      </div>
      <div className="pointer-events-auto flex items-center justify-end gap-1.5 md:gap-2">
        <ScenePicker />
        <MoreMenu />
      </div>
    </header>
  );
}

/** Folds the lesson panel away to show the whole court, or brings it back. */
function PanelToggle({ onToggle, className = "" }: { onToggle: () => void; className?: string }) {
  const lang = useApp((s) => s.lang);
  const open = useApp((s) => s.panelOpen);
  // The panel sits on the left of a wide screen and at the bottom of a phone, so the arrow points where it goes.
  const arrow = open ? "md:rotate-90" : "rotate-180 md:-rotate-90";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={(open ? COPY.collapseLong : COPY.expandLong)[lang]}
      title={(open ? COPY.collapseLong : COPY.expandLong)[lang]}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white/10 pl-3 pr-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/20 hover:text-white ${className}`}
    >
      {(open ? COPY.collapse : COPY.expand)[lang]}
      <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${arrow}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}

function ChapterTabs() {
  const lang = useApp((s) => s.lang);
  const chapter = useApp((s) => s.chapter);
  const setChapter = useApp((s) => s.setChapter);
  const current = useRef<HTMLButtonElement>(null);

  // On a phone the tabs are one scrolling row, so keep the current one in view.
  useEffect(() => {
    current.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [chapter]);

  return (
    <nav className="flex shrink-0 gap-1 overflow-x-auto rounded-xl bg-white/5 p-1 md:grid md:grid-cols-4 md:overflow-visible">
      {CHAPTERS.map((c, i) => {
        const active = c.id === chapter;
        return (
          <button
            key={c.id}
            ref={active ? current : undefined}
            type="button"
            onClick={() => setChapter(c.id)}
            aria-current={active ? "page" : undefined}
            className={`flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition md:px-1 ${
              active ? "bg-lime-300 text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="text-xs tabular-nums opacity-70">{i + 1}</span>
            {c.short[lang]}
          </button>
        );
      })}
    </nav>
  );
}

export function Hud() {
  const lang = useApp((s) => s.lang);
  const chapter = useApp((s) => s.chapter);
  const meta = CHAPTERS.find((c) => c.id === chapter)!;
  const Panel = PANEL[chapter];
  const open = useApp((s) => s.panelOpen);
  const togglePanel = useApp((s) => s.togglePanel);
  const panel = useRef<HTMLElement>(null);
  // The panel's box just before it folds or unfolds, so the change can grow or shrink out of it.
  const from = useRef<DOMRect | null>(null);
  const toggle = () => {
    from.current = panel.current?.getBoundingClientRect() ?? null;
    togglePanel();
  };

  // The new layout is already in place here; resize the box from the old size to the new one.
  // Its anchored corner (top left on a wide screen, bottom left on a phone) stays put, so it folds into that corner.
  useLayoutEffect(() => {
    const el = panel.current;
    const a = from.current;
    from.current = null;
    if (!el || !a || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = el.getBoundingClientRect();
    const overflow = el.style.overflow;
    el.style.overflow = "hidden";
    const box = el.animate(
      [
        { width: `${a.width}px`, height: `${a.height}px` },
        { width: `${b.width}px`, height: `${b.height}px` },
      ],
      { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    box.onfinish = box.oncancel = () => {
      el.style.overflow = overflow;
    };
    // The contents fade in once the box has room for them.
    for (const child of Array.from(el.children)) {
      child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: open ? 140 : 80, easing: "ease-out", fill: "backwards" });
    }
  }, [open]);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col">
      <TopBar />
      <div className="mt-auto p-3 md:mt-0 md:min-h-0 md:flex-1 md:p-4 md:pt-0">
        {/* On a phone it sits just above the panel; a wide screen has it in the bottom right corner. */}
        <Help className="mb-2 ml-auto w-fit md:absolute md:bottom-4 md:right-4 md:mb-0" />
        <section
          ref={panel}
          className={`pointer-events-auto flex flex-col overflow-y-auto rounded-2xl bg-slate-950/75 ring-1 ring-white/10 backdrop-blur-md md:max-h-full ${
            open ? "max-h-[46dvh] gap-3 p-4 md:w-[340px]" : "w-fit max-w-full gap-0 py-2 pl-4 pr-2"
          }`}
        >
          {/* Folded, everything but the title stays mounted and hidden, so a chapter keeps its place. */}
          <div className={open ? "contents" : "hidden"}>
            <ChapterTabs />
          </div>
          <div className="flex items-center justify-between gap-3">
            <h1 className={`min-w-0 font-bold leading-tight text-white ${open ? "text-xl md:text-2xl" : "text-base"}`}>
              {meta.title[lang]}
              {/* Folded, the other language goes on its own line under the title. */}
              {altOf(lang, meta.title) && (
                <span className={`text-sm font-normal text-slate-400 ${open ? "ml-2" : "block truncate text-xs leading-snug"}`}>{altOf(lang, meta.title)}</span>
              )}
            </h1>
            {open ? (
              // On a phone the fold button sits by the title; wide screens get it at the bottom of the panel.
              <PanelToggle onToggle={toggle} className="md:hidden" />
            ) : (
              <PanelToggle onToggle={toggle} />
            )}
          </div>
          <div className={open ? "flex flex-col gap-3" : "hidden"}>
            <Panel />
          </div>
          {open && (
            <div className="hidden justify-end md:flex">
              <PanelToggle onToggle={toggle} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
