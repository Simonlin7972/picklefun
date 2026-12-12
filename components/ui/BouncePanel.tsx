"use client";

import { useApp } from "@/lib/store";
import { TWO_BOUNCE_INTRO, type Variant } from "@/lib/twoBounce";
import type { Bilingual } from "@/lib/zones";
import { MORE, More, Segmented, StepList } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  legal: { zh: "正確示範", en: "Done right", ja: "正しい例", vi: "Ví dụ đúng", es: "Correcto", ko: "올바른 예" },
  receiverFault: { zh: "接球方犯規", en: "Receiver's fault", ja: "レシーブ側の反則", vi: "Lỗi bên đỡ", es: "Falta al restar", ko: "리시브 팀 폴트" },
  fault: { zh: "發球方犯規", en: "Server's fault", ja: "サーブ側の反則", vi: "Lỗi bên giao", es: "Falta al sacar", ko: "서브 팀 폴트" },
} satisfies Record<string, Bilingual>;

export function BouncePanel() {
  const lang = useLang();
  const variant = useApp((s) => s.variant);
  const setVariant = useApp((s) => s.setVariant);
  return (
    <>
      <p className={`text-sm leading-relaxed text-ink-secondary ${MORE}`}>{tr(TWO_BOUNCE_INTRO, lang)}</p>
      <More>
        <Segmented<Variant>
          value={variant}
          onChange={setVariant}
          options={[
            { value: "legal", label: tr(COPY.legal, lang) },
            { value: "receiverFault", label: tr(COPY.receiverFault, lang) },
            { value: "fault", label: tr(COPY.fault, lang) },
          ]}
        />
      </More>
      <Transport />
      <StepList />
    </>
  );
}
