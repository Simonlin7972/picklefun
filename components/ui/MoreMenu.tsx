"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useProgress } from "@/lib/progress";
import { useSound } from "@/lib/sound";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { install, useInstall } from "../usePwa";

const COPY = {
  more: { zh: "更多選項", en: "More options" },
  watchGame: { zh: "模擬比賽", en: "Watch a game" },
  dims: { zh: "顯示尺寸", en: "Show sizes" },
  sound: { zh: "擊球音效", en: "Ball sounds" },
  lang: { zh: "語言", en: "Language" },
  about: { zh: "關於這裡", en: "About this site" },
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
  rules: { zh: "規則速查卡", en: "Rules cheat sheet" },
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
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  );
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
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

/** The ⋯ menu at the top right: sizes on the court, language, and the about popup. */
export function MoreMenu() {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const showDims = useApp((s) => s.showDims);
  const toggleDims = useApp((s) => s.toggleDims);
  const sound = useSound((s) => s.on);
  const toggleSound = useSound((s) => s.toggle);
  const installable = useInstall((s) => s.prompt !== null);
  const hasProgress = useProgress((s) => s.done.length > 0);
  const resetProgress = useProgress((s) => s.reset);
  const [open, setOpen] = useState(false);
  const [about, setAbout] = useState(false);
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
    "flex h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium text-slate-200 outline-none transition hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-lime-300/70";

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
        className={`flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 backdrop-blur-md transition ${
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
          className="absolute right-0 top-full z-40 mt-2 flex min-w-56 flex-col gap-0.5 rounded-2xl bg-slate-950/85 p-1.5 shadow-xl shadow-black/30 ring-1 ring-white/10 backdrop-blur-md"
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
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="currentColor" aria-hidden>
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
          </button>

          <div className="mx-2 my-1 h-px bg-white/10" role="separator" />

          <button type="button" role="menuitemcheckbox" aria-checked={showDims} onClick={toggleDims} className={row}>
            {COPY.dims[lang]}
            <Switch on={showDims} />
          </button>

          <button type="button" role="menuitemcheckbox" aria-checked={sound} onClick={toggleSound} className={row}>
            {COPY.sound[lang]}
            <Switch on={sound} />
          </button>

          <div className="flex h-10 items-center justify-between gap-3 px-3" role="group" aria-label={COPY.lang[lang]}>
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
                  className={`h-7 rounded-full px-3 text-xs font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-lime-300/70 ${
                    lang === l ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {l === "zh" ? "中文" : "EN"}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-2 my-1 h-px bg-white/10" role="separator" />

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
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
              </svg>
            </button>
          )}

          {/* A page of its own, so it can be printed or opened on its own. */}
          <a href={`/rules/${lang}`} role="menuitem" onClick={() => setOpen(false)} className={row}>
            {COPY.rules[lang]}
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" />
            </svg>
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
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="currentColor" aria-hidden>
                <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />
              </svg>
            </button>
          )}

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
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" />
            </svg>
          </button>
        </div>
      )}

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
