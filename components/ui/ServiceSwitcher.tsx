"use client";

import { track } from "@/lib/analytics";
import { pathFor, tr, type Lang } from "@/lib/i18n";
import { articlesIn, learnPath } from "@/lib/learnMeta";
import type { Bilingual } from "@/lib/zones";
import { LEARN_COPY } from "../learn/copy";
import { useLang } from "../useLang";
import { Logo, LogoBook, LogoGame, LogoScore } from "./Logo";
import { Check, ChevronDown } from "./icons";
import { glassTrigger, Menu, MenuItem } from "./primitives";

/** PickleFun's parts, each named after the brand in the corner of its pages: the 3D course, the articles, and two tools. */
export type Service = "learn" | "read" | "score" | "game";

/** `localised`: the path takes the reader's language, as the course and the articles do. */
const SERVICES: { id: Service; path: string; localised?: boolean; mark: typeof Logo; name: Bilingual; sub: Bilingual }[] = [
  {
    id: "learn",
    path: "/",
    localised: true,
    mark: Logo,
    name: { zh: "匹克坊", en: "Learn", ja: "入門", vi: "Học chơi", es: "Aprende", ko: "입문" },
    sub: {
      zh: "3D 球場，一章一章學規則",
      en: "Learn the rules on a 3D court",
      ja: "3Dコートでルールを一章ずつ",
      vi: "Học luật trên sân 3D, từng chương",
      es: "Aprende las reglas en una pista 3D",
      ko: "3D 코트에서 챕터별로 규칙 배우기",
    },
  },
  {
    id: "read",
    path: learnPath(),
    localised: true,
    mark: LogoBook,
    name: LEARN_COPY.learn,
    sub: {
      zh: "規則與打法，一篇講一件事",
      en: "The rules and how to play, one thing per article",
      ja: "ルールとプレーを一記事ひとつずつ",
      vi: "Luật và cách chơi, mỗi bài một chủ đề",
      es: "Las reglas y cómo jugar, un tema por artículo",
      ko: "규칙과 플레이 방법, 한 글에 하나씩",
    },
  },
  {
    id: "score",
    path: "/score",
    mark: LogoScore,
    name: { zh: "計分器", en: "Scoreboard", ja: "スコアボード", vi: "Bảng điểm", es: "Marcador", ko: "점수판" },
    sub: {
      zh: "現場計分，幫你念出報分",
      en: "Keep score at the court, called out loud",
      ja: "試合のスコアをつけて読み上げ",
      vi: "Tính điểm tại sân, đọc điểm giúp bạn",
      es: "Lleva el tanteo en la pista, cantado en voz alta",
      ko: "코트에서 점수 기록, 스코어 콜도 읽어 줘요",
    },
  },
  {
    id: "game",
    path: "/game",
    mark: LogoGame,
    name: { zh: "手指匹克", en: "Finger Pickle", ja: "フィンガーピックル", vi: "Finger Pickle", es: "Finger Pickle", ko: "핑거 피클" },
    sub: {
      zh: "手指一滑，把球打回去",
      en: "Swipe to hit the ball back",
      ja: "指でスワイプして打ち返す",
      vi: "Vuốt ngón tay để đánh bóng trở lại",
      es: "Desliza el dedo para devolver la pelota",
      ko: "스와이프해서 공 받아치기",
    },
  },
];

const LABEL: Bilingual = { zh: "匹克坊全部內容", en: "All of PickleFun", ja: "PickleFun のすべて", vi: "Tất cả PickleFun", es: "Todo PickleFun", ko: "PickleFun 전체" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" };

/**
 * Dark on the 3D court and the tools' pages; on the articles' light pages theme-paper turns the
 * button, its dropdown and its sheet light. The lime that reads on dark is too pale on white.
 */
const TONE = {
  glass: { scope: "", lime: "text-accent", lift: "" },
  // A white button on a near-white page needs a shadow to stand off it.
  paper: { scope: "theme-paper", lime: "text-accent-on-light", lift: "shadow-sm" },
};

/**
 * The brand in the top-left corner of every service: the mark, PickleFun, and which part this
 * is. The whole block opens a menu of all of PickleFun, to move between them. `className`
 * places it, and must position it (relative, absolute or fixed) for the menu to hang below it.
 * `tone="paper"` draws the button for a light page; the menu is the same dark one everywhere.
 */
export function ServiceSwitcher({
  current,
  tone = "glass",
  lang: pageLang,
  className = "relative",
  onOpenChange,
}: {
  current: Service;
  tone?: keyof typeof TONE;
  /** A page outside the app (the articles) says its language, as the app's store doesn't know it. */
  lang?: Lang;
  className?: string;
  /** Told each time the menu opens or closes, for a page to clear room for it. */
  onOpenChange?: (open: boolean) => void;
}) {
  const appLang = useLang();
  const lang = pageLang ?? appLang;
  const here = SERVICES.find((s) => s.id === current)!;
  const t = TONE[tone];
  // The articles are listed once there are any in the reader's language.
  const shown = SERVICES.filter((s) => s.id !== "read" || s.id === current || articlesIn(lang).length > 0);
  return (
    <Menu
      label={tr(LABEL, lang)}
      closeLabel={tr(CLOSE, lang)}
      align="left"
      className={`${className} ${t.scope}`}
      panelClassName="w-72"
      onOpenChange={onOpenChange}
      button={(props, open) => (
        <button
          {...props}
          aria-label={`PickleFun ${tr(here.name, lang)}, ${tr(LABEL, lang)}`}
          className={`flex h-11 items-center gap-2 rounded-2xl pl-2.5 pr-2.5 active:scale-95 md:h-12 md:gap-2.5 md:pl-3.5 md:pr-3 md:active:scale-100 ${glassTrigger(open)} ${t.lift}`}
        >
          <here.mark className="h-7 w-7 shrink-0" />
          {/* A phone has room for the mark and the service alone. */}
          <span className="hidden font-brand text-xl font-extrabold leading-none text-ink md:inline">
            Pickle<span className={t.lime}>Fun</span>
          </span>
          <span className="whitespace-nowrap text-sm font-semibold leading-none text-ink md:text-base md:font-medium md:text-ink-secondary">{tr(here.name, lang)}</span>
          <ChevronDown className={`ml-0.5 h-4 w-4 shrink-0 text-ink-secondary transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    >
      {shown.map((s) => {
        const active = s.id === current;
        const Mark = s.mark;
        return (
          <MenuItem
            key={s.id}
            href={s.localised ? pathFor(lang, s.path) : s.path}
            current={active}
            onSelect={s.id === "read" ? () => track("open_article", { from: "switcher", slug: "" }) : undefined}
            // Two lines to a row: the name, and what it is for.
            className={`h-auto! py-2.5 whitespace-normal max-md:py-3 ${active ? "bg-fill-strong" : ""}`}
          >
            <Mark className="h-9 w-9 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{tr(s.name, lang)}</span>
              <span className="block text-xs leading-snug text-ink-caption">{tr(s.sub, lang)}</span>
            </span>
            {active && <Check className={`h-4 w-4 shrink-0 ${t.lime}`} />}
          </MenuItem>
        );
      })}
    </Menu>
  );
}
