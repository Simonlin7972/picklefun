"use client";

import { useEffect } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { useApp } from "@/lib/store";

/** Places where the arrow keys and Space already mean something. */
const OWNS_KEYS = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role=slider], [role=menu], [role=listbox], [role=radiogroup]";
/** Space presses these. */
const PRESSABLE = "button, a[href], summary, [role=button], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio], [role=option], [role=tab]";

/** Plays or pauses whatever the current chapter is showing. */
function togglePlayback() {
  const s = useApp.getState();
  if (s.chapter === "score") {
    // In "you decide" mode each rally starts from its own buttons, so there is nothing to toggle.
    if (s.scoreMode === "sim") s.toggleMatchPlay();
    return;
  }
  if (s.chapter === "quiz" && s.quizMode === "call") {
    // Space starts the question's rally, the same as its button.
    s.playCallRally();
    return;
  }
  if (!s.rally) return;
  if (s.playing) s.pause();
  else s.play();
}

/** ← and → move between chapters; Space plays or pauses the demonstration. */
export function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      // An open dialog (the about popup) keeps the keyboard to itself.
      if (document.querySelector("dialog[open]")) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest(OWNS_KEYS)) return;

      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const s = useApp.getState();
        const at = CHAPTERS.findIndex((c) => c.id === s.chapter);
        const next = CHAPTERS[at + (e.key === "ArrowRight" ? 1 : -1)];
        if (next) s.setChapter(next.id);
        e.preventDefault();
      } else if (e.key === " ") {
        // A control reached with the keyboard keeps Space. One that merely kept focus after a
        // mouse click does not, or Space would click the last chapter tab again.
        if (target?.closest(PRESSABLE) && target.matches(":focus-visible")) return;
        // The button would still be clicked when Space comes back up, so let go of it first.
        if (target instanceof HTMLElement && target !== document.body) target.blur();
        togglePlayback();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
