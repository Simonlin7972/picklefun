"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/lib/store";
import type { Bilingual, Lang } from "@/lib/zones";
import { Hud } from "./ui/Hud";
import { Labels } from "./ui/Labels";

const COPY = {
  loading: { zh: "載入球場中…", en: "Loading the court…" },
  title: { zh: "PickleFun｜匹克球規則 3D 互動教學", en: "PickleFun | Pickleball rules in 3D" },
} satisfies Record<string, Bilingual>;

const HTML_LANG: Record<Lang, string> = { zh: "zh-Hant", en: "en" };
const STORAGE_KEY = "picklefun.lang";

function Loading() {
  const lang = useApp((s) => s.lang);
  return <div className="flex h-full items-center justify-center text-sm text-slate-300">{COPY.loading[lang]}</div>;
}

// three.js needs WebGL and `document`, so the scene only ever renders in the browser.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false, loading: () => <Loading /> });

/**
 * Remembers the chosen language between visits, and keeps the page title and the
 * document's language in step with it. A first visit opens in Chinese, whatever the
 * browser's language: many readers in Taiwan run an English browser.
 */
function useLanguage() {
  const lang = useApp((s) => s.lang);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") useApp.getState().setLang(saved);
    // Later changes are saved; this subscription starts after the restore, so it never overwrites it.
    return useApp.subscribe((s, prev) => {
      if (s.lang !== prev.lang) localStorage.setItem(STORAGE_KEY, s.lang);
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
    document.title = COPY.title[lang];
  }, [lang]);
}

export default function Experience() {
  useLanguage();
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-slate-900">
      <div className="absolute inset-0 isolate">
        <Scene />
      </div>
      <Labels />
      <Hud />
    </main>
  );
}
