"use client";

import type { ReactNode } from "react";
import type { Demo } from "@/lib/rally";
import { useApp } from "@/lib/store";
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

/** The steps of the current rally. The active one is open; clicking a step replays it. */
export function StepList() {
  const lang = useApp((s) => s.lang);
  const steps = useApp((s) => s.rally?.steps);
  const current = useApp((s) => s.step);
  const playStep = useApp((s) => s.playStep);
  return (
    <ol className="flex flex-col gap-1.5">
      {steps?.map((s, i) => {
        const active = i === current;
        const fault = s.tone === "fault";
        return (
          <li key={s.title.en}>
            <button
              type="button"
              onClick={() => playStep(i)}
              aria-current={active ? "step" : undefined}
              className={`flex w-full gap-3 rounded-xl px-3 py-2 text-left transition ${
                active ? (fault ? "bg-red-400/20 ring-1 ring-red-400/50" : "bg-lime-300/15 ring-1 ring-lime-300/50") : "bg-white/5 hover:bg-white/10"
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                  active ? (fault ? "bg-red-300 text-slate-950" : "bg-lime-300 text-slate-950") : "bg-white/15 text-white"
                }`}
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white">
                  {s.title[lang]}
                  {altOf(lang, s.title) && <span className="ml-2 text-xs font-normal text-slate-400">{altOf(lang, s.title)}</span>}
                </span>
                {active && <span className="mt-1 block text-sm leading-relaxed text-slate-200">{s.desc[lang]}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Chooses one example from a list. A mark shows whether it ends legally or in a fault. */
export function DemoPicker({ demos, value, onChange }: { demos: Demo[]; value: string; onChange: (id: string) => void }) {
  const lang = useApp((s) => s.lang);
  return (
    <ul className="flex gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
      {demos.map((d) => {
        const active = d.id === value;
        return (
          <li key={d.id} className="shrink-0">
            <button
              type="button"
              onClick={() => onChange(d.id)}
              aria-pressed={active}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition ${
                active ? "bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <span aria-hidden className={d.tone === "ok" ? (active ? "text-lime-600" : "text-lime-300") : active ? "text-red-600" : "text-red-300"}>
                {d.tone === "ok" ? "✓" : "✕"}
              </span>
              {d.label[lang]}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
