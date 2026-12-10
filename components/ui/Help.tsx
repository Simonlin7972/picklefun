"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ArrowsClockwise, HandTap, Keyboard, MagnifyingGlassPlus, type Icon } from "./icons";
import { focusForKeys, PRIMARY } from "./primitives";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const SEEN_KEY = "picklefun.hintSeen";

const COPY = {
  open: { zh: "操作說明", en: "How to get around", ja: "操作方法", vi: "Hướng dẫn thao tác", es: "Cómo moverte" },
  title: { zh: "怎麼看球場", en: "Getting around", ja: "コートの見かた", vi: "Cách xem sân", es: "Cómo ver la pista" },
  dragMouse: { zh: "拖曳：轉視角", en: "Drag to turn the view", ja: "ドラッグ：視点を回す", vi: "Kéo: xoay góc nhìn", es: "Arrastra: gira la vista" },
  dragTouch: {
    zh: "單指拖曳：轉視角",
    en: "Drag with one finger to turn",
    ja: "1本指でドラッグ：視点を回す",
    vi: "Kéo một ngón: xoay góc nhìn",
    es: "Arrastra con un dedo: gira la vista",
  },
  zoomMouse: { zh: "滾輪：縮放", en: "Scroll to zoom", ja: "ホイール：ズーム", vi: "Cuộn chuột: phóng to/thu nhỏ", es: "Rueda: zoom" },
  zoomTouch: { zh: "雙指開合：縮放", en: "Pinch to zoom", ja: "2本指でピンチ：ズーム", vi: "Chụm hai ngón: phóng to/thu nhỏ", es: "Pellizca con dos dedos: zoom" },
  tapMouse: {
    zh: "點場地的區域：看說明",
    en: "Click a part of the court to learn about it",
    ja: "コートのエリアをクリック：説明を見る",
    vi: "Nhấp vào một vùng trên sân: xem giải thích",
    es: "Haz clic en una zona de la pista: ver la explicación",
  },
  tapTouch: {
    zh: "點場地的區域：看說明",
    en: "Tap a part of the court to learn about it",
    ja: "コートのエリアをタップ：説明を見る",
    vi: "Chạm vào một vùng trên sân: xem giải thích",
    es: "Toca una zona de la pista: ver la explicación",
  },
  keys: {
    zh: "← →：換章　空白鍵：播放／暫停",
    en: "← → change chapter · Space plays or pauses",
    ja: "← →：章を切り替え　スペース：再生／一時停止",
    vi: "← →: đổi chương · Phím cách: phát / tạm dừng",
    es: "← →: cambiar capítulo · Espacio: reproducir / pausar",
  },
  ok: { zh: "知道了", en: "Got it", ja: "わかりました", vi: "Đã hiểu", es: "Entendido" },
} satisfies Record<string, Bilingual>;

const ICONS = {
  drag: ArrowsClockwise,
  zoom: MagnifyingGlassPlus,
  tap: HandTap,
  keys: Keyboard,
} satisfies Record<string, Icon>;

const subscribeNothing = () => () => {};
const coarse = () => matchMedia("(pointer: coarse)").matches;

function readSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

export const HELP_TITLE = COPY.title;
export const HELP_OK = COPY.ok;

/** How to move around the court, for the device in hand. */
export function HelpRows() {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const touch = useSyncExternalStore(subscribeNothing, coarse, () => false);
  // Parts of the court can be clicked in the tour.
  const rows: [Icon, Bilingual][] = [
    [ICONS.drag, touch ? COPY.dragTouch : COPY.dragMouse],
    [ICONS.zoom, touch ? COPY.zoomTouch : COPY.zoomMouse],
    ...(chapter === "tour" ? [[ICONS.tap, touch ? COPY.tapTouch : COPY.tapMouse] as [Icon, Bilingual]] : []),
    ...(touch ? [] : [[ICONS.keys, COPY.keys] as [Icon, Bilingual]]),
  ];
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map(([Glyph, text]) => (
        <li key={text.en} className="flex items-center gap-3 text-sm text-slate-200">
          <Glyph className="h-5 w-5 shrink-0 text-lime-300" />
          {tr(text, lang)}
        </li>
      ))}
    </ul>
  );
}

/**
 * The ? button at the bottom right of a wide screen, and the card it opens on how to move
 * around the court. Until a visitor has opened it once, a dot on the button points it out.
 * A phone has the same card in its ⋯ menu.
 */
export function Help({ className = "" }: { className?: string }) {
  const lang = useLang();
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
            {tr(COPY.title, lang)}
          </p>
          <div className="mt-3">
            <HelpRows />
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                focusForKeys(button.current);
              }}
              className={`${PRIMARY} h-9 px-4 text-sm pointer-coarse:h-11 pointer-coarse:px-5`}
            >
              {tr(COPY.ok, lang)}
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
        aria-label={tr(COPY.open, lang)}
        title={tr(COPY.open, lang)}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-white ring-1 backdrop-blur-md transition pointer-coarse:h-11 pointer-coarse:w-11 ${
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
