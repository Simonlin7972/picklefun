"use client";

import { CASES, CASES_INTRO } from "@/lib/cases";
import { useApp } from "@/lib/store";
import { DemoPicker, MORE, More, StepList } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

export function CasesPanel() {
  const lang = useLang();
  const caseId = useApp((s) => s.caseId);
  const setCase = useApp((s) => s.setCase);
  return (
    <>
      <p className={`text-sm leading-relaxed text-ink-secondary ${MORE}`}>{tr(CASES_INTRO, lang)}</p>
      <More>
        <DemoPicker demos={CASES} value={caseId} onChange={setCase} />
      </More>
      <Transport />
      <StepList />
    </>
  );
}
