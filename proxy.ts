import { NextResponse, type NextRequest } from "next/server";
import { isCrawler, isFile } from "@/lib/visitor";
import { DEFAULT_LANG, ENABLED_LOCALES, isLang, LANG_COOKIE, langOfSlug, localeOf, pathFor, type Lang } from "@/lib/i18n";

/**
 * Puts each visitor on their language's address. Traditional Chinese, the default, lives
 * at the plain addresses (/, /rules) and is served from /zh-hant; the others live under
 * their own first part (/en, /zh-hans/rules).
 *
 * - /zh-hant/… is never shown: it redirects to the plain address.
 * - Visiting a language's address remembers that language in a cookie, so the language
 *   menus link to the language's address and the choice sticks.
 * - A plain address goes to the remembered language, or on a first visit to the browser's.
 * - The scoreboard and the game have one address in every language (/score, /game): they are
 *   served from the remembered or browser's language without changing the address, and a
 *   language's own copy (/en/score) sends the visitor to the one address, remembering it.
 * - Addresses from before the language moved into the path (?lang=en, /rules/en) redirect.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const [, first = "", ...rest] = url.pathname.split("/");
  const tail = rest.length ? `/${rest.join("/")}` : "/";
  // The articles' clips and stills (public/learn/media) are files, in no language.
  if (first === "learn" && rest[0] === "media") return NextResponse.next();

  // An address that names its language. Next names Traditional Chinese's share pictures
  // /zh-hant/…/opengraph-image: those are served where they are, not sent to a plain address,
  // and fetching a picture is no choice of language to remember.
  const named = langOfSlug(first);
  if (named) {
    if (isFile(url.pathname)) return NextResponse.next();
    const response =
      named === DEFAULT_LANG || SHARED.has(tail) ? NextResponse.redirect(new URL(`${tail}${url.search}`, url)) : NextResponse.next();
    // The service worker fetching pages to keep offline is no choice of language either: a
    // visitor's worker fetches every page it keeps, and the last answer would otherwise win.
    if (request.cookies.get(LANG_COOKIE)?.value !== named && !request.headers.has(PRECACHE_HEADER)) remember(response, named);
    return response;
  }

  // Older addresses: /rules/zh and /rules/en, with or without /card.png.
  if (first === "rules" && (rest[0] === "zh" || rest[0] === "en")) {
    return NextResponse.redirect(new URL(`${pathFor(rest[0], `/rules${rest[1] ? `/${rest[1]}` : ""}`)}${url.search}`, url), 308);
  }
  // ?lang=en from the days the language was in the query.
  const queried = url.searchParams.get("lang");
  if (isLang(queried) && localeOf(queried).enabled) {
    const next = new URL(url);
    next.searchParams.delete("lang");
    next.pathname = pathFor(queried, url.pathname);
    const response = NextResponse.redirect(next, 308);
    remember(response, queried);
    return response;
  }

  const wanted = rememberedLang(request) ?? browserLang(request.headers.get("accept-language"));
  if (SHARED.has(url.pathname)) {
    const inner = new URL(url);
    inner.pathname = `/${localeOf(wanted).slug}${url.pathname}`;
    return NextResponse.rewrite(inner);
  }
  // The articles (/learn) come in fewer languages than the rest of the site: Simplified
  // Chinese always, as it is made from the Traditional, the others only once translated.
  // Until a list of which article is in which language is small enough to live here, only
  // Simplified Chinese readers are sent on from their plain addresses, and the rest read
  // them in Traditional Chinese rather than land on a missing page.
  const learn = first === "learn";
  // A file (the rules card, a share picture) is what its address names, whoever asks. Crawlers
  // and link previews read the address they were given: a crawler that sends English would
  // otherwise make a Traditional Chinese link's preview English.
  const stays = isFile(url.pathname) || isCrawler(request.headers.get("user-agent"));
  if (!stays && wanted !== DEFAULT_LANG && (!learn || wanted === "zh-Hans")) {
    return NextResponse.redirect(new URL(`${pathFor(wanted, url.pathname)}${url.search}`, url));
  }
  const inner = new URL(url);
  inner.pathname = `/${localeOf(DEFAULT_LANG).slug}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(inner);
}

/**
 * Pages with one address in every language. They live under the language's root with the
 * rest of the site, so moving between them and the course or the articles keeps the page.
 */
const SHARED = new Set(["/score", "/game"]);

/** Sent by public/sw.js on the pages it keeps for offline use. */
const PRECACHE_HEADER = "x-sw-precache";

function remember(response: NextResponse, lang: Lang) {
  response.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}

function rememberedLang(request: NextRequest): Lang | undefined {
  const value = request.cookies.get(LANG_COOKIE)?.value;
  return isLang(value) && localeOf(value).enabled ? value : undefined;
}

/**
 * The first visit's language from the browser's list. Any Chinese at all wins, as many
 * readers in Taiwan run an English browser with Chinese further down the list: zh-CN,
 * zh-SG and zh-Hans read Simplified, any other Chinese Traditional. Otherwise the first
 * language on the list the site speaks, and English when there is none.
 */
export function browserLang(header: string | null): Lang {
  // No list at all, as from most crawlers: the default, which the plain addresses are.
  if (!header) return DEFAULT_LANG;
  const tags = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.trim().slice(2) ?? 1);
      return { tag, q: Number.isNaN(q) ? 0 : q };
    })
    .filter((t) => t.tag && t.q > 0)
    .sort((a, b) => b.q - a.q)
    .map((t) => t.tag);
  const chinese = tags.find((t) => t.startsWith("zh"));
  if (chinese) {
    const hans = /^zh-(cn|sg|my|hans)/.test(chinese);
    const want: Lang = hans ? "zh-Hans" : "zh";
    return localeOf(want).enabled ? want : DEFAULT_LANG;
  }
  for (const tag of tags) {
    const base = tag.split("-")[0];
    const locale = ENABLED_LOCALES.find((l) => l.id === base);
    if (locale) return locale.id;
  }
  return "en";
}

export const config = {
  matcher: [
    "/",
    "/rules",
    "/rules/:path*",
    "/learn",
    "/learn/:path*",
    "/score",
    "/game",
    // Every language's slug, turned on or not, so a slug whose language is off still reaches the 404.
    "/(zh-hant|zh-hans|en|ja|vi|es|ko)",
    "/(zh-hant|zh-hans|en|ja|vi|es|ko)/:path*",
  ],
};
