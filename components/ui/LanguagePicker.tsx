"use client";

import type { ReactNode } from "react";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { Translate } from "./icons";
import { glassTrigger, Menu, MenuItem } from "./primitives";
import { ENABLED_LOCALES, localeOf, switchPathFor, tr, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";

const LABEL: Bilingual = { zh: "語言", en: "Language", ja: "言語", vi: "Ngôn ngữ", es: "Idioma", ko: "언어" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" };

/**
 * The language menu every page shares: a round button opening a list of languages, each
 * written in itself — a dropdown on a desk, a sheet on a phone.
 */
function LanguageMenu({ lang, className = "relative", children }: { lang: Lang; className?: string; children: ReactNode }) {
  return (
    <Menu
      kind="listbox"
      label={tr(LABEL, lang)}
      closeLabel={tr(CLOSE, lang)}
      caption
      className={className}
      panelClassName="min-w-44"
      button={(props, open) => (
        <button
          {...props}
          aria-label={`${tr(LABEL, lang)}: ${localeOf(lang).name}`}
          title={tr(LABEL, lang)}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full pointer-coarse:h-11 pointer-coarse:w-11 ${glassTrigger(open)}`}
        >
          <Translate className="h-5 w-5" />
        </button>
      )}
    >
      {children}
    </Menu>
  );
}

/** On the court and the tools: every language the site speaks, switched in place. */
export function LanguagePicker() {
  const lang = useLang();
  const setLang = useApp((s) => s.setLang);
  return (
    <LanguageMenu lang={lang}>
      {ENABLED_LOCALES.map((l) => (
        <MenuItem key={l.id} selected={l.id === lang} lang={l.html} onSelect={() => setLang(l.id)}>
          {l.name}
        </MenuItem>
      ))}
    </LanguageMenu>
  );
}

/**
 * On the articles' light pages: only the languages the page is written in, each a link to
 * the same page in that language.
 */
export function LanguageLinks({ lang, langs, path }: { lang: Lang; langs: Lang[]; path: string }) {
  return (
    <LanguageMenu lang={lang} className="relative theme-paper">
      {langs.map((l) => (
        <MenuItem key={l} href={switchPathFor(l, path)} selected={l === lang} lang={localeOf(l).html}>
          {localeOf(l).name}
        </MenuItem>
      ))}
    </LanguageMenu>
  );
}
