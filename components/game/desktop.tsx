"use client";

import { useMemo, useSyncExternalStore } from "react";
import { encode } from "uqr";
import { tr } from "@/lib/i18n";
import { CARD } from "@/lib/tokens";
import { useLang } from "../useLang";
import { COPY } from "./copy";

/**
 * How tall a mouse drag's "screen" is taken to be, in CSS pixels. A swipe's length and speed are
 * measured in screen heights, which on a phone is the finger's reach; a desktop window is far
 * taller than a hand moves a mouse, so a drag is measured against a phone-sized screen instead.
 */
export const MOUSE_H = 640;

/** The height to measure a swipe against, by what made it. */
export const swipeHeight = (pointerType: string) => (pointerType === "mouse" ? MOUSE_H : window.innerHeight);

const FINE = "(hover: hover) and (pointer: fine)";

/** True on a computer with a mouse or trackpad, false on a phone or tablet (and before the page has run). */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(FINE);
      query.addEventListener("change", change);
      return () => query.removeEventListener("change", change);
    },
    () => window.matchMedia(FINE).matches,
    () => false,
  );
}

/** A QR code to carry the game over to a phone, where a finger plays it better than a mouse. */
export function PhoneQr({ className = "" }: { className?: string }) {
  const lang = useLang();
  const link = `${window.location.origin}/game?from=desktop`;
  const path = useMemo(() => {
    const { data } = encode(link, { ecc: "M", border: 0 });
    let d = "";
    data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)));
    return { d, n: data.length };
  }, [link]);
  return (
    <div className={`flex w-44 flex-col items-center gap-2 rounded-2xl bg-glass p-3 text-center ring-1 ring-hairline backdrop-blur-md ${className}`}>
      <div className="rounded-xl bg-white p-2.5">
        <svg viewBox={`0 0 ${path.n} ${path.n}`} className="h-28 w-28" shapeRendering="crispEdges" role="img" aria-label={tr(COPY.phoneCode, lang)}>
          <path d={path.d} fill={CARD.ink} />
        </svg>
      </div>
      <div className="text-sm font-bold">{tr(COPY.phoneTitle, lang)}</div>
      <div className="text-balance text-xs leading-snug text-ink/70">{tr(COPY.phoneWhy, lang)}</div>
    </div>
  );
}
