"use client";

import { POSITION_DEMOS, POSITION_INTRO, POSITION_RULES } from "@/lib/position";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { DemoPicker, MORE, More, StepList } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  rules: { zh: "站位重點", en: "Positioning at a glance", ja: "ポジショニングの要点", vi: "Tóm tắt vị trí đứng", es: "Posicionamiento en resumen", ko: "포지셔닝 핵심" },
} satisfies Record<string, Bilingual>;

export function PositionPanel() {
  const lang = useLang();
  const positionId = useApp((s) => s.positionId);
  const setPosition = useApp((s) => s.setPosition);
  return (
    <>
      <p className={`text-sm leading-relaxed text-ink-secondary ${MORE}`}>{tr(POSITION_INTRO, lang)}</p>
      <More>
        <DemoPicker demos={POSITION_DEMOS} value={positionId} onChange={setPosition} />
      </More>
      <Transport />
      <StepList />
      <details className={`border-t border-hairline pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-ink pointer-coarse:py-3">{tr(COPY.rules, lang)}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-body">
          {POSITION_RULES.map((r) => (
            <li key={r.en}>{tr(r, lang)}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
