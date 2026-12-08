"use client";

import { CASES, CASES_INTRO } from "@/lib/cases";
import { useApp } from "@/lib/store";
import { DemoPicker, StepList } from "./shared";
import { Transport } from "./Transport";

export function CasesPanel() {
  const lang = useApp((s) => s.lang);
  const caseId = useApp((s) => s.caseId);
  const setCase = useApp((s) => s.setCase);
  return (
    <>
      <p className="text-sm leading-relaxed text-slate-300">{CASES_INTRO[lang]}</p>
      <DemoPicker demos={CASES} value={caseId} onChange={setCase} />
      <Transport />
      <StepList />
    </>
  );
}
