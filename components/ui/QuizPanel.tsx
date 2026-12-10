"use client";

import { callText, JUDGEMENTS, QUESTION_BY_ID, verdictOf, type QuizMode } from "@/lib/quiz";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { explain, ScoreCall, TEAM } from "./ScorePanel";
import { ArrowCounterClockwise } from "./icons";
import { PRIMARY } from "./primitives";
import { MORE, Segmented, StepList, ToneCard } from "./shared";
import { Transport } from "./Transport";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  judge: { zh: "判斷題", en: "Make the call" },
  call: { zh: "報分", en: "Call the score" },
  judgeIntro: {
    zh: "看完這一球，判斷結果。答完會重播一次，告訴你為什麼。",
    en: "Watch the play and decide. After you answer, it replays with the reason.",
  },
  callIntro: {
    zh: "記住現在的報分，看完這一球，換你報下一球的分數。",
    en: "Note the score, watch the rally, then call the score for the next serve.",
  },
  question: { zh: "第 {n} / {total} 題", en: "Question {n} of {total}" },
  right: { zh: "答對 {n}", en: "{n} right" },
  replay: { zh: "再看一次", en: "Watch again" },
  correct: { zh: "答對了！", en: "Correct!" },
  wrong: { zh: "答錯了", en: "Not quite" },
  answerWas: { zh: "正確答案：{a}", en: "The answer: {a}" },
  next: { zh: "下一題", en: "Next question" },
  results: { zh: "看結果", en: "See how you did" },
  roundDone: { zh: "這一輪結束", en: "Round complete" },
  roundScore: { zh: "答對 {n} / {total} 題", en: "{n} of {total} right" },
  perfect: { zh: "全對！這些規則你都懂了。", en: "All correct. You know these rules." },
  good: { zh: "不錯！答錯的題目再看一次說明，就會記住了。", en: "Nice work. Look over the ones you missed and they will stick." },
  again: { zh: "再來一輪", en: "Play another round" },
  start: { zh: "開始這一球", en: "Play the rally" },
  watching: { zh: "看這一球怎麼打⋯", en: "Watch the rally…" },
  won: { zh: "{team}（{role}）贏了這一球", en: "{team} ({role}) won the rally" },
  serving: { zh: "發球方", en: "serving team" },
  receiving: { zh: "接球方", en: "receiving team" },
  ask: { zh: "下一球要怎麼報分？", en: "What is the call for the next serve?" },
  tally: { zh: "答對 {r} / {n}", en: "{r} of {n} right" },
} satisfies Record<string, Bilingual>;

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(values[k]));

/** The quiz's one way forward, the full width of the panel. */
const NEXT = `${PRIMARY} flex h-11 w-full items-center justify-center text-sm`;

function RoundDone() {
  const lang = useLang();
  const judge = useApp((s) => s.judge);
  const again = useApp((s) => s.newJudgeRound);
  const total = judge.round.length;
  const perfect = judge.right === total;
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-white/5 p-4 text-center ring-1 ring-white/10">
      <p className="text-sm font-medium text-slate-400">{tr(COPY.roundDone, lang)}</p>
      <p className="text-3xl font-bold tabular-nums text-white">{fill(tr(COPY.roundScore, lang), { n: judge.right, total })}</p>
      <p className="text-sm leading-relaxed text-slate-200">{tr(perfect ? COPY.perfect : COPY.good, lang)}</p>
      <button type="button" onClick={again} className={`${NEXT} mt-1`}>
        {tr(COPY.again, lang)}
      </button>
    </div>
  );
}

/** Watch a play, say whether it is good, a fault or a replay, then see it explained. */
function Judge() {
  const lang = useLang();
  const judge = useApp((s) => s.judge);
  const rally = useApp((s) => s.rally);
  const answer = useApp((s) => s.answerJudge);
  const next = useApp((s) => s.nextJudge);
  const restart = useApp((s) => s.restart);
  const id = judge.round[judge.index];
  if (!id) return judge.round.length > 0 ? <RoundDone /> : null;
  const q = QUESTION_BY_ID[id];
  const total = judge.round.length;
  const last = judge.index === total - 1;
  const answered = judge.picked !== null;
  const correct = judge.picked === q.answer;
  const verdict = answered && rally ? verdictOf(rally) : null;
  const answerLabel = tr(JUDGEMENTS.find((j) => j.value === q.answer)!.label, lang);

  return (
    <>
      <div className="flex items-center justify-between text-xs font-medium text-slate-400">
        <span>{fill(tr(COPY.question, lang), { n: judge.index + 1, total })}</span>
        <span className="tabular-nums">{fill(tr(COPY.right, lang), { n: judge.right })}</span>
      </div>
      <p className="text-base font-semibold leading-snug text-white">{tr(q.prompt, lang)}</p>
      {!answered ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            {JUDGEMENTS.map((j) => (
              <button
                key={j.value}
                type="button"
                onClick={() => answer(j.value)}
                className="flex flex-col items-center gap-0.5 rounded-xl bg-white/10 px-1 py-2.5 transition hover:bg-white/20"
              >
                <span className="text-base font-bold text-white">{tr(j.label, lang)}</span>
                <span className="text-[11px] leading-tight text-slate-400">{tr(j.hint, lang)}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={restart} className="inline-flex items-center gap-1 self-start text-sm text-slate-300 underline-offset-4 transition hover:text-white hover:underline pointer-coarse:min-h-11">
            <ArrowCounterClockwise className="h-4 w-4" />
            {tr(COPY.replay, lang)}
          </button>
        </>
      ) : (
        <>
          <ToneCard tone={correct ? "ok" : "fault"} title={tr(correct ? COPY.correct : COPY.wrong, lang)} sub={fill(tr(COPY.answerWas, lang), { a: answerLabel })}>
            {verdict && (
              <>
                <span className="font-semibold">{tr(verdict.title, lang)}</span>
                <span className="mt-1 block">{tr(verdict.desc, lang)}</span>
              </>
            )}
          </ToneCard>
          <button type="button" onClick={next} className={NEXT}>
            {tr(last ? COPY.results : COPY.next, lang)}
          </button>
          <Transport />
          <StepList />
        </>
      )}
    </>
  );
}

/** A game partway through: note the call, watch one rally, then give the next call. */
function CallDrill() {
  const lang = useLang();
  const call = useApp((s) => s.call);
  const game = useApp((s) => s.game);
  const phase = useApp((s) => s.matchPhase);
  const play = useApp((s) => s.playCallRally);
  const answer = useApp((s) => s.answerCall);
  const next = useApp((s) => s.nextCall);
  if (!call) return null;
  const answered = call.picked !== null;
  const correct = call.picked === call.correct;
  const role = call.winner === call.before.serving ? COPY.serving : COPY.receiving;
  const said = answered ? explain(game, lang) : null;

  return (
    <>
      {call.asked > 0 && (
        <p className="text-right text-xs font-medium tabular-nums text-slate-400">{fill(tr(COPY.tally, lang), { r: call.right, n: call.asked })}</p>
      )}
      <ScoreCall game={call.before} />
      {phase === "ready" && (
        <button type="button" onClick={play} className={NEXT}>
          {tr(COPY.start, lang)}
        </button>
      )}
      {phase === "playing" && <p className="text-sm text-slate-300">{tr(COPY.watching, lang)}</p>}
      {phase === "result" && (
        <>
          <p className="flex items-center gap-2 text-sm text-slate-200">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM[call.winner].color }} />
            {fill(tr(COPY.won, lang), { team: tr(TEAM[call.winner].name, lang), role: tr(role, lang) })}
          </p>
          <p className="text-base font-semibold text-white">{tr(COPY.ask, lang)}</p>
          <div className="grid grid-cols-2 gap-2">
            {call.options.map((c, i) => {
              const state = !answered ? "open" : i === call.correct ? "right" : i === call.picked ? "wrong" : "other";
              return (
                <button
                  key={callText(c)}
                  type="button"
                  disabled={answered}
                  onClick={() => answer(i)}
                  className={`h-12 rounded-xl text-xl font-bold tabular-nums transition ${
                    state === "open"
                      ? "bg-white/10 text-white hover:bg-white/20"
                      : state === "right"
                        ? "bg-lime-300 text-slate-950"
                        : state === "wrong"
                          ? "bg-red-400/30 text-red-100 ring-1 ring-red-400/60"
                          : "bg-white/5 text-slate-500"
                  }`}
                >
                  {callText(c)}
                </button>
              );
            })}
          </div>
          {said && (
            <>
              <ToneCard tone={correct ? "ok" : "fault"} title={tr(correct ? COPY.correct : COPY.wrong, lang)} sub={said.title}>
                {said.desc}
              </ToneCard>
              <button type="button" onClick={next} className={NEXT}>
                {tr(COPY.next, lang)}
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}

export function QuizPanel() {
  const lang = useLang();
  const mode = useApp((s) => s.quizMode);
  const setMode = useApp((s) => s.setQuizMode);
  return (
    <>
      <Segmented<QuizMode>
        value={mode}
        onChange={setMode}
        options={[
          { value: "judge", label: tr(COPY.judge, lang) },
          { value: "call", label: tr(COPY.call, lang) },
        ]}
      />
      <p className={`text-sm leading-relaxed text-slate-300 ${MORE}`}>{tr(mode === "judge" ? COPY.judgeIntro : COPY.callIntro, lang)}</p>
      {mode === "judge" ? <Judge /> : <CallDrill />}
    </>
  );
}
