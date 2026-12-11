"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

/** How long each tip stays up, in milliseconds. */
const EVERY = 2000;

const CALM = "(prefers-reduced-motion: reduce)";

function useCalm(): boolean {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(CALM);
      query.addEventListener("change", change);
      return () => query.removeEventListener("change", change);
    },
    () => window.matchMedia(CALM).matches,
    () => false,
  );
}

/**
 * The how-to-play tips, one line at a time, each rolling up out of the way of the next, with a dot
 * for each so it is plain there are more. Hovering holds it; a dot jumps to its tip. Screen readers
 * get the whole list at once instead of a line that keeps changing.
 */
export function TipTicker({ tips, label, wide = false, className = "" }: { tips: ReactNode[]; label: (n: number) => string; wide?: boolean; className?: string }) {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const calm = useCalm();
  const n = tips.length;
  // Chinese and Japanese fit a phone's line; the other languages run longer and get two.
  const lines = wide ? 2 : 1;

  useEffect(() => {
    if (held) return;
    const id = setTimeout(() => setAt((i) => (i + 1) % n), EVERY);
    return () => clearTimeout(id);
  }, [at, held, n]);

  return (
    <div className={className} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <ul className="sr-only">
        {tips.map((tip, i) => (
          <li key={i}>{tip}</li>
        ))}
      </ul>
      <div className={`relative overflow-hidden text-center text-sm leading-5 text-ink/90 md:text-base md:leading-7 ${lines > 1 ? "h-10 md:h-7" : "h-6 md:h-7"}`} aria-hidden>
        {tips.map((tip, i) => {
          // The tip showing sits in the middle; the one before has rolled up, the rest wait below.
          const offset = i === at ? 0 : i === (at - 1 + n) % n ? -1 : 1;
          return (
            <div
              key={i}
              className={`absolute inset-0 flex items-center justify-center text-balance transition-[transform,opacity] ease-out ${calm ? "duration-300" : "duration-[400ms]"}`}
              style={{ transform: calm ? undefined : `translateY(${offset * 100}%)`, opacity: offset === 0 ? 1 : 0 }}
            >
              {tip}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {tips.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={label(i + 1)}
            aria-current={i === at}
            onClick={() => setAt(i)}
            className="group flex h-4 items-center px-0.5"
          >
            <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === at ? "w-4 bg-accent" : "w-1.5 bg-white/30 group-hover:bg-white/50"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
