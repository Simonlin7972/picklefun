import { toHans } from "./hans";

/**
 * The languages the site speaks. "zh" is Traditional Chinese, the language the
 * content is written in; Simplified Chinese is made from it, and every other
 * language falls back to English for anything not yet translated.
 */
export type Lang = "zh" | "zh-Hans" | "en" | "ja" | "vi" | "es" | "ko";

/** A translated language, written next to the Traditional Chinese and English. */
export type Translated = "ja" | "vi" | "es" | "ko";

/**
 * A piece of text in every language. Traditional Chinese and English are always
 * written; the others are added as they are translated.
 */
export type Text = { zh: string; en: string } & Partial<Record<Translated, string>>;

export type Locale = {
  id: Lang;
  /** The first part of the address, as in /en/rules. Traditional Chinese has none. */
  slug: string;
  /** For the html lang attribute and hreflang. */
  html: string;
  /** For Open Graph's og:locale. */
  og: string;
  /** The language's name in itself, for the language menu. */
  name: string;
  /** Shown in the menu and built as pages. A language is turned on once it is translated. */
  enabled: boolean;
};

/**
 * To turn a language on: add its key to the texts (`npm run i18n ja` lists what is
 * missing), set `enabled`, add its home page to PAGES in public/sw.js, and check the
 * site's face covers its script (app/globals.css) and the rules card's (FONT in its route).
 */
export const LOCALES: Locale[] = [
  { id: "zh", slug: "zh-hant", html: "zh-Hant", og: "zh_TW", name: "繁體中文", enabled: true },
  { id: "zh-Hans", slug: "zh-hans", html: "zh-Hans", og: "zh_CN", name: "简体中文", enabled: true },
  { id: "en", slug: "en", html: "en", og: "en_US", name: "English", enabled: true },
  { id: "ja", slug: "ja", html: "ja", og: "ja_JP", name: "日本語", enabled: true },
  { id: "vi", slug: "vi", html: "vi", og: "vi_VN", name: "Tiếng Việt", enabled: true },
  { id: "es", slug: "es", html: "es", og: "es_ES", name: "Español", enabled: true },
  { id: "ko", slug: "ko", html: "ko", og: "ko_KR", name: "한국어", enabled: true },
];

/** Traditional Chinese lives at the plain address (/, /rules); the others under their slug. */
export const DEFAULT_LANG: Lang = "zh";

/** The cookie that remembers a visitor's language, read by proxy.ts. */
export const LANG_COOKIE = "lang";

export const ENABLED_LOCALES = LOCALES.filter((l) => l.enabled);

const BY_ID = new Map(LOCALES.map((l) => [l.id, l]));
const BY_SLUG = new Map(LOCALES.map((l) => [l.slug, l]));

export const localeOf = (lang: Lang): Locale => BY_ID.get(lang)!;

/** The language for an address slug, if it is one that is turned on. */
export function langOfSlug(slug: string | undefined): Lang | undefined {
  const locale = slug ? BY_SLUG.get(slug) : undefined;
  return locale?.enabled ? locale.id : undefined;
}

export const isLang = (v: unknown): v is Lang => typeof v === "string" && BY_ID.has(v as Lang);

/** The address of a page in a language: `path` is the page's address in Traditional Chinese, such as / or /rules. */
export function pathFor(lang: Lang, path = "/"): string {
  if (lang === DEFAULT_LANG) return path;
  return `/${localeOf(lang).slug}${path === "/" ? "" : path}`;
}

/**
 * The address to switch to a language by. It always names the language, Traditional
 * Chinese too, so proxy.ts can remember the choice before serving the page.
 */
export const switchPathFor = (lang: Lang, path = "/") => `/${localeOf(lang).slug}${path === "/" ? "" : path}`;

/** The text in a language, falling back to English where a translation is missing. */
export function tr(text: Text, lang: Lang): string {
  if (lang === "zh" || lang === "en") return text[lang];
  if (lang === "zh-Hans") return toHans(text.zh);
  return text[lang] ?? text.en;
}

/** Puts values into a text's {placeholders}; a placeholder with no value is left as it is. */
export const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** True for both kinds of Chinese, which share wording, grammar and number formats. */
export const isChinese = (lang: Lang) => lang === "zh" || lang === "zh-Hans";

/** Chinese written in code rather than kept as Text, put into the right script. */
export const zhText = (lang: Lang, s: string) => (lang === "zh-Hans" ? toHans(s) : s);

/**
 * English to show beside a term, as the sport's terms come from English. Only Traditional
 * Chinese shows it: the other languages' text runs longer, and the extra line crowds the panel.
 */
export const englishBeside = (text: Text, lang: Lang): string | null =>
  lang !== "zh" || text.zh === text.en ? null : text.en;

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];

/** "2026-12-09" as a date in a language, written out by hand so the server and the browser agree. */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  switch (lang) {
    case "zh":
    case "zh-Hans":
      return `${y} 年 ${m} 月 ${d} 日`;
    case "ja":
      return `${y}年${m}月${d}日`;
    case "ko":
      return `${y}년 ${m}월 ${d}일`;
    case "vi":
      return `${d} tháng ${m}, ${y}`;
    case "es":
      return `${d} ${MONTHS_ES[m - 1]} ${y}`;
    case "en":
      return `${MONTHS_EN[m - 1]} ${d}, ${y}`;
  }
}

/**
 * A page's own address and its addresses in the other languages, for search engines.
 * `path` is the page's address in Traditional Chinese, which is also the default for
 * a reader whose language the site does not speak.
 */
export function alternatesFor(lang: Lang, path = "/") {
  return {
    canonical: pathFor(lang, path),
    languages: {
      ...Object.fromEntries(ENABLED_LOCALES.map((l) => [l.html, pathFor(l.id, path)])),
      "x-default": path,
    },
  };
}
