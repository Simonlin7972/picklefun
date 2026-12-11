"use client";

import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { CHAPTERS, LESSONS } from "@/lib/chapters";
import { useProgress } from "@/lib/progress";
import { SCENE_LIST } from "@/lib/scenes";
import { SHEETS, useSheet, type Sheet } from "@/lib/sheet";
import { useApp, type ChapterId } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { BouncePanel } from "./BouncePanel";
import { ChapterArticle } from "./ChapterArticle";
import { CasesPanel } from "./CasesPanel";
import { CourtCoach } from "./CourtCoach";
import { Help } from "./Help";
import { KitchenPanel } from "./KitchenPanel";
import { PositionPanel } from "./PositionPanel";
import { StrokesPanel } from "./StrokesPanel";
import { ServiceSwitcher } from "./ServiceSwitcher";
import { LanguagePicker } from "./LanguagePicker";
import { MoreMenu, type MenuSheet } from "./MoreMenu";
import { NextChapter } from "./NextChapter";
import { QuizPanel } from "./QuizPanel";
import { ScenePicker } from "./ScenePicker";
import { ScoreBanner } from "./ScoreBanner";
import { ScorePanel } from "./ScorePanel";
import { ServePanel } from "./ServePanel";
import { altOf, useLayout } from "./shared";
import { TourPanel } from "./TourPanel";
import { Welcome } from "./Welcome";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "./icons";
import { CloseButton, focusForKeys } from "./primitives";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const PANEL: Record<ChapterId, ComponentType> = {
  tour: TourPanel,
  serve: ServePanel,
  bounce: BouncePanel,
  kitchen: KitchenPanel,
  strokes: StrokesPanel,
  position: PositionPanel,
  score: ScorePanel,
  cases: CasesPanel,
  quiz: QuizPanel,
};

const COPY = {
  collapse: { zh: "收起", en: "Hide", ja: "たたむ", vi: "Thu gọn", es: "Ocultar" },
  collapseLong: { zh: "收起說明", en: "Hide the panel", ja: "説明をたたむ", vi: "Thu gọn phần giải thích", es: "Ocultar el panel" },
  expandLong: { zh: "展開說明", en: "Show the panel", ja: "説明を開く", vi: "Mở phần giải thích", es: "Mostrar el panel" },
  progress: { zh: "學習進度", en: "Progress", ja: "学習の進捗", vi: "Tiến độ học", es: "Progreso" },
  allDone: {
    zh: "{n} 章都看完了，去「練習」試試身手！",
    en: "All lessons done. Try the practice!",
    ja: "全{n}章を見終わりました。「練習」で腕試しをしましょう！",
    vi: "Bạn đã xem hết {n} chương, sang phần “Luyện tập” thử sức nhé!",
    es: "Ya viste los {n} capítulos. ¡Ponte a prueba en “Práctica”!",
  },
  doneMark: { zh: "已看完", en: "done", ja: "完了", vi: "đã xem", es: "visto" },
  chapters: { zh: "章節", en: "Chapters", ja: "章", vi: "Chương", es: "Capítulos" },
  more: { zh: "更多選項", en: "More options", ja: "その他のオプション", vi: "Thêm tùy chọn", es: "Más opciones" },
  chapterList: { zh: "選擇章節", en: "Choose a chapter", ja: "章を選ぶ", vi: "Chọn chương", es: "Elige un capítulo" },
  prevChapter: { zh: "上一章", en: "Previous chapter", ja: "前の章", vi: "Chương trước", es: "Capítulo anterior" },
  nextChapter: { zh: "下一章", en: "Next chapter", ja: "次の章", vi: "Chương sau", es: "Capítulo siguiente" },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar" },
  back: { zh: "返回", en: "Back", ja: "戻る", vi: "Quay lại", es: "Volver" },
  scenes: { zh: "場景", en: "Location", ja: "場所", vi: "Địa điểm", es: "Lugar" },
  pullUp: { zh: "展開說明", en: "Show more of the lesson", ja: "説明を広げる", vi: "Mở rộng phần giải thích", es: "Ver más de la lección" },
  pullDown: { zh: "收起說明", en: "Show less of the lesson", ja: "説明をたたむ", vi: "Thu gọn phần giải thích", es: "Ver menos de la lección" },
} satisfies Record<string, Bilingual>;

function TopBar({ menu, fold, onSwitcher }: { menu?: MenuSheet; fold?: ReactNode; onSwitcher?: (open: boolean) => void }) {
  return (
    <header className="flex items-start justify-between gap-2 px-edge pb-3 pt-edge md:gap-3 md:pb-2 side:absolute side:inset-x-0 side:top-0">
      {/* With the panel open on a wide screen, its fold button sits up here beside the brand, over the panel's right edge (the panel is 340px wide), so it stays in sight however far the panel scrolls. */}
      <div className={`flex items-center justify-between gap-3 ${fold ? "md:w-[340px]" : ""}`}>
      {/* The brand, which also switches between PickleFun's services. On its side a phone has it in the top-left corner, over the lesson's column. */}
      <ServiceSwitcher current="learn" onOpenChange={onSwitcher} className="pointer-events-auto relative shrink-0" />
      {/* With a mouse the panel's edge handle folds it instead. */}
      {fold && <div className="pointer-events-auto pointer-fine:hidden">{fold}</div>}
      </div>
      <div className="pointer-events-auto flex items-center justify-end gap-1.5 md:gap-2">
        {/* On a phone the locations are inside the ⋯ menu, and the menu opens in the sheet. */}
        <div className="hidden md:block">
          <ScenePicker />
        </div>
        <LanguagePicker />
        <MoreMenu sheet={menu} />
      </div>
    </header>
  );
}

/** Folds the lesson panel away to show the whole court, or brings it back. */
function PanelToggle({ onToggle, className = "" }: { onToggle: () => void; className?: string }) {
  const lang = useLang();
  const open = useApp((s) => s.panelOpen);
  // The panel sits on the left of a wide screen and at the bottom of a phone, so the arrow points where it goes.
  const arrow = open ? "md:rotate-90" : "rotate-180 md:-rotate-90";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={tr(open ? COPY.collapseLong : COPY.expandLong, lang)}
      title={tr(open ? COPY.collapseLong : COPY.expandLong, lang)}
      // Folded, the arrow alone says it opens; the label stays for screen readers and the tooltip.
      className={`flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-fill-strong text-sm font-medium text-ink-body transition hover:bg-fill-hover hover:text-ink pointer-coarse:h-11 ${
        open ? "pl-3 pr-2.5" : "w-9 pointer-coarse:w-11"
      } ${className}`}
    >
      {open && tr(COPY.collapse, lang)}
      <ChevronDown className={`h-4 w-4 transition-transform ${arrow}`} />
    </button>
  );
}

/**
 * With a mouse, the open panel folds from a handle on its right edge: a short faint bar that,
 * under the pointer or the keyboard's focus, grows into a small pill with an arrow. The whole
 * height of the edge, 16px wide, takes the click. A touch screen has no hover to find it with,
 * so there the button in the top bar stays.
 */
function EdgeFold({ onToggle }: { onToggle: () => void }) {
  const lang = useLang();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded
      aria-label={tr(COPY.collapseLong, lang)}
      title={tr(COPY.collapseLong, lang)}
      className="group/fold pointer-events-auto absolute inset-y-0 left-full hidden w-4 outline-none pointer-fine:block"
    >
      <span
        className="absolute left-1.5 top-1/2 flex h-10 w-1 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-white/25 text-transparent transition-all duration-150 ease-out motion-reduce:transition-none group-hover/fold:h-8 group-hover/fold:w-6 group-hover/fold:bg-glass-popover group-hover/fold:text-ink-strong group-hover/fold:ring-1 group-hover/fold:ring-hairline-strong group-focus-visible/fold:h-8 group-focus-visible/fold:w-6 group-focus-visible/fold:bg-glass-popover group-focus-visible/fold:text-ink-strong group-focus-visible/fold:ring-2 group-focus-visible/fold:ring-accent/70"
      >
        <ChevronLeft className="h-4 w-4 shrink-0" />
      </span>
    </button>
  );
}

function ChapterTabs() {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const setChapter = useApp((s) => s.setChapter);
  const done = useProgress((s) => s.done);

  return (
    <nav className="grid shrink-0 grid-cols-3 gap-1 rounded-xl bg-fill p-1">
      {CHAPTERS.map((c, i) => {
        const active = c.id === chapter;
        const seen = done.includes(c.id);
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setChapter(c.id)}
            aria-current={active ? "page" : undefined}
            aria-label={seen ? `${tr(c.short, lang)} (${tr(COPY.doneMark, lang)})` : undefined}
            className={`flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-sm font-medium transition pointer-coarse:h-11 ${
              active ? "bg-accent text-on-accent" : "text-ink-secondary hover:bg-fill-strong hover:text-ink"
            }`}
          >
            {/* A finished chapter trades its number for a tick. */}
            {seen ? (
              <Check className={`h-3.5 w-3.5 ${active ? "" : "text-accent"}`} />
            ) : (
              <span className="text-xs tabular-nums opacity-70">{i + 1}</span>
            )}
            {tr(c.short, lang)}
          </button>
        );
      })}
    </nav>
  );
}

/** How many lesson chapters are done, as a count and a bar. */
function ProgressBar() {
  const lang = useLang();
  const done = useProgress((s) => s.done.length);
  const total = LESSONS.length;
  if (done === total) return <p className="text-xs font-medium text-accent">{tr(COPY.allDone, lang).replace("{n}", String(total))}</p>;
  return (
    <div className="flex items-center gap-2 text-xs text-ink-caption">
      <span className="shrink-0">{tr(COPY.progress, lang)}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-fill-strong" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={tr(COPY.progress, lang)}>
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <span className="shrink-0 tabular-nums">
        {done}/{total}
      </span>
    </div>
  );
}

/**
 * The top of the sheet on a phone: step to the chapter before or after, or tap the title for
 * the whole list. It stays in view however far the sheet is pulled up.
 */
function ChapterNav({ onList }: { onList: () => void }) {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const setChapter = useApp((s) => s.setChapter);
  const at = CHAPTERS.findIndex((c) => c.id === chapter);
  const arrow =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-body transition hover:bg-fill-strong hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";
  const go = (step: number) => {
    const next = CHAPTERS[at + step];
    if (next) setChapter(next.id);
  };
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label={tr(COPY.prevChapter, lang)} className={arrow}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <h1 className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onList}
          aria-expanded={false}
          aria-label={`${tr(CHAPTERS[at].title, lang)}, ${at + 1}/${CHAPTERS.length}. ${tr(COPY.chapterList, lang)}`}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl px-2 transition hover:bg-fill-strong"
        >
          <span className="truncate text-lg font-bold leading-tight text-ink">{tr(CHAPTERS[at].title, lang)}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-caption" />
        </button>
      </h1>
      <button type="button" onClick={() => go(1)} disabled={at === CHAPTERS.length - 1} aria-label={tr(COPY.nextChapter, lang)} className={arrow}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

/** A phone's sheet has no room for the progress bar, so a hairline under the chapter title stands in for it. */
function ProgressLine() {
  const lang = useLang();
  const done = useProgress((s) => s.done.length);
  const total = LESSONS.length;
  return (
    <div
      className="mx-3 mt-1 h-0.5 overflow-hidden rounded-full bg-fill-strong"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-label={tr(COPY.progress, lang)}
    >
      <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  );
}

/**
 * The top of the sheet while it shows the chapters or the menu: what is showing, and the way back
 * to the lesson. A page opened from the menu also has a way back to the menu.
 */
function SheetHead({ title, onClose, onBack }: { title: string; onClose: () => void; onBack?: () => void }) {
  const lang = useLang();
  return (
    <div className={`flex items-center gap-1 ${onBack ? "" : "pl-2.5"}`}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label={tr(COPY.back, lang)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-body transition hover:bg-fill-strong hover:text-ink"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <h2 className="min-w-0 flex-1 truncate text-lg font-bold leading-tight text-ink">{title}</h2>
      <CloseButton label={tr(COPY.close, lang)} onClick={onClose} />
    </div>
  );
}

/** Every chapter with its progress. On a phone it takes the lesson's place in the sheet when the title is tapped. */
function ChapterListBody({ onPick }: { onPick: (id: ChapterId) => void }) {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const done = useProgress((s) => s.done);
  return (
    <div className="flex flex-col gap-3">
      <ProgressBar />
      {/* On its side a phone has the width for two columns, which saves scrolling through the rows. */}
      <ol className="flex flex-col gap-1 side:grid side:grid-flow-col side:grid-cols-2 side:grid-rows-5">
        {CHAPTERS.map((c, i) => {
          const active = c.id === chapter;
          const seen = done.includes(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onPick(c.id)}
                aria-current={active ? "page" : undefined}
                className={`flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left transition ${
                  active ? "bg-accent text-on-accent" : "text-ink hover:bg-fill-strong"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                    active ? "bg-slate-950/15" : seen ? "bg-accent/20 text-accent" : "bg-fill-strong text-ink-secondary"
                  }`}
                >
                  {seen ? <Check className="h-3.5 w-3.5" role="img" aria-label={tr(COPY.doneMark, lang)} /> : i + 1}
                </span>
                <span className="text-base font-semibold">{tr(c.title, lang)}</span>
                {altOf(lang, c.title) && <span className={`truncate text-xs pointer-coarse:hidden ${active ? "text-slate-700" : "text-ink-caption"}`}>{altOf(lang, c.title)}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The locations, as the menu's second page on a phone. Picking one goes back to the lesson to show it. */
function SceneListBody({ onPick }: { onPick: (scene: (typeof SCENE_LIST)[number]["id"]) => void }) {
  const lang = useLang();
  const scene = useApp((s) => s.scene);
  return (
    <ol className="flex flex-col gap-1 side:grid side:grid-flow-col side:grid-cols-2 side:grid-rows-3">
      {SCENE_LIST.map((s) => {
        const active = s.id === scene;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onPick(s.id)}
              aria-current={active ? "true" : undefined}
              className={`flex h-12 w-full items-center justify-between gap-3 rounded-xl px-3 text-left transition ${
                active ? "bg-accent text-on-accent" : "text-ink hover:bg-fill-strong"
              }`}
            >
              <span className="flex min-w-0 items-baseline gap-2">
                <span className="text-base font-semibold whitespace-nowrap">{tr(s.name, lang)}</span>
                {altOf(lang, s.name) && <span className={`truncate text-xs pointer-coarse:hidden ${active ? "text-slate-700" : "text-ink-caption"}`}>{altOf(lang, s.name)}</span>}
              </span>
              {active && <Check className="h-4 w-4 shrink-0" />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** How tall the sheet stands at each stop. The first is as tall as its controls, up to a limit. */
/** The lesson's card: the panel on a wide screen, the box under the handle on a phone. */
const CARD = "rounded-2xl bg-glass-sheet ring-1 ring-hairline backdrop-blur-md";

const SHEET_SIZE: Record<Sheet, string> = {
  peek: "max-h-[45dvh]",
  half: "h-[50dvh] max-h-full",
  full: "h-full",
};

/**
 * A phone on its side has no height for three stops. Its lesson is a column in the bottom
 * left corner that is either as tall as the controls or as tall as the screen.
 */
const COLUMN_SIZE: Record<Sheet, string> = { peek: "max-h-full", half: "h-full", full: "h-full" };

/** What a phone's sheet is showing: the lesson, the list of chapters, the ⋯ menu, or the menu's page of locations. */
type View = "lesson" | "list" | "menu" | "scenes";

/** The parts of the sheet that fade out and back in when it changes what it shows. */
const FADING = "[data-fade]";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A drag has to travel this far before it counts, so a tap on the header stays a tap. */
const DRAG_START = 8;
/** A drag this long moves the sheet one stop even if it is let go nearer the stop it came from. */
const DRAG_COMMIT = 48;

export function Hud() {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const meta = CHAPTERS.find((c) => c.id === chapter)!;
  const Panel = PANEL[chapter];
  const open = useApp((s) => s.panelOpen);
  const togglePanel = useApp((s) => s.togglePanel);
  const layout = useLayout();
  // A phone, either way up: the lesson is a sheet under its chapter bar, pulled up for more.
  const phone = layout !== "desk";
  // On its side the sheet is a column beside the court.
  const column = layout === "side";
  const sheet = useSheet((s) => s.at);
  const setSheet = useSheet((s) => s.set);
  const setChapter = useApp((s) => s.setChapter);
  const setScene = useApp((s) => s.setScene);
  const [wanted, setWanted] = useState<View>("lesson");
  // Only a phone's sheet shows anything but the lesson; a wide screen has tabs for the chapters and a popup for the menu.
  const view: View = phone ? wanted : "lesson";
  const away = view !== "lesson";
  // Where the ⋯ menu puts its rows. It is always in the sheet, so the rows arrive in the same pass that shows them.
  const [menuSlot, setMenuSlot] = useState<HTMLDivElement | null>(null);
  const panel = useRef<HTMLElement>(null);
  // The fades that are clearing the sheet before it changes what it shows.
  const fading = useRef<Animation[]>([]);
  // The panel's box just before it changes size, so the change can grow or shrink out of it.
  const from = useRef<DOMRect | null>(null);
  const toggle = () => {
    from.current = panel.current?.getBoundingClientRect() ?? null;
    togglePanel();
  };
  // The service menu hangs over the panel, so the panel folds away while it is open, as the fold
  // button would fold it, and comes back when it closes if it was open to begin with.
  const foldedForMenu = useRef(false);
  const onSwitcher = (menuOpen: boolean) => {
    const panelOpen = useApp.getState().panelOpen;
    if (menuOpen) {
      foldedForMenu.current = panelOpen;
      if (panelOpen) toggle();
    } else if (foldedForMenu.current) {
      foldedForMenu.current = false;
      if (!panelOpen) toggle();
    }
  };

  // Resizes the box from its old size to the one now in place. Its anchored corner (top left
  // on a wide screen, the bottom on a phone) stays put, so it grows out of that corner.
  const settle = useCallback((fadeDelay: number | null) => {
    const el = panel.current;
    const a = from.current;
    from.current = null;
    if (!el || !a || reducedMotion()) return;
    const b = el.getBoundingClientRect();
    const overflow = el.style.overflow;
    el.style.overflow = "hidden";
    const box = el.animate(
      [
        { width: `${a.width}px`, height: `${a.height}px`, maxHeight: "none" },
        { width: `${b.width}px`, height: `${b.height}px`, maxHeight: "none" },
      ],
      { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    box.onfinish = box.oncancel = () => {
      el.style.overflow = overflow;
    };
    if (fadeDelay === null) return;
    // The contents fade in once the box has room for them.
    for (const child of Array.from(el.children)) {
      child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: fadeDelay, easing: "ease-out", fill: "backwards" });
    }
  }, []);

  // Swaps what the one sheet shows: what is showing fades out, the sheet changes size around
  // what comes next, and that fades in. A pick from a list (a chapter, a location) takes
  // effect while nothing is showing.
  const showView = (next: View, pick?: () => void) => {
    const el = panel.current;
    // A second tap while the sheet is already clearing would leave it cleared for good.
    if (next === view || fading.current.length) return;
    const swap = () => {
      from.current = el?.getBoundingClientRect() ?? null;
      pick?.();
      setWanted(next);
    };
    if (!el || reducedMotion()) return swap();
    fading.current = Array.from(el.querySelectorAll(FADING), (part) =>
      part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-in", fill: "forwards" }),
    );
    Promise.all(fading.current.map((fade) => fade.finished)).then(swap, swap);
  };

  // The new layout is already in place here.
  useLayoutEffect(() => settle(open ? 140 : 80), [open, settle]);
  // This one comes before the sheet's stops, so a chapter that also moves the sheet still fades in.
  useLayoutEffect(() => {
    for (const fade of fading.current) fade.cancel();
    fading.current = [];
    const el = panel.current;
    const changed = from.current !== null;
    settle(null);
    if (!el || !changed || reducedMotion()) return;
    for (const part of el.querySelectorAll(FADING)) {
      part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 120, easing: "ease-out", fill: "backwards" });
    }
  }, [view, settle]);
  useLayoutEffect(() => settle(null), [sheet, settle]);
  // The menu's own pages step back to the menu; anything else goes back to the lesson.
  const back = () => showView(view === "scenes" ? "menu" : "lesson");

  // The keyboard follows the swap: into a list at the chapter or location in use, and back to
  // whatever opened it. The menu looks after its own. Escape steps back, as it would from a dialog.
  const onEscape = useEffectEvent(back);
  const lastView = useRef<View>("lesson");
  useEffect(() => {
    const el = panel.current;
    const was = lastView.current;
    lastView.current = view;
    if (!el) return;
    if (view === "lesson") {
      if (was === "list") focusForKeys(el.querySelector<HTMLElement>("h1 button"));
      return;
    }
    if (view === "list" || view === "scenes") focusForKeys(el.querySelector<HTMLElement>("ol [aria-current]"));
    if (view === "menu" && was === "scenes") focusForKeys(el.querySelector<HTMLElement>("[data-scenes]"));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  // The camera keeps the court clear of the lesson, so it needs to know how much of the screen the lesson takes.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const measure = () => {
      // The chapter list and the menu are short visits over a dimmed court, so the camera stays where the lesson left it.
      if (el.dataset.view !== undefined) return;
      const box = el.getBoundingClientRect();
      useSheet.setState({ height: box.height, right: box.right });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);


  const moveSheet = (next: Sheet) => {
    from.current = panel.current?.getBoundingClientRect() ?? null;
    setSheet(next);
  };

  // Dragging the sheet's header resizes it under the finger; letting go settles on the nearest stop.
  // The drag is followed on the window, so it carries on when the finger leaves the header.
  const onDragStart = (down: ReactPointerEvent) => {
    const el = panel.current;
    if (!el) return;
    const startY = down.clientY;
    const startHeight = el.getBoundingClientRect().height;
    let active = false;

    const move = (e: PointerEvent) => {
      const dy = e.clientY - startY;
      if (!active) {
        // A small wobble is still a tap on one of the header's buttons.
        if (Math.abs(dy) < DRAG_START) return;
        active = true;
        // While it is being pulled the whole lesson shows, so there is something to uncover.
        if (el.dataset.sheet === "peek") el.dataset.sheet = "half";
        el.style.maxHeight = "100%";
      }
      el.style.height = `${Math.max(96, startHeight - dy)}px`;
    };

    const end = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (!active) return;
      // Letting go must not also press whatever is under the finger.
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);

      const at = useSheet.getState().at;
      const dy = e.clientY - startY;
      const now = el.getBoundingClientRect();
      const half = window.innerHeight * 0.5;
      const full = el.parentElement?.clientHeight ?? window.innerHeight;
      let next: Sheet = now.height > (half + full) / 2 ? "full" : now.height > half * 0.7 ? "half" : "peek";
      if (next === at && Math.abs(dy) > DRAG_COMMIT) {
        next = SHEETS[Math.min(SHEETS.length - 1, Math.max(0, SHEETS.indexOf(at) + (dy < 0 ? 1 : -1)))];
      }
      // A column has two sizes, so the direction of a pull that went far enough picks one.
      if (column) next = Math.abs(dy) > DRAG_COMMIT ? (dy < 0 ? "half" : "peek") : at;
      el.style.height = el.style.maxHeight = "";
      el.dataset.sheet = next;
      from.current = now;
      if (next === at) settle(null);
      else setSheet(next);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  // On a phone the lesson is always laid out; a wide screen can fold its panel down to the title.
  const shown = phone || open;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]">
      <TopBar
        menu={
          phone
            ? {
                // The menu stays open behind its page of locations, so it keeps its place for the way back.
                open: view === "menu" || view === "scenes",
                slot: menuSlot,
                show: (on) => showView(on ? "menu" : "lesson"),
                scenes: () => showView("scenes"),
              }
            : undefined
        }
        fold={!phone && open ? <PanelToggle onToggle={toggle} /> : undefined}
        onSwitcher={phone ? undefined : onSwitcher}
      />
      {/* On a phone the sheet shows the score itself, so the banner is for wide screens. */}
      <div className="hidden md:block">
        <ScoreBanner />
      </div>
      {/* While the sheet shows the chapters or the menu the court dims, and a tap on it goes back to the lesson. */}
      {phone && (
        <div
          aria-hidden
          onClick={() => showView("lesson")}
          className={`absolute inset-0 bg-scrim transition-opacity duration-200 ${away ? "pointer-events-auto opacity-100" : "opacity-0"}`}
        />
      )}
      <div className="flex min-h-0 flex-1 flex-col justify-end px-edge pb-edge md:block side:items-start side:pt-[calc(max(var(--edge),env(safe-area-inset-top))+3.25rem)]">
        <Help className="hidden md:absolute md:bottom-4 md:right-4 md:block" />
        {/* On a wide screen the panel and its edge handle share a box as tall as the panel, so the handle runs down its whole side. */}
        <div className={phone ? "contents" : "relative flex max-h-full w-fit flex-col"}>
        <section
          ref={panel}
          data-sheet={phone ? sheet : undefined}
          data-view={away ? view : undefined}
          className={`group/sheet pointer-events-auto relative flex flex-col ${
            phone
              ? `${
                  away
                    ? // The list or the menu is as tall as its rows; on its side the sheet widens for two columns, short of the ⋯ button in the corner.
                      column
                      ? "h-full w-[min(38rem,calc(100%-3.5rem))]"
                      : "max-h-full"
                    : column
                      ? `w-[min(20rem,46vw)] ${COLUMN_SIZE[sheet]}`
                      : SHEET_SIZE[sheet]
                }`
              : `${CARD} max-h-full min-h-0 overflow-y-auto ${open ? "w-[340px] gap-3 p-4" : "w-fit max-w-full gap-0 py-2 pl-4 pr-2"}`
          }`}
        >
          {/* On a phone the handle floats just above the card, over the court. */}
          {phone && (
            <button
              type="button"
              onPointerDown={away ? undefined : onDragStart}
              onClick={() => (away ? showView("lesson") : moveSheet(sheet === "peek" ? "half" : sheet === "half" ? "peek" : "half"))}
              aria-expanded={away ? undefined : sheet !== "peek"}
              aria-label={tr(away ? COPY.close : sheet === "peek" ? COPY.pullUp : COPY.pullDown, lang)}
              className="flex w-full shrink-0 touch-none justify-center pb-2 pt-2"
            >
              <span className="h-1 w-10 rounded-full bg-white/60 shadow-sm shadow-black/40" aria-hidden />
            </button>
          )}
          {/* The card itself on a phone; on a wider screen the section is the card, and this box steps aside. */}
          <div className={phone ? `${CARD} flex min-h-0 flex-1 flex-col overflow-hidden` : "contents"}>
          {phone ? (
            <div
              className="shrink-0 touch-none px-1.5 pb-1 pt-2"
              onPointerDown={away ? undefined : onDragStart}
            >
              <div data-fade>
                {away ? (
                  <SheetHead
                    title={tr(view === "menu" ? COPY.more : view === "scenes" ? COPY.scenes : COPY.chapters, lang)}
                    onClose={() => showView("lesson")}
                    onBack={view === "scenes" ? back : undefined}
                  />
                ) : (
                  <>
                    <ChapterNav onList={() => showView("list")} />
                    <ProgressLine />
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Folded, everything but the title stays mounted and hidden, so a chapter keeps its place. */}
              <div className={open ? "contents" : "hidden"}>
                <ChapterTabs />
                <ProgressBar />
              </div>
              <div className="flex items-center justify-between gap-3">
                <h1 className={`min-w-0 font-bold leading-tight text-ink ${open ? "text-2xl" : "text-base"}`}>
                  {/* The chapter's name in the reader's language only; the terms in English stay with the steps. */}
                  {tr(meta.title, lang)}
                </h1>
                {!open && <PanelToggle onToggle={toggle} />}
              </div>
            </>
          )}
          {/* The lesson keeps its place in the tree on any screen, so it keeps what was typed or picked in it. */}
          {/* On a phone it is a fixed-height column: its parts keep their size and it scrolls, rather than squashing buttons. */}
          <div
            data-fade
            className={
              !shown || away ? "hidden" : phone ? "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 pb-4 pt-1 *:shrink-0" : "flex flex-col gap-3"
            }
          >
            <Panel />
            <ChapterArticle />
            <NextChapter />
          </div>
          {view === "list" && (
            <div data-fade className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 pt-1">
              <ChapterListBody onPick={(id) => showView("lesson", () => setChapter(id))} />
            </div>
          )}
          {view === "scenes" && (
            <div data-fade className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 pt-1">
              <SceneListBody onPick={(id) => showView("lesson", () => setScene(id))} />
            </div>
          )}
          {/* The ⋯ menu fills this in from the top bar, where its button is. */}
          {phone && <div ref={setMenuSlot} data-fade className={view === "menu" ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 pt-1 side:pb-1" : "hidden"} />}
          </div>
        </section>
        {!phone && open && <EdgeFold onToggle={toggle} />}
        </div>
      </div>
      <CourtCoach />
      <Welcome />
    </div>
  );
}
