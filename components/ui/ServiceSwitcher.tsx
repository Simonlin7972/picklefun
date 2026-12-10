"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { pathFor, tr } from "@/lib/i18n";
import type { Bilingual } from "@/lib/zones";
import { useLang } from "../useLang";
import { Logo, LogoGame, LogoScore } from "./Logo";
import { Check, ChevronDown } from "./icons";
import { BottomSheet, focusForKeys, useFold, useLayout } from "./primitives";

/** PickleFun's three services, each named after the brand in the corner of its pages. */
export type Service = "learn" | "score" | "game";

const SERVICES: { id: Service; path: string; mark: typeof Logo; name: Bilingual; sub: Bilingual }[] = [
  {
    id: "learn",
    path: "/",
    mark: Logo,
    name: { zh: "匹克坊", en: "Learn", ja: "入門", vi: "Học chơi", es: "Aprende" },
    sub: {
      zh: "3D 球場，一章一章學規則",
      en: "Learn the rules on a 3D court",
      ja: "3Dコートでルールを一章ずつ",
      vi: "Học luật trên sân 3D, từng chương",
      es: "Aprende las reglas en una pista 3D",
    },
  },
  {
    id: "score",
    path: "/score",
    mark: LogoScore,
    name: { zh: "計分器", en: "Scoreboard", ja: "スコアボード", vi: "Bảng điểm", es: "Marcador" },
    sub: {
      zh: "現場計分，幫你念出報分",
      en: "Keep score at the court, called out loud",
      ja: "試合のスコアをつけて読み上げ",
      vi: "Tính điểm tại sân, đọc điểm giúp bạn",
      es: "Lleva el tanteo en la pista, cantado en voz alta",
    },
  },
  {
    id: "game",
    path: "/game",
    mark: LogoGame,
    name: { zh: "手指匹克", en: "Finger Pickle", ja: "フィンガーピックル", vi: "Finger Pickle", es: "Finger Pickle" },
    sub: {
      zh: "手指一滑，把球打回去",
      en: "Swipe to hit the ball back",
      ja: "指でスワイプして打ち返す",
      vi: "Vuốt ngón tay để đánh bóng trở lại",
      es: "Desliza el dedo para devolver la pelota",
    },
  },
];

const LABEL: Bilingual = { zh: "切換服務", en: "Switch app", ja: "サービスを切り替え", vi: "Chuyển dịch vụ", es: "Cambiar de servicio" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar" };

/**
 * The brand in the top-left corner of every service: the ball, PickleFun, and which service this
 * is. The whole block opens a menu of the three services, to move between them. `className`
 * places it, and must position it (relative, absolute or fixed) for the menu to hang below it.
 */
export function ServiceSwitcher({
  current,
  className = "relative",
  onOpenChange,
}: {
  current: Service;
  className?: string;
  /** Told each time the menu opens or closes, for a page to clear room for it. */
  onOpenChange?: (open: boolean) => void;
}) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  // A phone has the services in a sheet from the bottom, where the thumb is; a wider screen drops them down.
  const phone = useLayout() !== "desk";
  const fold = useFold(open && !phone);
  const told = useRef(false);
  const tell = useEffectEvent((o: boolean) => onOpenChange?.(o));
  useEffect(() => {
    if (open === told.current) return;
    told.current = open;
    tell(open);
  }, [open]);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const here = SERVICES.find((s) => s.id === current)!;

  const items = () => Array.from(list.current?.querySelectorAll<HTMLAnchorElement>("[role=menuitem]") ?? []);

  // Open on the current service for the keyboard; close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    focusForKeys(items().find((o) => o.getAttribute("aria-current")));
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    // Opened with the mouse, the focus is not in the menu, so Escape is heard from anywhere.
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    focusForKeys(trigger.current);
  };

  const onListKey = (e: KeyboardEvent) => {
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLAnchorElement);
    const move = (i: number) => all[(i + all.length) % all.length]?.focus();
    if (e.key === "ArrowDown") move(at + 1);
    else if (e.key === "ArrowUp") move(at - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(all.length - 1);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") setOpen(false);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  };

  const rows = (role: "menuitem" | undefined) =>
    SERVICES.map((s) => {
      const active = s.id === current;
      const Mark = s.mark;
      return (
        <li key={s.id} role={role ? "none" : undefined}>
          <Link
            href={s.id === "learn" ? pathFor(lang, s.path) : s.path}
            role={role}
            aria-current={active ? "page" : undefined}
            onClick={() => setOpen(false)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 max-md:py-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-accent/70 ${
              active ? "bg-fill-strong" : "hover:bg-fill-strong focus-visible:bg-fill-strong"
            }`}
          >
            <Mark className="h-9 w-9 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{tr(s.name, lang)}</span>
              <span className="block text-xs leading-snug text-ink-caption">{tr(s.sub, lang)}</span>
            </span>
            {active && <Check className="h-4 w-4 shrink-0 text-accent" />}
          </Link>
        </li>
      );
    });

  return (
    <div ref={root} className={className}>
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
        aria-haspopup={phone ? "dialog" : "menu"}
        aria-expanded={open}
        aria-controls={phone ? undefined : `${id}-menu`}
        aria-label={`PickleFun ${tr(here.name, lang)}, ${tr(LABEL, lang)}`}
        className={`flex h-11 items-center gap-2 rounded-2xl pl-2.5 pr-2.5 ring-1 backdrop-blur-md transition active:scale-95 md:h-12 md:gap-2.5 md:pl-3.5 md:pr-3 md:active:scale-100 ${
          open ? "bg-glass-hover ring-hairline-strong" : "bg-glass ring-hairline hover:bg-glass-hover"
        }`}
      >
        <here.mark className="h-7 w-7 shrink-0" />
        {/* A phone has room for the mark and the service alone. */}
        <span className="hidden font-brand text-xl font-extrabold leading-none text-ink md:inline">
          Pickle<span className="text-accent">Fun</span>
        </span>
        <span className="whitespace-nowrap text-sm font-semibold leading-none text-ink md:text-base md:font-medium md:text-ink-secondary">{tr(here.name, lang)}</span>
        <ChevronDown className={`ml-0.5 h-4 w-4 shrink-0 text-ink-secondary transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {fold.shown && !phone && (
        <ul
          ref={list}
          inert={fold.closing}
          onAnimationEnd={fold.onAnimationEnd}
          id={`${id}-menu`}
          role="menu"
          aria-label={tr(LABEL, lang)}
          onKeyDown={onListKey}
          className={`${fold.fold} absolute left-0 top-full z-40 mt-2 origin-top-left flex w-72 flex-col gap-0.5 rounded-2xl bg-glass-popover p-1.5 shadow-xl shadow-black/30 ring-1 ring-hairline backdrop-blur-md`}
        >
          {rows("menuitem")}
        </ul>
      )}
      {/* The same three, as a list in a sheet: a tap goes to the service. */}
      {phone && (
        <BottomSheet open={open} onClose={() => setOpen(false)} title={tr(LABEL, lang)} closeLabel={tr(CLOSE, lang)}>
          <ul className="flex flex-col gap-1">{rows(undefined)}</ul>
        </BottomSheet>
      )}
    </div>
  );
}
