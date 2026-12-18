"use client";

import { useState } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { TERM_GROUPS, TERMS, type Term, type TermGroup } from "@/lib/glossary";
import type { Bilingual, Lang } from "@/lib/zones";
import { ChevronRight } from "../ui/icons";
import { englishBeside, pathFor, tr } from "@/lib/i18n";

const COPY = {
  heading: { zh: "術語", en: "Terms", ja: "用語", vi: "Thuật ngữ", es: "Términos", ko: "용어" },
  search: { zh: "搜尋術語（中文或英文）", en: "Search terms", ja: "用語を検索", vi: "Tìm thuật ngữ", es: "Buscar términos", ko: "용어 검색" },
  all: { zh: "全部", en: "All", ja: "すべて", vi: "Tất cả", es: "Todos", ko: "전체" },
  show: { zh: "在球場上看", en: "Show on the court", ja: "コートで見る", vi: "Xem trên sân", es: "Ver en la pista", ko: "코트에서 보기" },
  demo: { zh: "看示範：{chapter}", en: "Watch: {chapter}", ja: "お手本を見る：{chapter}", vi: "Xem minh họa: {chapter}", es: "Ver demo: {chapter}", ko: "시범 보기: {chapter}" },
  none: { zh: "找不到符合的術語。", en: "No terms match.", ja: "一致する用語が見つかりません。", vi: "Không tìm thấy thuật ngữ phù hợp.", es: "No hay términos que coincidan.", ko: "일치하는 용어가 없어요." },
} satisfies Record<string, Bilingual>;

/** A search matches the language on screen, Traditional Chinese or English, whichever the reader types. */
const matches = (t: Term, q: string, lang: Lang) =>
  `${tr(t.term, lang)} ${t.term.zh} ${t.term.en} ${tr(t.def, lang)} ${t.def.zh} ${t.def.en}`.toLowerCase().includes(q);

const LINK =
  "inline-flex items-center gap-0.5 rounded-lg bg-paper px-2.5 py-1 text-xs font-medium text-paper-body transition hover:bg-accent-soft hover:text-on-accent pointer-coarse:min-h-10 pointer-coarse:px-3 pointer-coarse:text-sm print:hidden";

function TermItem({ term, lang, shown }: { term: Term; lang: Lang; shown: boolean }) {
  const chapter = term.chapter && CHAPTERS.find((c) => c.id === term.chapter);
  return (
    // A term the filter hides still prints: the printed sheet is always the whole list.
    <li className={`break-inside-avoid ${shown ? "" : "hidden print:block"}`}>
      <p className="font-bold text-paper-ink">
        {tr(term.term, lang)}
        {englishBeside(term.term, lang) && <span className="ml-2 text-xs font-medium text-slate-400">{term.term.en}</span>}
      </p>
      <p className="mt-0.5 text-[15px] leading-relaxed text-paper-body">{tr(term.def, lang)}</p>
      {(term.zone || chapter) && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {term.zone && (
            <a href={`${pathFor(lang)}?zone=${term.zone}`} className={LINK}>
              {tr(COPY.show, lang)}
              <ChevronRight className="h-3.5 w-3.5" />
            </a>
          )}
          {chapter && (
            <a href={`${pathFor(lang)}?ch=${chapter.id}`} className={LINK}>
              {tr(COPY.demo, lang).replace("{chapter}", tr(chapter.title, lang))}
              <ChevronRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}
    </li>
  );
}

/** Every term, searchable and filtered by kind on screen, printed whole. */
export function Glossary({ lang }: { lang: Lang }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<TermGroup | "all">("all");
  const q = query.trim().toLowerCase();
  const isShown = (t: Term) => (group === "all" || t.group === group) && (!q || matches(t, q, lang));
  const any = TERMS.some(isShown);
  const chip = (active: boolean) =>
    `h-8 shrink-0 rounded-full px-3 text-sm font-medium transition pointer-coarse:h-10 pointer-coarse:px-4 ${
      active ? "bg-slate-900 text-white" : "bg-paper text-paper-body hover:bg-slate-200"
    }`;

  return (
    <section className="mt-10 border-t border-paper-line pt-6 print:mt-0 print:break-before-page print:border-0 print:pt-0">
      <h2 className="text-2xl font-bold">{tr(COPY.heading, lang)}</h2>

      <div className="mt-4 flex flex-col gap-2 print:hidden">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr(COPY.search, lang)}
          aria-label={tr(COPY.search, lang)}
          // 16px text keeps iOS from zooming the page when the field is focused.
          className="h-10 w-full rounded-xl bg-paper px-3 text-base text-paper-ink ring-2 ring-paper-line transition placeholder:text-slate-400 focus:outline-none focus:ring-lime-500 md:max-w-sm"
        />
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setGroup("all")} aria-pressed={group === "all"} className={chip(group === "all")}>
            {tr(COPY.all, lang)}
          </button>
          {TERM_GROUPS.map((g) => (
            <button key={g.id} type="button" onClick={() => setGroup(g.id)} aria-pressed={group === g.id} className={chip(group === g.id)}>
              {tr(g.label, lang)}
            </button>
          ))}
        </div>
      </div>

      {!any && <p className="mt-4 text-sm text-paper-muted print:hidden">{tr(COPY.none, lang)}</p>}

      {TERM_GROUPS.map((g) => {
        const terms = TERMS.filter((t) => t.group === g.id);
        const visible = terms.some(isShown);
        return (
          <div key={g.id} className={`mt-6 ${visible ? "" : "hidden print:block"}`}>
            <h3 className="text-sm font-bold tracking-wide text-slate-400">{tr(g.label, lang)}</h3>
            <ul className="mt-2 grid gap-x-8 gap-y-4 md:grid-cols-2 print:grid-cols-2 print:gap-y-3">
              {terms.map((t) => (
                <TermItem key={t.id} term={t} lang={lang} shown={isShown(t)} />
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
