"use client";

import { track } from "@vercel/analytics";
import { LEARN_COPY } from "@/components/learn/copy";
import { articleFor, learnPath } from "@/lib/learnMeta";
import { useApp } from "@/lib/store";
import { pathFor, tr } from "@/lib/i18n";
import { useLang } from "../useLang";
import { ArrowUpRight, BookOpenText } from "./icons";
import { MORE } from "./shared";

/**
 * At the foot of a lesson whose chapter has an article in the reader's language, the way
 * to it. It opens in a new tab: the court took a while to load and holds the reader's
 * place, and going back to it should not mean loading it again.
 */
export function ChapterArticle() {
  const lang = useLang();
  const chapter = useApp((s) => s.chapter);
  const article = articleFor(chapter, lang);
  if (!article) return null;
  return (
    <a
      href={pathFor(lang, learnPath(article.slug))}
      target="_blank"
      rel="noopener"
      onClick={() => track("open_article", { from: "chapter", slug: article.slug })}
      className={`inline-flex items-center gap-1.5 self-start rounded-lg py-1 text-sm font-semibold text-lime-300 transition hover:text-lime-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${MORE}`}
    >
      <BookOpenText className="h-4 w-4 shrink-0" />
      {tr(LEARN_COPY.guide, lang)}
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
      <span className="sr-only"> {tr(LEARN_COPY.newTab, lang)}</span>
    </a>
  );
}
