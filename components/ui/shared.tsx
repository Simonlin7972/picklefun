"use client";

import type { ReactNode } from "react";
import type { Bilingual, Lang } from "@/lib/zones";

/**
 * The English term shown beside the Chinese one, so Chinese readers learn both.
 * The English interface is English only, so there it returns null.
 */
export const altOf = (lang: Lang, text: Bilingual): string | null => (lang === "zh" ? text.en : null);

/** Two or more mutually exclusive options shown as one pill. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex rounded-xl bg-white/5 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`h-9 flex-1 rounded-lg px-2 text-sm font-medium transition ${
            value === o.value ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** The result of a play: green for legal, red for a fault. */
export function ToneCard({ tone, title, sub, children }: { tone: "ok" | "fault"; title: string; sub: string | null; children: ReactNode }) {
  const ok = tone === "ok";
  return (
    <div className={`rounded-xl p-3 ring-1 ${ok ? "bg-lime-300/15 ring-lime-300/40" : "bg-red-400/15 ring-red-400/40"}`}>
      <p className={`text-base font-bold leading-snug ${ok ? "text-lime-200" : "text-red-200"}`}>
        <span aria-hidden className="mr-1.5">{ok ? "✓" : "✕"}</span>
        {title}
      </p>
      {sub && <p className="text-xs text-slate-300">{sub}</p>}
      <p className="mt-1.5 text-sm leading-relaxed text-slate-100">{children}</p>
    </div>
  );
}
