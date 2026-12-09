"use client";

import { useEffect, useLayoutEffect, useRef, type ComponentType } from "react";
import { CHAPTERS, LESSONS } from "@/lib/chapters";
import { useProgress } from "@/lib/progress";
import { useApp, type ChapterId } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { BouncePanel } from "./BouncePanel";
import { CasesPanel } from "./CasesPanel";
import { GlossaryPanel } from "./GlossaryPanel";
import { Help } from "./Help";
import { KitchenPanel } from "./KitchenPanel";
import { Logo } from "./Logo";
import { MoreMenu } from "./MoreMenu";
import { QuizPanel } from "./QuizPanel";
import { ScenePicker } from "./ScenePicker";
import { ScoreBanner } from "./ScoreBanner";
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
  quiz: QuizPanel,
};

const COPY = {
  brandSub: { zh: "", en: "Pickleball starter simulator" },
  collapse: { zh: "收起", en: "Hide" },
  expand: { zh: "展開", en: "Show" },
  collapseLong: { zh: "收起說明", en: "Hide the panel" },
  expandLong: { zh: "展開說明", en: "Show the panel" },
  progress: { zh: "學習進度", en: "Progress" },
  allDone: { zh: "7 章都看完了，去「練習」試試身手！", en: "All lessons done. Try the practice!" },
  doneMark: { zh: "已看完", en: "done" },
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
  const done = useProgress((s) => s.done);
  const current = useRef<HTMLButtonElement>(null);

  // On a phone the tabs are one scrolling row, so keep the current one in view.
  useEffect(() => {
    current.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [chapter]);

  return (
    <nav className="flex shrink-0 gap-1 overflow-x-auto rounded-xl bg-white/5 p-1 md:grid md:grid-cols-4 md:overflow-visible">
      {CHAPTERS.map((c, i) => {
        const active = c.id === chapter;
        const seen = done.includes(c.id);
        return (
          <button
            key={c.id}
            ref={active ? current : undefined}
            type="button"
            onClick={() => setChapter(c.id)}
            aria-current={active ? "page" : undefined}
            aria-label={seen ? `${c.short[lang]} (${COPY.doneMark[lang]})` : undefined}
            className={`flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition md:px-1 ${
              active ? "bg-lime-300 text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {/* A finished chapter trades its number for a tick. */}
            {seen ? (
              <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${active ? "" : "text-lime-300"}`} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            ) : (
              <span className="text-xs tabular-nums opacity-70">{i + 1}</span>
            )}
            {c.short[lang]}
          </button>
        );
      })}
    </nav>
  );
}

/** How many lesson chapters are done, as a count and a bar. */
function ProgressBar() {
  const lang = useApp((s) => s.lang);
  const done = useProgress((s) => s.done.length);
  const total = LESSONS.length;
  if (done === total) return <p className="text-xs font-medium text-lime-300">{COPY.allDone[lang]}</p>;
  return (
    <div className="flex items-center gap-2 text-xs text-slate-400">
      <span className="shrink-0">{COPY.progress[lang]}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={COPY.progress[lang]}>
        <div className="h-full rounded-full bg-lime-300 transition-all duration-500" style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <span className="shrink-0 tabular-nums">
        {done}/{total}
      </span>
    </div>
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
      <ScoreBanner />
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
            <ProgressBar />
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
