"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fill, LANG_COOKIE, localeOf, tr, type Lang, type Text } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { TEAM } from "@/lib/teams";
import type { Team } from "@/lib/scoring";
import { DEFAULT_TEAM_NAMES } from "@/lib/scoreboard";
import { PageLang, useLang } from "../useLang";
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
 * The scoreboard in a language: the server picks it from the language the visitor last chose on
 * the site, or their browser's; the language menu changes it in place and remembers the choice.
 */
export function ScoreLang({ lang, children }: { lang: Lang; children: ReactNode }) {
  // In the browser the store starts in the page's language before anything reads it, so the
  // first render matches the server's.
  useState(() => {
    if (typeof window !== "undefined") useApp.setState({ lang });
  });
  return (
    <PageLang value={lang}>
      <RememberLang />
      {children}
    </PageLang>
  );
}

function RememberLang() {
  const lang = useLang();
  const first = useRef(lang);
  // The page's language and title follow the language menu; a choice made here is remembered.
  useEffect(() => {
    document.documentElement.lang = localeOf(lang).html;
    document.title = tr(PAGE_TITLE, lang);
    if (lang === first.current) return;
    first.current = lang;
    document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  }, [lang]);
  return null;
}
