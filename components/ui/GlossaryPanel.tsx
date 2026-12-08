"use client";

import { useState } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { TERM_GROUPS, TERMS, type Term, type TermGroup } from "@/lib/glossary";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { altOf } from "./shared";

const COPY = {
  search: { zh: "搜尋術語（中文或英文）", en: "Search terms" },
  all: { zh: "全部", en: "All" },
  show: { zh: "在場上看", en: "Show on court" },
  demo: { zh: "看示範：{chapter}", en: "Watch: {chapter}" },
  none: { zh: "找不到符合的術語。", en: "No terms match." },
} satisfies Record<string, Bilingual>;

/** A search matches either language, whichever one is on screen. */
const matches = (t: Term, q: string) => `${t.term.zh} ${t.term.en} ${t.def.zh} ${t.def.en}`.toLowerCase().includes(q);

function TermCard({ term }: { term: Term }) {
  const lang = useApp((s) => s.lang);
  const shown = useApp((s) => term.zone !== undefined && s.selected === term.zone);
  const select = useApp((s) => s.select);
  const setChapter = useApp((s) => s.setChapter);
  const chapter = term.chapter && CHAPTERS.find((c) => c.id === term.chapter);
  const link = "rounded-lg px-2.5 py-1.5 text-xs font-medium transition";
  return (
    <li className="rounded-xl bg-white/5 p-3">
      <p className="text-sm font-bold text-white">
        {term.term[lang]}
        {altOf(lang, term.term) && <span className="ml-2 text-xs font-medium text-lime-200">{altOf(lang, term.term)}</span>}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-slate-200">{term.def[lang]}</p>
      {(term.zone || chapter) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {term.zone && (
            <button
              type="button"
              onClick={() => select(term.zone!)}
              aria-pressed={shown}
              className={`${link} ${shown ? "bg-lime-300 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`}
            >
              {COPY.show[lang]}
            </button>
          )}
          {chapter && (
            <button type="button" onClick={() => setChapter(chapter.id)} className={`${link} bg-white/10 text-white hover:bg-white/20`}>
              {COPY.demo[lang].replace("{chapter}", chapter.title[lang])} →
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export function GlossaryPanel() {
  const lang = useApp((s) => s.lang);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<TermGroup | "all">("all");
  const q = query.trim().toLowerCase();
  const terms = TERMS.filter((t) => (group === "all" || t.group === group) && (!q || matches(t, q)));
  const chip = (active: boolean) =>
    `h-8 shrink-0 rounded-full px-3 text-sm font-medium transition ${active ? "bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`;
  return (
    <>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={COPY.search[lang]}
        aria-label={COPY.search[lang]}
        // 16px text keeps iOS from zooming the page when the field is focused.
        className="h-10 w-full shrink-0 rounded-xl bg-white/10 px-3 text-base text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-300"
      />
      <div className="flex shrink-0 gap-1.5 overflow-x-auto">
        <button type="button" onClick={() => setGroup("all")} aria-pressed={group === "all"} className={chip(group === "all")}>
          {COPY.all[lang]}
        </button>
        {TERM_GROUPS.map((g) => (
          <button key={g.id} type="button" onClick={() => setGroup(g.id)} aria-pressed={group === g.id} className={chip(group === g.id)}>
            {g.label[lang]}
          </button>
        ))}
      </div>
      {terms.length === 0 ? (
        <p className="text-sm text-slate-300">{COPY.none[lang]}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {terms.map((t) => (
            <TermCard key={t.id} term={t} />
          ))}
        </ul>
      )}
    </>
  );
}
