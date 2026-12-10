import { createContext, useContext, useSyncExternalStore } from "react";
import { DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { useApp } from "@/lib/store";

/** The language of the page being served, which the server renders in. */
export const PageLang = createContext<Lang>(DEFAULT_LANG);

/**
 * The language on screen. The server and the first render in the browser use the page's
 * language; after that it follows the store, where the language menu changes it in place.
 */
export function useLang(): Lang {
  const page = useContext(PageLang);
  return useSyncExternalStore(useApp.subscribe, () => useApp.getState().lang, () => page);
}
