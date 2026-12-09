"use client";

import { useEffect } from "react";
import { useProgress } from "@/lib/progress";
import { useApp, type AppState, type ChapterId } from "@/lib/store";

/** Chapters with nothing to play count as read after this long on them. */
const READ_MS: Partial<Record<ChapterId, number>> = { tour: 20000 };

/** Chapters that play a demonstration count as seen once it reaches its last step. */
const DEMOS: ChapterId[] = ["serve", "bounce", "kitchen", "strokes", "position", "cases"];

/** Ticks off a lesson chapter once the visitor has seen it through. */
export function useLessonProgress() {
  useEffect(() => {
    const { load, mark } = useProgress.getState();
    load();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const check = (s: AppState, prev?: AppState) => {
      const { chapter } = s;
      if (chapter !== prev?.chapter) {
        clearTimeout(timer);
        const wait = READ_MS[chapter];
        if (wait) timer = setTimeout(() => mark(chapter), wait);
      }
      // Opening a part of the court is the tour doing its job.
      if (chapter === "tour" && s.selected) mark("tour");
      if (DEMOS.includes(chapter) && s.rally && s.step === s.rally.steps.length - 1) mark(chapter);
      if (chapter === "score" && s.matchLog.length > 0) mark("score");
    };

    check(useApp.getState());
    const stop = useApp.subscribe(check);
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, []);
}
