"use client";

import type { ReactNode } from "react";
import type { Demo } from "@/lib/rally";
import { useApp } from "@/lib/store";
import type { Bilingual, Lang } from "@/lib/zones";
import { Check, X } from "./icons";
import { englishBeside, tr } from "@/lib/i18n";
import { useLang } from "../useLang";

// The plain controls live apart from the lessons, so pages without the 3D court can use them too.
export { Modal, Segmented, useLayout } from "./primitives";

/**
 * The English term shown beside the Chinese one, so Chinese readers learn both.
 * The English interface is English only, so there it returns null.
 */
export const altOf = (lang: Lang, text: Bilingual): string | null => englishBeside(text, lang);

/**
 * Marks a part of a lesson that waits until the sheet is pulled up on a phone. The sheet's
 * first position shows only the controls and the current line; wide screens always show everything.
 */
export const MORE = "max-md:group-data-[sheet=peek]/sheet:hidden";

/** Wraps parts of a lesson that wait until the sheet is pulled up on a phone. */
export function More({ children }: { children: ReactNode }) {
  return <div className={`contents ${MORE}`}>{children}</div>;
}

/** The result of a play: green for legal, red for a fault. */
export function ToneCard({ tone, title, sub, children }: { tone: "ok" | "fault"; title: string; sub: string | null; children: ReactNode }) {
  const ok = tone === "ok";
  return (
    <div className={`rounded-xl p-3 ring-1 ${ok ? "bg-lime-300/15 ring-lime-300/40" : "bg-red-400/15 ring-red-400/40"}`}>
      <p className={`text-base font-bold leading-snug ${ok ? "text-lime-200" : "text-red-200"}`}>
        {ok ? <Check className="mr-1.5 inline h-[1.1em] w-[1.1em] -translate-y-px align-middle" /> : <X className="mr-1.5 inline h-[1.1em] w-[1.1em] -translate-y-px align-middle" />}
        {title}
      </p>
      {sub && <p className="text-xs text-slate-300">{sub}</p>}
      <p className="mt-1.5 text-sm leading-relaxed text-slate-100">{children}</p>
    </div>
  );
}

/** The steps of the current rally. The active one is open; clicking a step replays it. */
export function StepList() {
  const lang = useLang();
  const steps = useApp((s) => s.rally?.steps);
  const current = useApp((s) => s.step);
  const playStep = useApp((s) => s.playStep);
  return (
    <ol className="flex flex-col gap-1.5">
      {steps?.map((s, i) => {
        const active = i === current;
        const fault = s.tone === "fault";
        return (
          // Until the sheet is pulled up, a phone shows only the step being played.
          <li key={s.title.en} className={active ? undefined : MORE}>
            <button
              type="button"
              onClick={() => playStep(i)}
              aria-current={active ? "step" : undefined}
              className={`group/step flex w-full gap-3 rounded-xl px-3 py-2 text-left transition pointer-coarse:min-h-11 pointer-coarse:py-2.5 ${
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
                <span className="flex items-baseline gap-2 text-sm font-semibold text-white">
                  <span className="min-w-0">{tr(s.title, lang)}</span>
                  {/* The English term waits for the pointer (or the keyboard), so the list reads clean. A touch screen, with no hover, shows it on the step being played. It stays on one line, cut short if need be, so the row's height never changes. */}
                  {altOf(lang, s.title) && (
                    <span
                      title={altOf(lang, s.title) ?? undefined}
                      className={`min-w-0 flex-1 truncate text-xs font-normal text-slate-400 opacity-0 transition-opacity group-hover/step:opacity-100 group-focus-visible/step:opacity-100 ${
                        active ? "pointer-coarse:opacity-100" : ""
                      }`}
                    >
                      {altOf(lang, s.title)}
                    </span>
                  )}
                </span>
                {active && <span className="mt-1 block text-sm leading-relaxed text-slate-200">{tr(s.desc, lang)}</span>}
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
  const lang = useLang();
  return (
    <ul className="flex flex-wrap gap-1.5">
      {demos.map((d) => {
        const active = d.id === value;
        return (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => onChange(d.id)}
              aria-pressed={active}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition pointer-coarse:h-11 pointer-coarse:px-3.5 ${
                active ? "bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {d.tone === "ok" ? (
                <Check className={`h-4 w-4 shrink-0 ${active ? "text-lime-600" : "text-lime-300"}`} />
              ) : (
                <X className={`h-4 w-4 shrink-0 ${active ? "text-red-600" : "text-red-300"}`} />
              )}
              {tr(d.label, lang)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
