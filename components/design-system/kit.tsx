"use client";

import { useState, type ReactNode } from "react";
import type { CourtTheme } from "@/lib/scenes";

/*
 * The design-system page's own furniture: section frames, swatches, labels and previews.
 * None of it ships in the product; it only lays the product's pieces out side by side.
 */

/** A class list or value, set small in the mono face so it reads as code. */
export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-fill px-1.5 py-0.5 font-mono text-2xs leading-relaxed text-ink-secondary ring-1 ring-hairline">{children}</code>;
}

export function Section({ id, kicker, title, intro, children }: { id: string; kicker: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t lg:scroll-mt-20 border-hairline pt-10 pb-6 first:border-t-0 first:pt-2">
      <p className="text-xs font-semibold tracking-widest text-accent uppercase">{kicker}</p>
      <h2 className="mt-1 text-2xl font-bold">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-caption">{intro}</p>}
      <div className="mt-6 flex flex-col gap-8">{children}</div>
    </section>
  );
}

/** A group inside a section, with where it lives in the code. */
export function Sub({ title, src, note, children }: { title: string; src?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        {src && <span className="font-mono text-2xs text-ink-hint">{src}</span>}
      </div>
      {note && <p className="-mt-1.5 mb-3 max-w-2xl text-xs leading-relaxed text-ink-caption">{note}</p>}
      {children}
    </div>
  );
}

/** One cell of a state grid: the thing, and what state it is in. */
export function Cell({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex min-h-14 items-center">{children}</div>
      <span className="text-2xs text-ink-hint">{label}</span>
    </div>
  );
}

/** The dark court colour behind translucent swatches, so their glass reads as it does over the 3D view. */
export const COURT_BACKDROP = "bg-[linear-gradient(135deg,#2358c2_0%,#56a9ea_50%,#2f7d55_100%)]";

/** A colour, by Tailwind class or by hex. */
export function Swatch({ cls, hex, name, use, glass, code }: { cls?: string; hex?: string; name: string; use?: string; glass?: boolean; code?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className={`relative h-14 overflow-hidden rounded-xl ring-1 ring-hairline ${glass ? COURT_BACKDROP : ""}`}>
        <div className={`absolute inset-0 ${cls ?? ""} ${glass ? "backdrop-blur-md" : ""}`} style={hex ? { background: hex } : undefined} />
      </div>
      <p className="truncate text-xs font-semibold text-ink">{name}</p>
      <p className="truncate font-mono text-3xs text-ink-caption">{code ?? hex ?? cls}</p>
      {use && <p className="text-2xs leading-snug text-ink-hint">{use}</p>}
    </div>
  );
}

/** The court seen from above in one location's paint, drawn 6 units to the foot. */
export function CourtTop({ theme, className = "" }: { theme: CourtTheme; className?: string }) {
  const U = 3;
  const PAD = 10;
  const L = 44 * U;
  const W = 20 * U;
  const NVZ = 7 * U;
  const s = 1.2;
  return (
    <svg viewBox={`0 0 ${L + PAD * 2} ${W + PAD * 2}`} className={className} aria-hidden>
      <rect width={L + PAD * 2} height={W + PAD * 2} rx={6} fill={theme.surround} />
      <g transform={`translate(${PAD} ${PAD})`}>
        <rect width={L} height={W} fill={theme.court} />
        <rect x={L / 2 - NVZ} width={NVZ * 2} height={W} fill={theme.kitchen} />
        <g stroke={theme.line} strokeWidth={s} fill="none">
          <rect width={L} height={W} />
          <line x1={L / 2 - NVZ} x2={L / 2 - NVZ} y2={W} />
          <line x1={L / 2 + NVZ} x2={L / 2 + NVZ} y2={W} />
          <line x1={0} x2={L / 2 - NVZ} y1={W / 2} y2={W / 2} />
          <line x1={L / 2 + NVZ} x2={L} y1={W / 2} y2={W / 2} />
        </g>
        <line x1={L / 2} x2={L / 2} y1={-3} y2={W + 3} stroke="#0b0f16" strokeWidth={2} />
      </g>
    </svg>
  );
}

/** A phone or tablet outline, scaled down, with whatever is inside drawn at the device's own size. */
export function Device({ w, h, scale, label, children }: { w: number; h: number; scale: number; label: string; children: ReactNode }) {
  return (
    <figure className="flex shrink-0 flex-col gap-2">
      <div className="overflow-hidden rounded-[28px] bg-black p-1.5 shadow-2xl shadow-black/40 ring-1 ring-hairline-strong" style={{ width: w * scale + 12, height: h * scale + 12 }}>
        <div className="relative overflow-hidden rounded-[22px]" style={{ width: w * scale, height: h * scale }}>
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: w, height: h, transform: `scale(${scale})` }}>
            {children}
          </div>
        </div>
      </div>
      <figcaption className="text-xs text-ink-caption">
        {label} <span className="font-mono text-3xs text-ink-hint">{w}×{h}</span>
      </figcaption>
    </figure>
  );
}

/** A real page of the site in a frame. It waits for a click, since each one may start a 3D court. */
export function RoutePreview({ src, w, h, scale, label }: { src: string; w: number; h: number; scale: number; label: string }) {
  const [on, setOn] = useState(false);
  return (
    <Device w={w} h={h} scale={scale} label={label}>
      {on ? (
        <iframe src={src} title={label} width={w} height={h} className="block border-0 bg-slate-900" />
      ) : (
        <button
          type="button"
          onClick={() => setOn(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,var(--color-page-glow)_0%,var(--color-page)_75%)] text-ink"
        >
          <span className="rounded-full bg-accent px-8 py-4 text-3xl font-semibold text-on-accent">載入預覽</span>
          <span className="font-mono text-2xl text-ink-caption">{src}</span>
        </button>
      )}
    </Device>
  );
}
