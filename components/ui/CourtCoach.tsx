"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useBoot } from "@/lib/boot";
import { useOnboarding } from "@/lib/onboarding";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ArrowsClockwise, HandTap, type Icon } from "./icons";
import { useRestored } from "../useAppState";
import { useWelcomeOpen } from "./Welcome";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  tapMouse: {
    zh: "點球場上任何一塊看看",
    en: "Click any part of the court",
    ja: "コートのどこかをクリックしてみよう",
    vi: "Thử nhấp vào một vùng bất kỳ trên sân",
    es: "Haz clic en cualquier zona de la pista",
    ko: "코트 아무 곳이나 클릭해 보세요",
  },
  tapTouch: {
    zh: "點球場上任何一塊看看",
    en: "Tap any part of the court",
    ja: "コートのどこかをタップしてみよう",
    vi: "Thử chạm vào một vùng bất kỳ trên sân",
    es: "Toca cualquier zona de la pista",
    ko: "코트 아무 곳이나 탭해 보세요",
  },
  dragMouse: {
    zh: "按住拖曳，換個角度看",
    en: "Drag to look from another angle",
    ja: "ドラッグして別の角度から見てみよう",
    vi: "Kéo để xem từ góc khác",
    es: "Arrastra para verla desde otro ángulo",
    ko: "드래그해서 다른 각도로 보세요",
  },
  dragTouch: {
    zh: "單指拖曳，換個角度看",
    en: "Drag with one finger to look from another angle",
    ja: "1本指でドラッグして別の角度から見てみよう",
    vi: "Kéo một ngón để xem từ góc khác",
    es: "Arrastra con un dedo para verla desde otro ángulo",
    ko: "한 손가락으로 드래그해 다른 각도로 보세요",
  },
} satisfies Record<string, Bilingual>;

/** How far a press on the court has to move to count as turning it. */
const DRAG_PX = 24;
/** The turning hint steps aside after this long, so it does not sit on the court for good. */
const DRAG_HINT_MS = 9000;

const subscribeNothing = () => () => {};
const coarse = () => matchMedia("(pointer: coarse)").matches;

/** Calls `onDrag` the first time a press on the 3D court moves far enough to turn it. */
function useCourtDrag(active: boolean, onDrag: () => void) {
  useEffect(() => {
    if (!active) return;
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      start = e.target instanceof HTMLCanvasElement ? { x: e.clientX, y: e.clientY } : null;
    };
    const move = (e: PointerEvent) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_PX) {
        start = null;
        onDrag();
      }
    };
    const up = () => {
      start = null;
    };
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("pointerdown", down, opts);
    window.addEventListener("pointermove", move, opts);
    window.addEventListener("pointerup", up, opts);
    window.addEventListener("pointercancel", up, opts);
    return () => {
      window.removeEventListener("pointerdown", down, opts);
      window.removeEventListener("pointermove", move, opts);
      window.removeEventListener("pointerup", up, opts);
      window.removeEventListener("pointercancel", up, opts);
    };
  }, [active, onDrag]);
}

function Pill({ icon: Glyph, text, motion }: { icon: Icon; text: string; motion: string }) {
  return (
    <div
      role="status"
      className="hint-in flex items-center gap-2.5 rounded-full bg-glass-popover py-2 pl-2.5 pr-4 text-sm font-medium text-ink shadow-lg shadow-black/30 ring-1 ring-accent/40 backdrop-blur-md"
    >
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/25 motion-reduce:hidden" aria-hidden />
        <Glyph className={`relative h-5 w-5 text-accent ${motion}`} />
      </span>
      {text}
    </div>
  );
}

/**
 * Two hints over the court for a first visit, one at a time, each gone once it has been
 * followed: in the court tour, tap a part of the court; then, drag to turn the view. They
 * wait for the welcome to close, and let clicks through to the court beneath.
 */
export function CourtCoach() {
  const lang = useLang();
  const touch = useSyncExternalStore(subscribeNothing, coarse, () => false);
  const welcome = useWelcomeOpen();
  const restored = useRestored();
  const courtUp = useBoot((s) => s.ready);
  const loaded = useOnboarding((s) => s.loaded);
  const dragged = useOnboarding((s) => s.dragged);
  const dragDone = useOnboarding((s) => s.dragDone);
  const intent = useOnboarding((s) => s.intent);
  const tapped = useOnboarding((s) => s.tapped);
  const tapDone = useOnboarding((s) => s.tapDone);
  const chapter = useApp((s) => s.chapter);
  const selected = useApp((s) => s.selected);
  // Nothing until the court is on screen, and the welcome asks first: anything else would talk over it.
  const ready = loaded && restored && courtUp && !welcome;

  // Tapping the court is for those who answered the welcome: a visitor from before it, or one
  // sent to a particular chapter, has found their way already.
  const tapHint = ready && !!intent && chapter === "tour" && !selected && !tapped;
  useEffect(() => {
    if (selected) tapDone();
  }, [selected, tapDone]);
  const dragHint = ready && !tapHint && !dragged;
  useCourtDrag(ready && !dragged, dragDone);

  // Once it shows, the turning hint has a few seconds; seen and not followed still counts as done.
  useEffect(() => {
    if (!dragHint) return;
    const id = setTimeout(dragDone, DRAG_HINT_MS);
    return () => clearTimeout(id);
  }, [dragHint, dragDone]);

  const hint = tapHint
    ? { icon: HandTap, text: touch ? COPY.tapTouch : COPY.tapMouse, motion: "coach-tap" }
    : dragHint
      ? { icon: ArrowsClockwise, text: touch ? COPY.dragTouch : COPY.dragMouse, motion: "coach-sway" }
      : null;
  if (!hint) return null;
  return (
    // Centred on the screen whatever else is open, just under the top bar.
    <div className="pointer-events-none absolute inset-x-0 top-20 z-10 flex justify-center px-edge side:top-edge">
      <Pill key={hint.text.en} icon={hint.icon} text={tr(hint.text, lang)} motion={hint.motion} />
    </div>
  );
}
