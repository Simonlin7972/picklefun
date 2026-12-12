"use client";

import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { Translate } from "./icons";
import { glassTrigger, Menu, MenuItem } from "./primitives";
import { ENABLED_LOCALES, localeOf, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const LABEL: Bilingual = { zh: "語言", en: "Language", ja: "言語", vi: "Ngôn ngữ", es: "Idioma", ko: "언어" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" };

/**
 * The language menu: a round button beside the location menu, opening a list of every
 * language the site speaks, each written in itself.
 */
export function LanguagePicker() {
  const lang = useLang();
  const setLang = useApp((s) => s.setLang);
  return (
    <Menu
      kind="listbox"
      label={tr(LABEL, lang)}
      closeLabel={tr(CLOSE, lang)}
      caption
      panelClassName="min-w-44"
      button={(props, open) => (
        <button
          {...props}
          aria-label={`${tr(LABEL, lang)}: ${localeOf(lang).name}`}
          title={tr(LABEL, lang)}
          className={`flex h-10 w-10 items-center justify-center rounded-full pointer-coarse:h-11 pointer-coarse:w-11 ${glassTrigger(open)}`}
        >
          <Translate className="h-5 w-5" />
        </button>
      )}
    >
      {ENABLED_LOCALES.map((l) => (
        <MenuItem key={l.id} selected={l.id === lang} lang={l.html} onSelect={() => setLang(l.id)}>
          {l.name}
        </MenuItem>
      ))}
    </Menu>
  );
}
