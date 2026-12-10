import { ARTICLES } from "@/content/learn";
import { hansWording } from "./hansWording";
import { DEFAULT_LANG, ENABLED_LOCALES, pathFor, type Lang } from "./i18n";
import type { ChapterId } from "./store";

/**
 * The articles under /learn. Each is written in Traditional Chinese and translated one
 * language at a time; a language gets the page only once its text is written, and
 * Simplified Chinese is made from the Traditional on the server. Server code only: the
 * conversion carries OpenCC's dictionaries.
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

export type Cluster = "rules" | "start" | "skills" | "gear" | "places" | "tools";

export type Article = {
  slug: string;
  cluster: Cluster;
  /** The 3D course's chapter the article teaches, and its demonstration to open. */
  chapter: ChapterId;
  demo?: string;
  /** The clip whose still stands for the article in lists and link previews. */
  cover: string;
  related: string[];
  published: string;
  updated: string;
  /** The rule book the article was checked against, as "USA Pickleball 2026". */
  rules?: string;
  /** Simplified Chinese is never written here: it is made from zh. */
  text: { zh: ArticleText } & Partial<Record<Exclude<Lang, "zh" | "zh-Hans">, ArticleText>>;
};

export const learnPath = (slug?: string) => (slug ? `/learn/${slug}` : "/learn");

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/** The languages an article is written in, Simplified Chinese included, among those the site has turned on. */
export function articleLangs(article: Article): Lang[] {
  return ENABLED_LOCALES.map((l) => l.id).filter((lang) => lang === "zh-Hans" || lang in article.text);
}

/** The articles there are in a language, newest first. */
export const articlesIn = (lang: Lang) =>
  ARTICLES.filter((a) => articleLangs(a).includes(lang)).sort((a, b) => b.published.localeCompare(a.published));

export function articleText(article: Article, lang: Lang): ArticleText | undefined {
  if (lang === "zh-Hans") {
    const { title, description, body, faq } = article.text.zh;
    return {
      title: hansWording(title),
      description: hansWording(description),
      body: hansWording(body),
      faq: faq.map(({ q, a }) => ({ q: hansWording(q), a: hansWording(a) })),
    };
  }
  return lang === "zh" ? article.text.zh : article.text[lang];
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
