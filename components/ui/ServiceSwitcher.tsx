"use client";

import { pathFor, tr } from "@/lib/i18n";
import type { Bilingual } from "@/lib/zones";
import { useLang } from "../useLang";
import { Logo, LogoGame, LogoScore } from "./Logo";
import { Check, ChevronDown } from "./icons";
import { glassTrigger, Menu, MenuItem } from "./primitives";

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
  const here = SERVICES.find((s) => s.id === current)!;
  return (
    <Menu
      label={tr(LABEL, lang)}
      closeLabel={tr(CLOSE, lang)}
      align="left"
      className={className}
      panelClassName="w-72"
      onOpenChange={onOpenChange}
      button={(props, open) => (
        <button
          {...props}
          aria-label={`PickleFun ${tr(here.name, lang)}, ${tr(LABEL, lang)}`}
          className={`flex h-11 items-center gap-2 rounded-2xl pl-2.5 pr-2.5 active:scale-95 md:h-12 md:gap-2.5 md:pl-3.5 md:pr-3 md:active:scale-100 ${glassTrigger(open)}`}
        >
          <here.mark className="h-7 w-7 shrink-0" />
          {/* A phone has room for the mark and the service alone. */}
          <span className="hidden font-brand text-xl font-extrabold leading-none text-ink md:inline">
            Pickle<span className="text-accent">Fun</span>
          </span>
          <span className="whitespace-nowrap text-sm font-semibold leading-none text-ink md:text-base md:font-medium md:text-ink-secondary">{tr(here.name, lang)}</span>
          <ChevronDown className={`ml-0.5 h-4 w-4 shrink-0 text-ink-secondary transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    >
      {SERVICES.map((s) => {
        const active = s.id === current;
        const Mark = s.mark;
        return (
          <MenuItem
            key={s.id}
            href={s.id === "learn" ? pathFor(lang, s.path) : s.path}
            current={active}
            // Two lines to a row: the name, and what it is for.
            className={`h-auto! py-2.5 whitespace-normal max-md:py-3 ${active ? "bg-fill-strong" : ""}`}
          >
            <Mark className="h-9 w-9 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{tr(s.name, lang)}</span>
              <span className="block text-xs leading-snug text-ink-caption">{tr(s.sub, lang)}</span>
            </span>
            {active && <Check className="h-4 w-4 shrink-0 text-accent" />}
          </MenuItem>
        );
      })}
    </Menu>
  );
}
