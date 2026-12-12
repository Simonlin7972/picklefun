"use client";

import type { CSSProperties } from "react";
import { SPECIALS, SPECIAL_MULT, type Special } from "@/lib/game/special";
import type { Lang } from "@/lib/i18n";
import { tr } from "@/lib/i18n";
import { alpha } from "@/lib/tokens";
import { LOOKS } from "../scene/Player";

/**
 * How each power shot's name comes on: thunder jolts, the rocket shoots in, the ghost drifts in out
 * of a blur, the post shot swings round, the meteor drops, the blink glitches, the split comes
 * together from three, the Erne leaps, the tweener flips over and the team-up closes in.
 */
const ENTRANCE: Record<Special, string> = {
  thunder: "fp-jolt 0.5s ease-out both",
  rocket: "fp-shoot 0.4s cubic-bezier(.2,.9,.3,1.2) both",
  ghost: "fp-haunt 0.7s ease-out both",
  post: "fp-swing 0.55s cubic-bezier(.2,.9,.3,1.3) both",
  meteor: "fp-drop 0.55s cubic-bezier(.3,1.4,.5,1) both",
  blink: "fp-glitch 0.45s steps(1) both",
  split: "fp-split 0.55s ease-out both",
  erne: "fp-leap 0.55s ease-out both",
  tweener: "fp-flip 0.6s ease-out both",
  duo: "fp-pair 0.55s ease-out both",
};

export const CUT_IN_KEYFRAMES = `
@keyframes fp-flash { from { opacity: 0.75 } to { opacity: 0 } }
@keyframes fp-dim { 0% { opacity: 0 } 12% { opacity: 1 } 70% { opacity: 1 } to { opacity: 0 } }
@keyframes fp-lines { from { opacity: 0.9; transform: scale(1.25) rotate(0deg) } to { opacity: 0; transform: scale(1) rotate(6deg) } }
@keyframes fp-band { 0% { transform: translateX(-115%) skewY(-6deg) } 18% { transform: translateX(0) skewY(-6deg) } 78% { transform: translateX(0) skewY(-6deg); opacity: 1 } to { transform: translateX(115%) skewY(-6deg); opacity: 0 } }
@keyframes fp-band-calm { 0% { opacity: 0 } 15% { opacity: 1 } 78% { opacity: 1 } to { opacity: 0 } }
@keyframes fp-jolt { 0% { opacity: 0; transform: scale(1.6) } 20% { opacity: 1; transform: translate(-6px, 3px) scale(1) } 30% { transform: translate(5px, -4px) } 40% { transform: translate(-4px, 2px) } 50% { transform: translate(3px, -1px) } to { transform: none } }
@keyframes fp-shoot { from { opacity: 0; transform: translateX(-60%) skewX(-25deg) } 70% { opacity: 1; transform: translateX(4%) skewX(-10deg) } to { transform: none } }
@keyframes fp-haunt { 0% { opacity: 0; filter: blur(10px); transform: scale(1.15) } 50% { opacity: 0.7; filter: blur(2px) } 70% { opacity: 0.45 } to { opacity: 1; filter: none; transform: none } }
@keyframes fp-swing { from { opacity: 0; transform: rotate(-24deg) translateX(-30%) } to { opacity: 1; transform: none } }
@keyframes fp-drop { from { opacity: 0; transform: translateY(-140%) scale(1.2) } 60% { opacity: 1; transform: translateY(6%) } to { transform: none } }
@keyframes fp-glitch { 0% { opacity: 0 } 15% { opacity: 1; transform: translateX(-10px); clip-path: inset(0 0 55% 0) } 30% { transform: translateX(8px); clip-path: inset(40% 0 0 0) } 45% { transform: translateX(-4px); clip-path: inset(0 0 20% 0) } 60% { transform: none; clip-path: none } to { opacity: 1 } }
@keyframes fp-split { from { opacity: 0; text-shadow: -40px 0 0 currentColor, 40px 0 0 currentColor } 60% { opacity: 1; text-shadow: -6px 0 0 color-mix(in oklab, currentColor 50%, transparent), 6px 0 0 color-mix(in oklab, currentColor 50%, transparent) } to { text-shadow: none } }
@keyframes fp-leap { from { opacity: 0; transform: translateY(40%) } 50% { opacity: 1; transform: translateY(-18%) } to { transform: none } }
@keyframes fp-flip { from { opacity: 0; transform: perspective(400px) rotateY(180deg) } 60% { opacity: 1 } to { transform: none } }
@keyframes fp-pair { from { opacity: 0; letter-spacing: 0.6em } to { opacity: 1 } }
@keyframes fp-calm { from { opacity: 0 } to { opacity: 1 } }
`;

/** A player's shirt with their number, in their colours: who struck the power shot. */
function Jersey({ look }: { look: (typeof LOOKS)[string] }) {
  return (
    <svg viewBox="0 0 48 48" className="h-14 w-14 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" aria-hidden>
      <path d="M16 4 L8 8 L2 18 L9 22 L12 18 L12 44 L36 44 L36 18 L39 22 L46 18 L40 8 L32 4 Q24 10 16 4 Z" fill={look.shirt} stroke={look.trim ?? "#fff"} strokeWidth={2} />
      <text x={24} y={35} textAnchor="middle" fontSize={15} fontWeight={900} fill={look.trim ?? "#fff"}>
        {look.number}
      </text>
    </svg>
  );
}

/**
 * The moment a power shot is struck: a flash, the court darkening round you, lines rushing in,
 * and a band sweeping across with who struck it, the shot's name and its ×3. Those who asked
 * their system for less motion get the band and the name, fading in and out, and nothing else.
 */
export function PowerCutIn({ special, lang, calm, points, mult }: { special: Special; lang: Lang; calm: boolean; points: number; mult: number }) {
  const { name, color, color2 } = SPECIALS[special];
  const band = color2 ? `linear-gradient(90deg, ${color}, ${color2})` : `linear-gradient(90deg, ${alpha(color, 0.95)}, ${alpha(color, 0.75)})`;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-live="polite">
      {/* The court darkens, except round you at the foot of the screen. */}
      <div
        className="absolute inset-0 animate-[fp-dim_0.95s_ease-out_both]"
        style={{ background: "radial-gradient(ellipse 60% 40% at 50% 74%, transparent 0%, rgba(2,6,23,0.25) 45%, rgba(2,6,23,0.7) 100%)" }}
      />
      {!calm && (
        <>
          <div
            className="absolute -inset-1/4 animate-[fp-lines_0.6s_ease-out_both]"
            style={
              {
                background: `repeating-conic-gradient(from 0deg at 50% 58%, transparent 0deg 5deg, ${alpha("#ffffff", 0.4)} 5deg 6deg)`,
                maskImage: "radial-gradient(circle at 50% 58%, transparent 22%, black 55%)",
                WebkitMaskImage: "radial-gradient(circle at 50% 58%, transparent 22%, black 55%)",
              } as CSSProperties
            }
          />
          <div className="absolute inset-0 animate-[fp-flash_0.2s_ease-out_both] bg-white" />
        </>
      )}
      <div className="absolute inset-x-0 top-[30%] flex flex-col items-center">
        <div
          className="relative flex w-[130%] items-center justify-center gap-3 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
          style={{ background: band, animation: calm ? "fp-band-calm 1.1s ease-out both" : "fp-band 1.1s cubic-bezier(.2,.8,.2,1) both" }}
        >
          {/* Diagonal stripes over the band, for speed. */}
          <div
            className="absolute inset-0 opacity-25"
            style={{ background: "repeating-linear-gradient(115deg, transparent 0 18px, rgba(255,255,255,0.7) 18px 22px)" }}
          />
          <Jersey look={LOOKS.A} />
          {special === "duo" && <Jersey look={LOOKS.B} />}
          <div className="relative flex flex-col items-start">
            <div
              className="text-4xl font-black tracking-wider text-slate-950 [text-shadow:0_1px_0_rgba(255,255,255,0.5)]"
              style={{ animation: calm ? "fp-calm 0.3s ease-out both" : ENTRANCE[special] }}
            >
              {tr(name, lang)}
            </div>
            <div className="font-brand text-lg leading-none text-slate-950/80">×{SPECIAL_MULT}</div>
          </div>
        </div>
        {points > 0 && (
          <div className="mt-4 animate-[fp-pop_0.45s_ease-out_both] font-brand text-3xl text-ink drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
            +{points}
            {mult > 1 && <span className="ml-1 text-lg">（×{mult}）</span>}
          </div>
        )}
      </div>
    </div>
  );
}
