"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { fill, LANG_COOKIE, localeOf, pathFor, tr, type Lang, type Text } from "@/lib/i18n";
import { useLangStore } from "@/lib/langStore";
import { TEAM } from "@/lib/teams";
import type { Team } from "@/lib/scoring";
import { DEFAULT_TEAM_NAMES } from "@/lib/scoreboard";
import { PageLang, useLang, useServedLang } from "../useLang";
import { PAGE_TITLE } from "./copy/common";

/** A text in the scoreboard's language, with any {placeholders} filled in. */
export type T = (text: Text, vars?: Record<string, string | number>) => string;

export const textIn =
  (lang: Lang): T =>
  (text, vars) =>
    vars ? fill(tr(text, lang), vars) : tr(text, lang);

/** The scoreboard's words in the language on screen. */
export function useText(): T {
  const lang = useLang();
  return useMemo(() => textIn(lang), [lang]);
}

/**
 * A team's name to show. The names the scoreboard gives when none is typed are kept in matches
 * in Traditional Chinese; they are shown in the language on screen. Typed names show as typed.
 */
export const teamName = (name: string, team: Team, lang: Lang) => (name === DEFAULT_TEAM_NAMES[team] ? tr(TEAM[team].name, lang) : name);

/** The voice a language's scores are read out in. */
export const speechLang = (lang: Lang) => (lang === "zh" ? "zh-TW" : lang === "zh-Hans" ? "zh-CN" : localeOf(lang).html);

/**
 * The scoreboard in the language of its address (/score, /en/score). The language menu changes
 * it in place, as on the course, so a form half filled in stays and it works with no signal.
 */
export function ScoreLang({ lang, children }: { lang: Lang; children: ReactNode }) {
  useServedLang(lang);
  return (
    <PageLang value={lang}>
      <FollowLang />
      {children}
    </PageLang>
  );
}

/** Keeps the page's language, title and address with the language menu, and remembers a choice made there. */
function FollowLang() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = localeOf(lang).html;
    document.title = tr(PAGE_TITLE, lang);
  }, [lang]);

  // Whether the scoreboard is on screen. It stays mounted out of view once left, and a language
  // another page opens in is that page's, not a new address for this one (see useAppState).
  const front = useRef(false);
  useLayoutEffect(() => {
    front.current = true;
    return () => {
      front.current = false;
    };
  }, []);
  useEffect(
    () =>
      useLangStore.subscribe((s, prev) => {
        if (s.lang === prev.lang || !front.current) return;
        window.history.replaceState(null, "", `${pathFor(s.lang, "/score")}${window.location.search}${window.location.hash}`);
        document.cookie = `${LANG_COOKIE}=${s.lang}; path=/; max-age=31536000; samesite=lax`;
      }),
    [],
  );
  return null;
}
