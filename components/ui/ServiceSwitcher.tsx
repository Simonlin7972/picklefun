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

/** PickleFun's parts, each named after the brand in the corner of its pages: the 3D course, the scoreboard, the articles and the game, in the menu's order. */
export type Service = "learn" | "read" | "score" | "game";

/** `localised`: the path takes the reader's language, as the course, the scoreboard and the articles do. */
const SERVICES: { id: Service; path: string; localised?: boolean; mark: typeof Logo; name: Bilingual; sub: Bilingual }[] = [
  {
    id: "learn",
    path: "/",
    localised: true,
    mark: Logo,
    name: { zh: "匹克坊", en: "Learn", ja: "入門", vi: "Học chơi", es: "Aprende", ko: "입문" },
    sub: {
      zh: "3D 互動式球場，輕鬆學會規則",
      en: "Learn the rules the easy way on an interactive 3D court",
      ja: "3Dのインタラクティブなコートで、ルールをかんたんに",
      vi: "Sân 3D tương tác, học luật thật dễ",
      es: "Aprende las reglas fácilmente en una pista 3D interactiva",
      ko: "인터랙티브 3D 코트에서 규칙을 쉽게 배워요",
    },
  },
  {
    id: "score",
    path: "/score",
    localised: true,
    mark: LogoScore,
    name: { zh: "計分器", en: "Scoreboard", ja: "スコアボード", vi: "Bảng điểm", es: "Marcador", ko: "점수판" },
    sub: {
      zh: "現場快速計分，配對與紀錄戰績",
      en: "Quick scoring at the court, plus pairings and records",
      ja: "コートですばやくスコア記録、組み合わせと戦績も",
      vi: "Tính điểm nhanh tại sân, xếp cặp và lưu thành tích",
      es: "Tanteo rápido en la pista, con emparejamientos e historial",
      ko: "코트에서 빠른 점수 기록, 대진 짜기와 전적 관리까지",
    },
  },
  {
    id: "read",
    path: learnPath(),
    localised: true,
    mark: LogoBook,
    // Shorter than the articles' own title, which stays "學匹克球" for search.
    name: { ...LEARN_COPY.learn, zh: "學匹克" },
    sub: {
      zh: "文字和影片詳解規則與打法",
      en: "The rules and how to play, explained in words and video",
      ja: "ルールとプレーを文章と動画でくわしく解説",
      vi: "Giải thích luật và cách chơi bằng bài viết và video",
      es: "Las reglas y cómo jugar, explicadas con texto y vídeo",
      ko: "규칙과 플레이 방법을 글과 영상으로 자세히",
    },
  },
  {
    id: "game",
    path: "/game",
    mark: LogoGame,
    name: { zh: "玩匹克", en: "Finger Pickle", ja: "フィンガーピックル", vi: "Finger Pickle", es: "Finger Pickle", ko: "핑거 피클" },
    sub: {
      zh: "手指匹克遊戲，提前練習又好玩",
      en: "A swipe-to-play game: fun practice before you hit the court",
      ja: "指で遊ぶピックルボールゲーム。コートに立つ前の練習にも",
      vi: "Trò chơi vuốt tay, vừa vui vừa luyện trước khi ra sân",
      es: "Un juego divertido para practicar antes de ir a la pista",
      ko: "손가락으로 하는 게임, 코트에 나가기 전에 재미있게 연습해요",
    },
  },
];

/** A part's mark and name as the switcher shows them, for other places that list PickleFun's parts. */
export function serviceOf(id: Service, lang: Lang) {
  const s = SERVICES.find((x) => x.id === id)!;
  return { Mark: s.mark, name: tr(s.name, lang) };
}

const LABEL: Bilingual = { zh: "切換服務", en: "Switch service", ja: "サービスを切り替え", vi: "Chuyển dịch vụ", es: "Cambiar de servicio", ko: "서비스 전환" };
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
            className={`h-auto! py-2.5 whitespace-normal! max-md:py-3 ${active ? "bg-fill-strong" : ""}`}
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
