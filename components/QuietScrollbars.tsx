"use client";

import { useEffect } from "react";

/** How long a scrollbar stays after the last scroll. */
const LINGER_MS = 900;

/**
 * Scrollbars are thin and out of sight until something scrolls (see globals.css): while a
 * panel or the page is scrolling it carries `data-scrolling`, which shows its thumb, and the
 * mark goes a moment after the scrolling stops.
 */
export function QuietScrollbars() {
  useEffect(() => {
    const timers = new Map<Element, number>();
    const onScroll = (e: Event) => {
      const el = e.target === document ? document.documentElement : e.target;
      if (!(el instanceof Element)) return;
      el.setAttribute("data-scrolling", "");
      window.clearTimeout(timers.get(el));
      timers.set(
        el,
        window.setTimeout(() => {
          el.removeAttribute("data-scrolling");
          timers.delete(el);
        }, LINGER_MS),
      );
    };
    // Scrolling does not bubble, so one listener catches every scroller on its way down.
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);
  return null;
}
