"use client";

import { KITCHEN_DEMOS, KITCHEN_INTRO, KITCHEN_RULES } from "@/lib/kitchen";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { DemoPicker, MORE, More, StepList } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  rules: { zh: "廚房規則重點", en: "Kitchen rules at a glance", ja: "キッチンのルールの要点", vi: "Tóm tắt luật bếp", es: "Reglas de la cocina en resumen", ko: "키친 규칙 한눈에 보기" },
} satisfies Record<string, Bilingual>;

export function KitchenPanel() {
  const lang = useLang();
  const kitchenId = useApp((s) => s.kitchenId);
  const setKitchen = useApp((s) => s.setKitchen);
  return (
    <>
      <p className={`text-sm leading-relaxed text-ink-secondary ${MORE}`}>{tr(KITCHEN_INTRO, lang)}</p>
      <More>
        <DemoPicker demos={KITCHEN_DEMOS} value={kitchenId} onChange={setKitchen} />
      </More>
      <Transport />
      <StepList />
      <details className={`border-t border-hairline pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-ink pointer-coarse:py-3">{tr(COPY.rules, lang)}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-body">
          {KITCHEN_RULES.map((r) => (
            <li key={r.en}>{tr(r, lang)}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
