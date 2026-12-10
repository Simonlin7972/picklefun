import { TEXTS } from "@/content/learn/texts";
import { hansWording } from "./hansWording";
import { DEFAULT_LANG, ENABLED_LOCALES, pathFor, type Lang } from "./i18n";
import type { ArticleMeta } from "./learnMeta";

export * from "./learnMeta";

/**
 * The articles' text. Each is written in Traditional Chinese and translated one language
 * at a time; Simplified Chinese is made from the Traditional here, on the server. Server
 * code only: the conversion carries OpenCC's dictionaries. What there is, and in which
 * languages, is in lib/learnMeta.ts, which the browser can have.
 */

export type Faq = { q: string; a: string };

/** An article in one language. `body` is MDX: Markdown plus the components in components/learn. */
export type ArticleText = {
  title: string;
  /** For search results and link previews: what the article answers, in a sentence or two. */
  description: string;
  body: string;
  /** Questions answered at the end, also given to search engines as an FAQ. */
  faq: Faq[];
};

export function articleText(article: ArticleMeta, lang: Lang): ArticleText | undefined {
  const texts = TEXTS[article.slug] ?? {};
  if (lang === "zh-Hans") {
    if (!texts.zh) return undefined;
    const { title, description, body, faq } = texts.zh;
    return {
      title: hansWording(title),
      description: hansWording(description),
      body: hansWording(body),
      faq: faq.map(({ q, a }) => ({ q: hansWording(q), a: hansWording(a) })),
    };
  }
  return texts[lang];
}

/**
 * The page's address and its addresses in the languages it is written in. Unlike the rest
 * of the site, x-default is the English when there is one: a reader whose language is
 * missing is better served by English than by Chinese.
 */
export function articleAlternates(langs: Lang[], lang: Lang, path: string) {
  const fallback = langs.includes("en") ? "en" : DEFAULT_LANG;
  return {
    canonical: pathFor(lang, path),
    languages: {
      ...Object.fromEntries(ENABLED_LOCALES.filter((l) => langs.includes(l.id)).map((l) => [l.html, pathFor(l.id, path)])),
      "x-default": pathFor(fallback, path),
    },
  };
}
