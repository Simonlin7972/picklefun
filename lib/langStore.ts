import { create } from "zustand";
import type { Lang } from "./zones";

/**
 * The language on screen, kept apart from the course's store (lib/store.ts) so that pages
 * without the course (articles, the scoreboard) can read and change it without loading
 * every lesson's data. Pages set it to their own language before anything reads it.
 */
export const useLangStore = create<{ lang: Lang; setLang: (lang: Lang) => void }>((set) => ({
  lang: "zh",
  setLang: (lang) => set({ lang }),
}));
