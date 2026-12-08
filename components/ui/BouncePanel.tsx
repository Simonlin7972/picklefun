"use client";

import { useApp } from "@/lib/store";
import { TWO_BOUNCE_INTRO, type Variant } from "@/lib/twoBounce";
import type { Bilingual } from "@/lib/zones";
import { altOf, Segmented } from "./shared";
import { Transport } from "./Transport";

const COPY = {
  legal: { zh: "正確示範", en: "Done right" },
  fault: { zh: "犯規示範", en: "The fault" },
} satisfies Record<string, Bilingual>;

export function BouncePanel() {
  const lang = useApp((s) => s.lang);
  const variant = useApp((s) => s.variant);
  const setVariant = useApp((s) => s.setVariant);
  const steps = useApp((s) => s.rally?.steps);
  const current = useApp((s) => s.step);
  const playStep = useApp((s) => s.playStep);
  return (
    <>
      <p className="text-sm leading-relaxed text-slate-300">{TWO_BOUNCE_INTRO[lang]}</p>
      <Segmented<Variant>
        value={variant}
        onChange={setVariant}
        options={[
          { value: "legal", label: COPY.legal[lang] },
          { value: "fault", label: COPY.fault[lang] },
        ]}
      />
      <Transport />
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
    </>
  );
}
