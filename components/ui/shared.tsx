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
    <div className={`rounded-xl p-3 ring-1 ${ok ? "bg-ok/15 ring-ok/40" : "bg-fault/15 ring-fault/40"}`}>
      <p className={`text-base font-bold leading-snug ${ok ? "text-accent-soft" : "text-fault-soft"}`}>
        {ok ? <Check className="mr-1.5 inline h-[1.1em] w-[1.1em] -translate-y-px align-middle" /> : <X className="mr-1.5 inline h-[1.1em] w-[1.1em] -translate-y-px align-middle" />}
        {title}
      </p>
      {sub && <p className="text-xs text-ink-secondary">{sub}</p>}
      <p className="mt-1.5 text-sm leading-relaxed text-ink-strong">{children}</p>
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
                active ? (fault ? "bg-fault/20 ring-1 ring-fault/50" : "bg-accent/15 ring-1 ring-accent/50") : "bg-fill hover:bg-fill-strong"
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                  active ? (fault ? "bg-error text-on-accent" : "bg-accent text-on-accent") : "bg-white/15 text-ink"
                }`}
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline gap-2 text-sm font-semibold text-ink">
                  <span className="min-w-0">{tr(s.title, lang)}</span>
                  {/* The English term waits for the pointer (or the keyboard), so the list reads clean. A touch screen, with no hover, shows it on the step being played. It stays on one line, cut short if need be, so the row's height never changes. */}
                  {altOf(lang, s.title) && (
                    <span
                      title={altOf(lang, s.title) ?? undefined}
                      className={`min-w-0 flex-1 truncate text-xs font-normal text-ink-caption opacity-0 transition-opacity group-hover/step:opacity-100 group-focus-visible/step:opacity-100 ${
                        active ? "pointer-coarse:opacity-100" : ""
                      }`}
                    >
                      {altOf(lang, s.title)}
                    </span>
                  )}
                </span>
                {active && <span className="mt-1 block text-sm leading-relaxed text-ink-body">{tr(s.desc, lang)}</span>}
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
                active ? "bg-white text-on-accent" : "bg-fill-strong text-ink hover:bg-fill-hover"
              }`}
            >
              {d.tone === "ok" ? (
                <Check className={`h-4 w-4 shrink-0 ${active ? "text-accent-on-light" : "text-accent"}`} />
              ) : (
                <X className={`h-4 w-4 shrink-0 ${active ? "text-red-600" : "text-error"}`} />
              )}
              {tr(d.label, lang)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
