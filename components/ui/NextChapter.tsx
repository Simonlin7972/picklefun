"use client";

import { track } from "@/lib/analytics";
import { CHAPTERS } from "@/lib/chapters";
import { useProgress } from "@/lib/progress";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ChevronRight } from "./icons";
import { PRIMARY } from "./primitives";
import { fill, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  next: { zh: "下一章：{title}", en: "Next: {title}", ja: "次の章：{title}", vi: "Chương sau: {title}", es: "Siguiente: {title}", ko: "다음 챕터: {title}" },
} satisfies Record<string, Bilingual>;

/**
 * Once a chapter has been seen through, the way on: a button to the chapter after it,
 * at the foot of the lesson.
 */
export function NextChapter() {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const setChapter = useApp((s) => s.setChapter);
  const seen = useProgress((s) => s.done.includes(chapter));
  const next = CHAPTERS[CHAPTERS.findIndex((c) => c.id === chapter) + 1];
  if (!seen || !next) return null;
  return (
    <button
      type="button"
      onClick={() => {
        track("next_chapter", { from: chapter, to: next.id });
        setChapter(next.id);
      }}
      className={`${PRIMARY} hint-in flex h-11 w-full items-center justify-center gap-1.5 px-4 text-sm`}
    >
      {fill(tr(COPY.next, lang), { title: tr(next.title, lang) })}
      <ChevronRight className="h-4 w-4" />
    </button>
  );
}
