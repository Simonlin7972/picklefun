import { createContext, useContext, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_LANG, isLang, LANG_COOKIE, localeOf, type Lang } from "@/lib/i18n";
import { useLangStore } from "@/lib/langStore";

/** The language of the page being served, which the server renders in. */
export const PageLang = createContext<Lang>(DEFAULT_LANG);

/**
 * The language on screen. The server and the first render in the browser use the page's
 * language; after that it follows the store, where the language menu changes it in place.
 */
export function useLang(): Lang {
  const page = useContext(PageLang);
  return useSyncExternalStore(useLangStore.subscribe, () => useLangStore.getState().lang, () => page);
}

/** Whether a page has put its language in the store yet in this document. */
let served = false;

/**
 * Puts a page's language in the store, for the course, the scoreboard and the game, which change
 * it in place with the language menu. They share one root, so the others stay mounted out of
 * view and a page can open or come back while the store holds another page's language.
 * - The document's first page sets it before its first render, which has to match the server's.
 * - A page opened after that sets it while it is put on screen, once the page it replaces is out
 *   of view, so that page does not take the language for its own (the course would rewrite
 *   its address to it).
 * - A page coming back puts back the language it had, the one it was served in or last chosen on it.
 * - The scoreboard and the game, with one address in every language (`remembered`), open and come
 *   back in the language last chosen anywhere on the site instead: the browser keeps them, as
 *   first served, for the next visit to the address, even after the language is changed elsewhere.
 */
export function useServedLang(lang: Lang, { remembered = false } = {}) {
  const mine = useRef(lang);
  useState(() => {
    if (typeof window === "undefined" || served) return;
    served = true;
    useLangStore.setState({ lang });
  });
  useLayoutEffect(() => {
    served = true;
    if (remembered) mine.current = rememberedLang() ?? mine.current;
    if (useLangStore.getState().lang !== mine.current) useLangStore.setState({ lang: mine.current });
    return useLangStore.subscribe((s) => {
      mine.current = s.lang;
    });
  }, [remembered]);
}

/** The language last chosen on the site, from the cookie the language menus set. */
function rememberedLang(): Lang | undefined {
  const value = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${LANG_COOKIE}=`))
    ?.slice(LANG_COOKIE.length + 1);
  return isLang(value) && localeOf(value).enabled ? value : undefined;
}
