"use client";

import { localeOf, switchPathFor, tr, type Lang } from "@/lib/i18n";
import type { Bilingual } from "@/lib/zones";
import { ChevronDown, Translate } from "../ui/icons";
import { glassTrigger, Menu, MenuItem } from "../ui/primitives";

const LABEL: Bilingual = { zh: "語言", en: "Language", ja: "言語", vi: "Ngôn ngữ", es: "Idioma", ko: "언어" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" };

/**
 * The languages an article is written in, as a menu on the article's light page: a dropdown on a
 * desk, a sheet on a phone. Each row is a link to the article in that language, named in itself.
 */
export function ArticleLanguages({ lang, langs, path, className = "" }: { lang: Lang; langs: Lang[]; path: string; className?: string }) {
  return (
    <Menu
      kind="listbox"
      label={tr(LABEL, lang)}
      closeLabel={tr(CLOSE, lang)}
      caption
      className={`relative theme-paper ${className}`}
      panelClassName="min-w-44"
      button={(props, open) => (
        <button
          {...props}
          aria-label={`${tr(LABEL, lang)}: ${localeOf(lang).name}`}
          className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full pl-2.5 pr-2 text-sm font-semibold text-ink shadow-sm ${glassTrigger(open)}`}
        >
          <Translate className="h-4.5 w-4.5 shrink-0" />
          <span className="whitespace-nowrap">{localeOf(lang).name}</span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    >
      {langs.map((l) => (
        <MenuItem key={l} href={switchPathFor(l, path)} selected={l === lang} lang={localeOf(l).html}>
          {localeOf(l).name}
        </MenuItem>
      ))}
    </Menu>
  );
}
