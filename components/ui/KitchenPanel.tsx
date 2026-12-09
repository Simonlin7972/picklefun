"use client";

import { KITCHEN_DEMOS, KITCHEN_INTRO, KITCHEN_RULES } from "@/lib/kitchen";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { DemoPicker, MORE, More, StepList } from "./shared";
import { Transport } from "./Transport";

const COPY = {
  rules: { zh: "廚房規則重點", en: "Kitchen rules at a glance" },
} satisfies Record<string, Bilingual>;

export function KitchenPanel() {
  const lang = useApp((s) => s.lang);
  const kitchenId = useApp((s) => s.kitchenId);
  const setKitchen = useApp((s) => s.setKitchen);
  return (
    <>
      <p className={`text-sm leading-relaxed text-slate-300 ${MORE}`}>{KITCHEN_INTRO[lang]}</p>
      <More>
        <DemoPicker demos={KITCHEN_DEMOS} value={kitchenId} onChange={setKitchen} />
      </More>
      <Transport />
      <StepList />
      <details className={`border-t border-white/10 pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-white pointer-coarse:py-3">{COPY.rules[lang]}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200">
          {KITCHEN_RULES.map((r) => (
            <li key={r.en}>{r[lang]}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
