"use client";

import { DROP_SERVE_NOTE, presetsFor, SERVE_RULES, type ServeSide } from "@/lib/serve";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { PRIMARY } from "./primitives";
import { altOf, MORE, More, Segmented, ToneCard } from "./shared";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  hint: {
    zh: "拖曳球場上的落點圓圈，或直接點球場，看這一球算不算。",
    en: "Drag the landing ring on the court, or click the court, to see whether the serve counts.",
  },
  right: { zh: "從右邊發", en: "From the right" },
  left: { zh: "從左邊發", en: "From the left" },
  tryThese: { zh: "試試這些落點", en: "Try these landing spots" },
  again: { zh: "再發一次", en: "Serve again" },
  rules: { zh: "發球規則重點", en: "Serve rules at a glance" },
} satisfies Record<string, Bilingual>;

export function ServePanel() {
  const lang = useLang();
  const side = useApp((s) => s.serveSide);
  const verdict = useApp((s) => s.verdict);
  const setServeSide = useApp((s) => s.setServeSide);
  const aimServe = useApp((s) => s.aimServe);
  const restart = useApp((s) => s.restart);
  return (
    <>
      <p className={`text-sm leading-relaxed text-slate-300 ${MORE}`}>{tr(COPY.hint, lang)}</p>
      <More>
        <Segmented<ServeSide>
          value={side}
          onChange={setServeSide}
          options={[
            { value: "right", label: tr(COPY.right, lang) },
            { value: "left", label: tr(COPY.left, lang) },
          ]}
        />
      </More>
      {verdict && (
        <ToneCard tone={verdict.ok ? "ok" : "fault"} title={tr(verdict.title, lang)} sub={altOf(lang, verdict.title)}>
          {tr(verdict.desc, lang)}
        </ToneCard>
      )}
      <div className={MORE}>
        <p className="mb-1.5 text-xs font-medium text-slate-400">{tr(COPY.tryThese, lang)}</p>
        <ul className="flex flex-wrap gap-1.5">
          {presetsFor(side).map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => aimServe(p.target, true)}
                className="rounded-lg bg-white/10 px-2.5 py-1.5 text-sm text-white transition hover:bg-white/20 pointer-coarse:min-h-11 pointer-coarse:px-3.5"
              >
                {tr(p.label, lang)}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={restart}
        className={`${PRIMARY} h-11 shrink-0 px-4 text-sm`}
      >
        {tr(COPY.again, lang)}
      </button>
      <details className={`border-t border-white/10 pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-white pointer-coarse:py-3">{tr(COPY.rules, lang)}</summary>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200">
          {SERVE_RULES.map((r) => (
            <li key={r.en}>{tr(r, lang)}</li>
          ))}
        </ol>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{tr(DROP_SERVE_NOTE, lang)}</p>
      </details>
    </>
  );
}
