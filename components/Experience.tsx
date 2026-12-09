"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { Analytics } from "@vercel/analytics/react";
import { unlockAudio } from "@/lib/sound";
import { useApp } from "@/lib/store";
import type { Bilingual, Lang } from "@/lib/zones";
import { Hud } from "./ui/Hud";
import { Labels } from "./ui/Labels";
import { Loader } from "./ui/Loader";
import { SceneCover } from "./ui/SceneCover";
import { useAppState, useRestored } from "./useAppState";
import { useKeyboard } from "./useKeyboard";
import { useLessonProgress } from "./useLessonProgress";
import { usePwa } from "./usePwa";

const COPY = {
  title: { zh: "PickleFun | 匹克坊", en: "PickleFun | Pickleball starter simulator" },
} satisfies Record<string, Bilingual>;

const HTML_LANG: Record<Lang, string> = { zh: "zh-Hant", en: "en" };

// three.js needs WebGL and `document`, so the scene only ever renders in the browser.
// The loading screen covers it until it is up.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

/** Keeps the page title and the document's language in step with the chosen language. */
function useDocumentLanguage() {
  const lang = useApp((s) => s.lang);
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
    document.title = COPY.title[lang];
  }, [lang]);
}

/**
 * The whole course is one page, so each chapter is reported as a page of its own
 * (/tour, /serve, …): the dashboard then shows how far people get. Nothing is sent
 * until the chapter from the address is in place, so a shared link never logs the
 * first chapter by mistake.
 */
function ChapterAnalytics() {
  const restored = useRestored();
  const chapter = useApp((s) => s.chapter);
  if (!restored) return null;
  return <Analytics route={`/${chapter}`} path={`/${chapter}`} />;
}

/** Sound can only start after the visitor interacts with the page, so every tap or key press makes sure it is on. */
function useAudioUnlock() {
  useEffect(() => {
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("pointerdown", unlockAudio, opts);
    window.addEventListener("keydown", unlockAudio, opts);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio, opts);
      window.removeEventListener("keydown", unlockAudio, opts);
    };
  }, []);
}

export default function Experience() {
  useAppState();
  useAudioUnlock();
  useDocumentLanguage();
  useKeyboard();
  useLessonProgress();
  usePwa();
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-slate-900">
      <div className="absolute inset-0 isolate">
        <Scene />
      </div>
      <Labels />
      <SceneCover />
      <Hud />
      <Loader />
      <ChapterAnalytics />
    </main>
  );
}
