"use client";

import { useState } from "react";
import { COVER_MS, useBoot } from "@/lib/boot";
import { SCENES, type SceneId } from "@/lib/scenes";
import type { Bilingual } from "@/lib/zones";
import { Logo } from "./Logo";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = { going: { zh: "前往", en: "Heading to", ja: "移動先", vi: "Đang đến", es: "Rumbo a", ko: "이동 중" } } satisfies Record<string, Bilingual>;

/**
 * Covers the court while another location is built, with the bouncing ball of the loading
 * screen and where it is going, so the moment the 3D view is busy reads as loading. It sits
 * over everything on the page (the court's labels and the panels too), under only the first loading screen.
 */
export function SceneCover() {
  const switching = useBoot((s) => s.switching);
  const lang = useLang();
  // Keeps the name while the cover fades out.
  const [shown, setShown] = useState<SceneId | null>(switching);
  if (switching && switching !== shown) setShown(switching);
  const on = switching !== null;
  return (
    <div
      role="status"
      aria-live="polite"
      style={{ transitionDuration: `${on ? COVER_MS : 420}ms` }}
      className={`absolute inset-0 z-[45] flex flex-col items-center justify-center gap-3 bg-glass-sheet backdrop-blur-sm transition-opacity ease-out ${
        on ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {shown && (
        <>
          <div className="relative h-[52px] w-12" aria-hidden>
            <span className="loader-shadow absolute left-1/2 top-11 h-1.5 w-8 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" />
            <Logo className="loader-ball absolute left-0 top-0 h-12 w-12" />
          </div>
          <p className="text-sm font-medium text-ink/90">
            {tr(COPY.going, lang)} {tr(SCENES[shown].name, lang)}…
          </p>
        </>
      )}
    </div>
  );
}
