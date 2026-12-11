"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Analytics } from "@vercel/analytics/react";
import { skipInternal } from "@/lib/analytics";
import { isCapture } from "@/lib/capture";
import { unlockAudio } from "@/lib/sound";
import { useApp } from "@/lib/store";
import { SITE_TITLE } from "@/lib/site";
import { Hud } from "./ui/Hud";
import { Labels } from "./ui/Labels";
import { Loader } from "./ui/Loader";
import { SceneCover } from "./ui/SceneCover";
import { SponsorDialog, SponsorThanks } from "./ui/Sponsor";
import { useAppState, useRestored } from "./useAppState";
import { useKeyboard } from "./useKeyboard";
import { useLessonProgress } from "./useLessonProgress";
import { usePwa } from "./usePwa";
import { localeOf, tr, type Lang } from "@/lib/i18n";
import { PageLang, useLang } from "./useLang";

// three.js needs WebGL and `document`, so the scene only ever renders in the browser.
// The loading screen covers it until it is up.
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

/** Keeps the page title and the document's language in step with the chosen language. */
function useDocumentLanguage() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = localeOf(lang).html;
    document.title = tr(SITE_TITLE, lang);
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
  return <Analytics route={`/${chapter}`} path={`/${chapter}`} beforeSend={skipInternal} />;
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

/** The address does not change while the page is open, so there is nothing to listen for. */
const subscribeNever = () => () => {};

export default function Experience({ lang }: { lang: Lang }) {
  // In the browser the store starts in the page's language before anything reads it,
  // so the first render matches the server's; the language menu changes it from there.
  useState(() => {
    if (typeof window !== "undefined") useApp.setState({ lang });
  });
  useAppState(lang);
  useAudioUnlock();
  useDocumentLanguage();
  useKeyboard();
  useLessonProgress();
  usePwa();
  // Recording an article clip shows the court alone, with nothing over it and nothing
  // reported. Read after the first render, which has to match the server's.
  const capture = useSyncExternalStore(subscribeNever, isCapture, () => false);
  return (
    <PageLang value={lang}>
      <main className="relative h-dvh w-full overflow-hidden bg-slate-900">
        <div className="absolute inset-0 isolate">
          <Scene />
        </div>
        {!capture && (
          <>
            <Labels />
            <SceneCover />
            <Hud />
            <Loader />
            <ChapterAnalytics />
            <SponsorDialog />
            {/* Inside this component, so it reads the address before useAppState rewrites it. */}
            <SponsorThanks />
          </>
        )}
      </main>
    </PageLang>
  );
}
