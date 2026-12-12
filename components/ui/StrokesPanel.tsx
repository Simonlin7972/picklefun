"use client";

import { STROKE_DEMOS, STROKE_TIPS, STROKES_INTRO } from "@/lib/strokes";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { DemoPicker, MORE, More, StepList } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  tips: { zh: "{stroke}重點", en: "{stroke}: key points", ja: "{stroke}のポイント", vi: "{stroke}: điểm chính", es: "{stroke}: claves", ko: "{stroke} 핵심 포인트" },
} satisfies Record<string, Bilingual>;

export function StrokesPanel() {
  const lang = useLang();
  const strokeId = useApp((s) => s.strokeId);
  const setStroke = useApp((s) => s.setStroke);
  const demo = STROKE_DEMOS.find((d) => d.id === strokeId) ?? STROKE_DEMOS[0];
  return (
    <>
      <p className={`text-sm leading-relaxed text-ink-secondary ${MORE}`}>{tr(STROKES_INTRO, lang)}</p>
      <More>
        <DemoPicker demos={STROKE_DEMOS} value={strokeId} onChange={setStroke} />
      </More>
      <Transport />
      <StepList />
      <details className={`border-t border-hairline pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-ink pointer-coarse:py-3">
          {tr(COPY.tips, lang).replace("{stroke}", tr(demo.label, lang))}
        </summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-body">
          {(STROKE_TIPS[demo.id] ?? []).map((tip) => (
            <li key={tip.en}>{tr(tip, lang)}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
