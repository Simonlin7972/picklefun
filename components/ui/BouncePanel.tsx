"use client";

import { useApp } from "@/lib/store";
import { TWO_BOUNCE_INTRO, type Variant } from "@/lib/twoBounce";
import type { Bilingual } from "@/lib/zones";
import { MORE, More, Segmented, StepList } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  legal: { zh: "正確示範", en: "Done right", ja: "正しい例", vi: "Ví dụ đúng", es: "Correcto" },
  fault: { zh: "犯規示範", en: "The fault", ja: "フォルトの例", vi: "Ví dụ lỗi", es: "La falta" },
} satisfies Record<string, Bilingual>;

export function BouncePanel() {
  const lang = useLang();
  const variant = useApp((s) => s.variant);
  const setVariant = useApp((s) => s.setVariant);
  return (
    <>
      <p className={`text-sm leading-relaxed text-slate-300 ${MORE}`}>{tr(TWO_BOUNCE_INTRO, lang)}</p>
      <More>
        <Segmented<Variant>
          value={variant}
          onChange={setVariant}
          options={[
            { value: "legal", label: tr(COPY.legal, lang) },
            { value: "fault", label: tr(COPY.fault, lang) },
          ]}
        />
      </More>
      <Transport />
      <StepList />
    </>
  );
}
