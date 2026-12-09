"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { CHANGELOG } from "@/lib/changelog";
import { useProgress } from "@/lib/progress";
import { SCENE_LIST, SCENES } from "@/lib/scenes";
import { useSound } from "@/lib/sound";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { install, useInstall } from "../usePwa";
import { HELP_OK, HELP_TITLE, HelpRows } from "./Help";
import { Modal } from "./shared";
import { ArrowCounterClockwise, ChevronDown, Check, DotsThree, DownloadSimple, FileText, Info, Play, Question, Sparkle, X } from "./icons";

const COPY = {
  more: { zh: "更多選項", en: "More options" },
  watchGame: { zh: "模擬比賽", en: "Watch a game" },
  scene: { zh: "場景", en: "Location" },
  guide: { zh: "操作說明", en: "How to get around" },
  dims: { zh: "顯示尺寸", en: "Show sizes" },
  sound: { zh: "擊球音效", en: "Ball sounds" },
  lang: { zh: "語言", en: "Language" },
  about: { zh: "關於這裡", en: "About this site" },
  changelog: { zh: "更新日誌", en: "What's new" },
  changelogSub: { zh: "匹克坊最近加了什麼", en: "Recent changes to PickleFun" },
  close: { zh: "關閉", en: "Close" },
  aboutTitle: { zh: "關於匹克坊", en: "About PickleFun" },
  aboutBody: {
    zh: "PickleFun 匹克坊是一個 3D 互動的匹克球入門模擬器。在照真實比例做的球場上，一步步認識場地、發球、雙彈跳、廚房規則和計分，再看一場模擬比賽，把規則串起來。",
    en: "PickleFun is an interactive 3D starter guide to pickleball. On a court built to real proportions, walk through the court, the serve, the two-bounce rule, the kitchen and scoring, then watch a simulated game to see the rules come together.",
  },
  aboutTip: {
    zh: "拖曳旋轉視角、滾輪縮放，右上角可以換場景。",
    en: "Drag to rotate the view, scroll to zoom, and switch locations at the top right.",
  },
  aboutKeys: {
    zh: "鍵盤：← → 換章，空白鍵播放／暫停。",
    en: "Keyboard: ← → changes chapter, Space plays or pauses.",
  },
  aboutIos: {
    zh: "想像 App 一樣用？在 Safari 按「分享」→「加入主畫面」，沒網路也能看。",
    en: "Want it as an app? In Safari, tap Share → Add to Home Screen. It works offline too.",
  },
  install: { zh: "安裝成 App", en: "Install as an app" },
  resetProgress: { zh: "重設學習進度", en: "Reset progress" },
  rules: { zh: "規則術語速查", en: "Rules and terms" },
} satisfies Record<string, Bilingual>;

/** Jumps to the scoring chapter with its panel open and starts a whole simulated game from 0–0–2. */
function watchGame() {
  const app = useApp.getState();
  app.setChapter("score");
  app.setScenario("full");
  if (!useApp.getState().panelOpen) app.togglePanel();
}

/** An on/off switch drawn inside a menu row, so the state reads at a glance. */
function Switch({ on }: { on: boolean }) {
  return (
    <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-lime-300" : "bg-white/20"}`} aria-hidden>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
  );
}

function Dots() {
  return <DotsThree className="h-5 w-5" />;
}

const subscribeNothing = () => () => {};
/** An iPhone or iPad in the browser, where adding to the home screen is a manual step. */
const iosBrowser = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) && !(navigator as Navigator & { standalone?: boolean }).standalone;

/** The "about" popup, a native modal dialog so focus and Escape are handled for free. */
function About({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useApp((s) => s.lang);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const ios = useSyncExternalStore(subscribeNothing, iosBrowser, () => false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the backdrop lands on the dialog itself, outside its content box.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="dialog-in m-auto w-[min(92vw,26rem)] rounded-2xl bg-slate-950/95 p-0 text-white shadow-2xl shadow-black/40 ring-1 ring-white/10 backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-2xl font-bold leading-tight tracking-tight">
              <span className="font-brand text-[1.75rem] font-extrabold leading-none">
                Pickle<span className="text-lime-300">Fun</span>
              </span>
              {lang === "zh" && <span className="ml-2 text-lg font-semibold text-slate-300">匹克坊</span>}
            </p>
            <h2 id={titleId} className="mt-1 text-sm text-slate-400">
              {COPY.aboutTitle[lang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={COPY.close[lang]}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white pointer-coarse:h-11 pointer-coarse:w-11"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm leading-relaxed text-slate-200">{COPY.aboutBody[lang]}</p>
        <div className="flex flex-col gap-1.5 text-sm leading-relaxed text-slate-400">
          <p>{COPY.aboutTip[lang]}</p>
          <p className="hidden pointer-fine:block">{COPY.aboutKeys[lang]}</p>
          {ios && <p>{COPY.aboutIos[lang]}</p>}
        </div>
        <p className="border-t border-white/10 pt-4 text-sm text-slate-400">
          Made by <span className="font-semibold text-lime-300">Simon Lin</span>
        </p>
      </div>
    </dialog>
  );
}

/** How to move around the court, as a popup: on a phone this takes the place of the ? button. */
function Guide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useApp((s) => s.lang);
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="m-auto w-[min(92vw,22rem)] rounded-2xl bg-slate-950/95 p-0">
      <div className="flex flex-col gap-4 p-5">
        <h2 id={titleId} className="text-base font-bold">
          {HELP_TITLE[lang]}
        </h2>
        <HelpRows />
        <button
          type="button"
          onClick={onClose}
          className="h-11 self-end rounded-full bg-lime-300 px-5 text-sm font-semibold text-slate-950 transition hover:bg-lime-200"
        >
          {HELP_OK[lang]}
        </button>
      </div>
    </Modal>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-09" as 2026 年 12 月 9 日 or Dec 9, 2026, the same on server and client. */
function formatDate(iso: string, lang: "zh" | "en") {
  const [y, m, d] = iso.split("-").map(Number);
  return lang === "zh" ? `${y} 年 ${m} 月 ${d} 日` : `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** The "what's new" popup: updates by day, newest first, scrolling under a fixed header. */
function Changelog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useApp((s) => s.lang);
  const titleId = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      className="m-auto w-[min(92vw,30rem)] rounded-2xl bg-slate-950/95 p-0 open:flex open:max-h-[min(85dvh,40rem)] open:flex-col"
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-6 pb-4 pt-6">
        <div>
          <h2 id={titleId} className="text-xl font-bold leading-tight tracking-tight">
            {COPY.changelog[lang]}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{COPY.changelogSub[lang]}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={COPY.close[lang]}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white pointer-coarse:h-11 pointer-coarse:w-11"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
        {CHANGELOG.map((day, i) => (
          <section key={day.date} className="pt-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-lime-300">
              <time dateTime={day.date}>{formatDate(day.date, lang)}</time>
              {i === 0 && (
                <span className="rounded-full bg-lime-300/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-lime-200">
                  {lang === "zh" ? "最新" : "Latest"}
                </span>
              )}
            </h3>
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {day.items.map((item) => (
                <li key={item.en} className="flex gap-2.5 text-sm leading-relaxed text-slate-200">
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" aria-hidden />
                  <span>{item[lang]}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  );
}

/**
 * The ⋯ menu at the top right: sizes on the court, language, and the about popup.
 * A phone's menu also holds the locations and the guide, which have their own buttons on a wide screen.
 */
export function MoreMenu() {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const scene = useApp((s) => s.scene);
  const setScene = useApp((s) => s.setScene);
  const [scenesOpen, setScenesOpen] = useState(false);
  const [guide, setGuide] = useState(false);
  const showDims = useApp((s) => s.showDims);
  const toggleDims = useApp((s) => s.toggleDims);
  const sound = useSound((s) => s.on);
  const toggleSound = useSound((s) => s.toggle);
  const installable = useInstall((s) => s.prompt !== null);
  const hasProgress = useProgress((s) => s.done.length > 0);
  const resetProgress = useProgress((s) => s.reset);
  const [open, setOpen] = useState(false);
  const [about, setAbout] = useState(false);
  const [changelog, setChangelog] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLButtonElement>("[role^=menuitem]") ?? []);

  // Open on the first item; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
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

  const onMenuKey = (e: KeyboardEvent) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    const move = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown" || e.key === "ArrowRight") move(at + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") move(at - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(list.length - 1);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") setOpen(false);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  };

  const row =
    "flex h-10 w-full shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium text-slate-200 outline-none transition hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-lime-300/70 pointer-coarse:h-11";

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
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={COPY.more[lang]}
        className={`flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 backdrop-blur-md transition pointer-coarse:h-11 pointer-coarse:w-11 ${
          open ? "bg-slate-900/90 ring-white/25" : "bg-slate-950/70 ring-white/10 hover:bg-slate-900/80"
        }`}
      >
        <Dots />
      </button>

      {open && (
        <div
          ref={menu}
          id={`${id}-menu`}
          role="menu"
          aria-label={COPY.more[lang]}
          onKeyDown={onMenuKey}
          className="absolute right-0 top-full z-40 mt-2 flex max-h-[calc(100dvh-6rem-env(safe-area-inset-top))] min-w-56 flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-2xl bg-slate-950/85 p-1.5 shadow-xl shadow-black/30 ring-1 ring-white/10 backdrop-blur-md"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              watchGame();
            }}
            className={row}
          >
            {COPY.watchGame[lang]}
            <Play className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          {/* A phone has no room for the location button in the top bar, so the locations fold out here. */}
          <button type="button" role="menuitem" aria-expanded={scenesOpen} onClick={() => setScenesOpen((o) => !o)} className={`${row} md:hidden`}>
            {COPY.scene[lang]}
            <span className="flex min-w-0 items-center gap-1.5 text-slate-400">
              <span className="truncate">{SCENES[scene].name[lang]}</span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${scenesOpen ? "rotate-180" : ""}`} />
            </span>
          </button>
          {scenesOpen && (
            <div className="flex shrink-0 flex-col gap-0.5 rounded-xl bg-white/5 p-1 md:hidden" role="group" aria-label={COPY.scene[lang]}>
              {SCENE_LIST.map((s) => {
                const active = s.id === scene;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      setScene(s.id);
                      setOpen(false);
                    }}
                    className={`flex h-11 w-full shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 text-left text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-lime-300/70 ${
                      active ? "bg-lime-300 text-slate-950" : "text-slate-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {s.name[lang]}
                    {active && (
                      <Check className="h-4 w-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mx-2 my-1 h-px shrink-0 bg-white/10" role="separator" />

          <button type="button" role="menuitemcheckbox" aria-checked={showDims} onClick={toggleDims} className={row}>
            {COPY.dims[lang]}
            <Switch on={showDims} />
          </button>

          <button type="button" role="menuitemcheckbox" aria-checked={sound} onClick={toggleSound} className={row}>
            {COPY.sound[lang]}
            <Switch on={sound} />
          </button>

          <div className="flex h-10 shrink-0 items-center justify-between gap-3 px-3 pointer-coarse:h-12 pointer-coarse:pr-1.5" role="group" aria-label={COPY.lang[lang]}>
            <span className="text-sm font-medium text-slate-200" aria-hidden>
              {COPY.lang[lang]}
            </span>
            <div className="flex items-center rounded-full bg-white/10 p-0.5">
              {(["zh", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang === l}
                  lang={l === "zh" ? "zh-Hant" : "en"}
                  onClick={() => setLang(l)}
                  className={`h-7 rounded-full px-3 text-xs font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-lime-300/70 pointer-coarse:h-11 pointer-coarse:px-4 pointer-coarse:text-sm ${
                    lang === l ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {l === "zh" ? "中文" : "EN"}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-2 my-1 h-px shrink-0 bg-white/10" role="separator" />

          {installable && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void install();
              }}
              className={row}
            >
              {COPY.install[lang]}
              <DownloadSimple className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          )}

          {/* A page of its own, so it can be printed or opened on its own. */}
          <a href={`/rules/${lang}`} role="menuitem" onClick={() => setOpen(false)} className={row}>
            {COPY.rules[lang]}
            <FileText className="h-4 w-4 shrink-0 text-slate-400" />
          </a>

          {hasProgress && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                resetProgress();
              }}
              className={row}
            >
              {COPY.resetProgress[lang]}
              <ArrowCounterClockwise className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setGuide(true);
            }}
            className={`${row} md:hidden`}
          >
            {COPY.guide[lang]}
            <Question className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setChangelog(true);
            }}
            className={row}
          >
            {COPY.changelog[lang]}
            <Sparkle className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setAbout(true);
            }}
            className={row}
          >
            {COPY.about[lang]}
            <Info className="h-4 w-4 shrink-0 text-slate-400" />
          </button>
        </div>
      )}

      <Guide
        open={guide}
        onClose={() => {
          setGuide(false);
          trigger.current?.focus();
        }}
      />

      <Changelog
        open={changelog}
        onClose={() => {
          setChangelog(false);
          trigger.current?.focus();
        }}
      />

      <About
        open={about}
        onClose={() => {
          setAbout(false);
          trigger.current?.focus();
        }}
      />
    </div>
  );
}
