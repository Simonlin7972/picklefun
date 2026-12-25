"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { CALL_ROUNDS, type CallQuestion } from "@/lib/callPractice";
import { fill, tr, type Lang } from "@/lib/i18n";
import { LEARN_COPY } from "./copy";

const BUTTON =
  "h-12 rounded-xl text-xl font-bold tabular-nums ring-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600";
const NEXT =
  "h-11 self-start rounded-full bg-lime-300 px-5 text-sm font-semibold text-slate-950 transition hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600";

const WHY: Record<CallQuestion["why"], keyof typeof LEARN_COPY> = {
  point: "practicePoint",
  secondServer: "practiceSecond",
  sideOut: "practiceSideOut",
  openingSideOut: "practiceOpening",
};

/** Practice for the scoring article: read a call and who won the rally, then pick the next call. */
export function CallPractice({ lang, from }: { lang: Lang; from: string }) {
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const questions = CALL_ROUNDS[round % CALL_ROUNDS.length];
  const done = at >= questions.length;
  const say = (key: keyof typeof LEARN_COPY, vars?: Record<string, string | number>) => fill(tr(LEARN_COPY[key], lang), vars ?? {});

  const pick = (option: string) => {
    if (picked) return;
    if (round === 0 && at === 0) track("call_practice_start", { from });
    setPicked(option);
    if (option === questions[at].correct) setRight(right + 1);
  };
  const next = () => {
    if (at + 1 === questions.length) track("call_practice_done", { from, right });
    setAt(at + 1);
    setPicked(null);
  };
  const again = () => {
    setRound(round + 1);
    setAt(0);
    setRight(0);
  };

  const q = done ? null : questions[at];
  return (
    <section aria-label={say("practice")} className="my-6 flex flex-col gap-4 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
      <p className="flex items-baseline justify-between gap-4">
        <span className="text-lg font-bold leading-snug text-slate-950">{say("practice")}</span>
        <span className="shrink-0 text-sm tabular-nums text-slate-500">{Math.min(at + 1, questions.length)} / {questions.length}</span>
      </p>
      {q ? (
        <>
          <p className="text-[17px] leading-relaxed text-slate-700">{say(q.servingWon ? "practiceServing" : "practiceReceiving", { call: q.before })}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {q.options.map((option) => {
              const correct = picked !== null && option === q.correct;
              const wrong = picked === option && !correct;
              const look = correct
                ? "bg-lime-100 text-lime-900 ring-lime-600"
                : wrong
                  ? "bg-rose-50 text-rose-800 ring-rose-500"
                  : picked
                    ? "bg-white text-slate-400 ring-slate-200"
                    : "bg-white text-slate-950 ring-slate-300 hover:ring-lime-500";
              return (
                // Kept pressable after an answer, so the keyboard's place on it is not lost.
                <button key={option} type="button" onClick={() => pick(option)} aria-disabled={picked !== null} className={`${BUTTON} ${look}`}>
                  {option}
                  {(correct || wrong) && <span aria-hidden> {correct ? "✓" : "✕"}</span>}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className={picked ? "text-[15px] leading-relaxed text-slate-700" : "sr-only"}>
            {picked && (
              <>
                <strong className="font-bold text-slate-950">{picked === q.correct ? say("practiceRight") : say("practiceWrong", { call: q.correct })}</strong>{" "}
                {say(WHY[q.why])}
              </>
            )}
          </p>
          {picked && (
            <button type="button" onClick={next} className={NEXT}>
              {say(at + 1 === questions.length ? "practiceResult" : "practiceNext")}
            </button>
          )}
        </>
      ) : (
        <>
          <p className="text-[17px] leading-relaxed text-slate-700">{say("practiceScore", { n: right, total: questions.length })}</p>
          <button type="button" onClick={again} className={NEXT}>
            {say("practiceAgain")}
          </button>
        </>
      )}
    </section>
  );
}
