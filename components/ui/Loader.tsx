"use client";

import { useEffect, useState } from "react";
import { useBoot } from "@/lib/boot";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { useRestored } from "../useAppState";
import { Logo } from "./Logo";

const COPY = {
  code: { zh: "下載球場中…", en: "Downloading the court…" },
  build: { zh: "搭建球場中…", en: "Building the court…" },
  sub: { zh: "一起匹克坊，打球沒煩惱！", en: "Pickleball, made easy" },
} satisfies Record<string, Bilingual>;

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
  const lang = useApp((s) => s.lang);
  const [progress, setProgress] = useState(0.06);
  const [gone, setGone] = useState(false);

  // Downloading the scene and compiling it cannot be measured, so the bar eases towards
  // a ceiling for each stage and jumps ahead as a stage finishes.
  useEffect(() => {
    if (ready) return;
    const ceiling = canvas ? 0.94 : 0.62;
    const id = setInterval(() => setProgress((p) => p + (ceiling - p) * 0.06), 100);
    return () => clearInterval(id);
  }, [canvas, ready]);

  // Once the court is up, fade out, then leave the page.
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(id);
  }, [ready]);

  if (gone) return null;
  const shown = ready ? 1 : progress;
  return (
    <div
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_center,#1e293b_0%,#020617_75%)] transition-opacity duration-500 ${
        ready ? "pointer-events-none opacity-0" : ""
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-20 w-20">
          <Logo className="loader-ball absolute inset-x-0 top-0 h-16 w-16 mx-auto" />
          <span className="loader-shadow absolute bottom-0 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" aria-hidden />
        </div>
        <p className="font-brand text-4xl font-extrabold leading-none text-white">
          Pickle<span className="text-lime-300">Fun</span>
        </p>
        <p className={`h-5 text-sm text-slate-400 transition-opacity ${restored ? "opacity-100" : "opacity-0"}`}>{COPY.sub[lang]}</p>
      </div>
      <div className="flex w-56 flex-col items-center gap-2">
        <div
          role="progressbar"
          aria-label={restored ? (canvas ? COPY.build : COPY.code)[lang] : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shown * 100)}
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full rounded-full bg-lime-300 transition-[width] duration-200 ease-out" style={{ width: `${shown * 100}%` }} />
        </div>
        <p className={`h-4 text-xs text-slate-500 transition-opacity ${restored ? "opacity-100" : "opacity-0"}`} aria-hidden>
          {(canvas ? COPY.build : COPY.code)[lang]}
        </p>
      </div>
    </div>
  );
}
