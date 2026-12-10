"use client";

import { useEffect, useState } from "react";
import { bucket, track } from "@/lib/analytics";
import { useBoot } from "@/lib/boot";
import type { Bilingual } from "@/lib/zones";
import { useRestored } from "../useAppState";
import { Logo } from "./Logo";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  code: { zh: "下載球場中…", en: "Downloading the court…", ja: "コートをダウンロード中…", vi: "Đang tải sân…", es: "Descargando la pista…" },
  build: { zh: "搭建球場中…", en: "Building the court…", ja: "コートを組み立て中…", vi: "Đang dựng sân…", es: "Construyendo la pista…" },
  sub: { zh: "一起匹克坊，打球沒煩惱！", en: "Pickleball, made easy", ja: "ピックルボールを、かんたんに", vi: "Chơi pickleball thật dễ", es: "Pickleball, fácil" },
} satisfies Record<string, Bilingual>;

/** The least time the loading screen stays up, so a quick start reads as loading and not as a flash. */
const MIN_MS = 2600;

/**
 * Covers the page with the brand and a progress bar until the 3D court is on screen,
 * so nobody stares at a blank canvas. It is in the server-rendered page, so it shows
 * before any script has run.
 */
export function Loader() {
  const canvas = useBoot((s) => s.canvas);
  const ready = useBoot((s) => s.ready);
  // The language is only known once the address and saved preferences are read, so words wait for that.
  const restored = useRestored();
  const lang = useLang();
  const [progress, setProgress] = useState(0.06);
  const [held, setHeld] = useState(true);
  const [gone, setGone] = useState(false);
  const done = ready && !held;

  useEffect(() => {
    const id = setTimeout(() => setHeld(false), MIN_MS);
    return () => clearTimeout(id);
  }, []);

  // Downloading the scene and compiling it cannot be measured, so the bar eases towards
  // a ceiling for each stage and jumps ahead as a stage finishes.
  useEffect(() => {
    if (done) return;
    const ceiling = canvas ? 0.94 : 0.62;
    const id = setInterval(() => setProgress((p) => p + (ceiling - p) * 0.06), 100);
    return () => clearInterval(id);
  }, [canvas, done]);

  // How long people wait for the court, from the first byte of the page: slow phones give up here.
  useEffect(() => {
    if (ready) track("scene_ready", { ms: bucket(performance.now(), [2000, 4000, 6000, 10000, 20000]) });
  }, [ready]);

  // Once the court is up, fade out, then leave the page.
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(id);
  }, [done]);

  if (gone) return null;
  const shown = done ? 1 : progress;
  // The words follow the bar, so a court that is up at once still reads as two stages.
  const stage = canvas && progress > 0.5 ? COPY.build : COPY.code;
  return (
    <div
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_center,var(--color-page-glow)_0%,var(--color-page)_75%)] transition-opacity duration-500 ${
        done ? "pointer-events-none opacity-0" : ""
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        {/* The ball's lowest point is 2.5px above the bottom of its box, so the shadow is centred there, behind it. */}
        <div className="relative h-[68px] w-16">
          <span className="loader-shadow absolute left-1/2 top-[58px] h-2 w-11 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" aria-hidden />
          <Logo className="loader-ball absolute left-0 top-0 h-16 w-16" />
        </div>
        <p className="font-brand text-4xl font-extrabold leading-none text-ink">
          Pickle<span className="text-accent">Fun</span>
        </p>
        <p className={`h-5 text-sm text-ink-caption transition-opacity ${restored ? "opacity-100" : "opacity-0"}`}>{tr(COPY.sub, lang)}</p>
      </div>
      <div className="flex w-56 flex-col items-center gap-2">
        <div
          role="progressbar"
          aria-label={restored ? tr(stage, lang) : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shown * 100)}
          className="h-1.5 w-full overflow-hidden rounded-full bg-fill-strong"
        >
          <div className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out" style={{ width: `${shown * 100}%` }} />
        </div>
        <p className={`h-4 text-xs text-ink-hint transition-opacity ${restored ? "opacity-100" : "opacity-0"}`} aria-hidden>
          {tr(stage, lang)}
        </p>
      </div>
    </div>
  );
}
