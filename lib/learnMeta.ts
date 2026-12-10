import { ARTICLES } from "../content/learn";
import { ENABLED_LOCALES, type Lang } from "./i18n";
import type { ChapterId } from "./store";

/**
 * The articles under /learn without their text: which there are, in which languages and
 * where they belong. Light enough for the 3D course's menus and the proxy; the text and
 * its conversion are in lib/learn.ts, for the server only.
 */

export type Cluster = "rules" | "start" | "skills" | "gear" | "places" | "tools";

/** The languages an article is written in. Simplified Chinese is never written: it is made from zh. */
export type WrittenLang = Exclude<Lang, "zh-Hans">;

export type ArticleMeta = {
  slug: string;
  cluster: Cluster;
  /** The 3D course's chapter the article teaches, and its demonstration to open. */
  chapter: ChapterId;
  demo?: string;
  /** The rules card's section it explains, where that is not named after the chapter. */
  card?: string;
  /** The clip whose still stands for the article in lists and link previews. */
  cover: string;
  related: string[];
  published: string;
  updated: string;
  /** The rule book the article was checked against, as "USA Pickleball 2026". */
  rules?: string;
  /** Kept in step with content/learn/texts.ts, which lib/learn.test.ts checks. */
  written: WrittenLang[];
};

export const learnPath = (slug?: string) => (slug ? `/learn/${slug}` : "/learn");

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/** The languages an article is in, Simplified Chinese with the Traditional, among those the site has turned on. */
export function articleLangs(article: ArticleMeta): Lang[] {
  const written = new Set<Lang>(article.written);
  if (written.has("zh")) written.add("zh-Hans");
  return ENABLED_LOCALES.map((l) => l.id).filter((lang) => written.has(lang));
}

/** The articles there are in a language, newest first. */
export const articlesIn = (lang: Lang) =>
  ARTICLES.filter((a) => articleLangs(a).includes(lang)).sort((a, b) => b.published.localeCompare(a.published));

/** The article that teaches a chapter of the 3D course or a section of the rules card, if it is in the language. */
export const articleFor = (topic: string, lang: Lang) =>
  ARTICLES.find((a) => (a.chapter === topic || a.card === topic) && articleLangs(a).includes(lang));
