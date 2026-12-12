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
  judge: { zh: "判斷題", en: "Make the call", ja: "判定問題", vi: "Phán quyết", es: "Juzga la jugada", ko: "판정 문제" },
  call: { zh: "報分", en: "Call the score", ja: "スコアコール", vi: "Hô điểm", es: "Canta el marcador", ko: "스코어 콜" },
  judgeIntro: {
    zh: "看完這一球，判斷結果。答完會重播一次，告訴你為什麼。",
    en: "Watch the play and decide. After you answer, it replays with the reason.",
    ja: "このラリーを見て、結果を判定してください。答えると、もう一度再生して理由を説明します。",
    vi: "Xem pha bóng này rồi phán đoán kết quả. Trả lời xong sẽ phát lại một lần và cho bạn biết vì sao.",
    es: "Mira esta jugada y decide el resultado. Al responder, se repite y te explica por qué.",
    ko: "랠리를 보고 결과를 판정하세요. 답하면 다시 재생하며 이유를 알려 줘요.",
  },
  callIntro: {
    zh: "記住現在的報分，看完這一球，換你報下一球的分數。",
    en: "Note the score, watch the rally, then call the score for the next serve.",
    ja: "今のスコアを覚えてからラリーを見て、次のサーブのスコアをコールしてください。",
    vi: "Nhớ điểm hiện tại, xem pha bóng này, rồi đến lượt bạn hô điểm cho pha tiếp theo.",
    es: "Fíjate en el marcador, mira el punto y luego canta el marcador del siguiente saque.",
    ko: "지금 스코어를 기억하고 랠리를 본 다음, 다음 서브의 스코어를 콜해 보세요.",
  },
  question: { zh: "第 {n} / {total} 題", en: "Question {n} of {total}", ja: "{n} / {total} 問", vi: "Câu {n} / {total}", es: "Pregunta {n} de {total}", ko: "문제 {n} / {total}" },
  right: { zh: "答對 {n}", en: "{n} right", ja: "正解 {n}", vi: "Đúng {n}", es: "{n} correctas", ko: "정답 {n}" },
  replay: { zh: "再看一次", en: "Watch again", ja: "もう一度見る", vi: "Xem lại", es: "Ver otra vez", ko: "다시 보기" },
  correct: { zh: "答對了！", en: "Correct!", ja: "正解！", vi: "Đúng rồi!", es: "¡Correcto!", ko: "정답!" },
  wrong: { zh: "答錯了", en: "Not quite", ja: "不正解", vi: "Chưa đúng", es: "Incorrecto", ko: "아쉬워요" },
  answerWas: { zh: "正確答案：{a}", en: "The answer: {a}", ja: "正解：{a}", vi: "Đáp án đúng: {a}", es: "Respuesta correcta: {a}", ko: "정답: {a}" },
  next: { zh: "下一題", en: "Next question", ja: "次の問題", vi: "Câu tiếp theo", es: "Siguiente pregunta", ko: "다음 문제" },
  results: { zh: "看結果", en: "See how you did", ja: "結果を見る", vi: "Xem kết quả", es: "Ver resultados", ko: "결과 보기" },
  roundDone: { zh: "這一輪結束", en: "Round complete", ja: "このラウンドは終了", vi: "Kết thúc vòng này", es: "Ronda terminada", ko: "라운드 종료" },
  roundScore: { zh: "答對 {n} / {total} 題", en: "{n} of {total} right", ja: "{total}問中{n}問正解", vi: "Đúng {n} / {total} câu", es: "{n} de {total} correctas", ko: "{total}문제 중 {n}개 정답" },
  perfect: {
    zh: "全對！這些規則你都懂了。",
    en: "All correct. You know these rules.",
    ja: "全問正解！このルールはばっちりです。",
    vi: "Đúng hết! Bạn đã nắm vững các luật này.",
    es: "¡Todas correctas! Ya dominas estas reglas.",
    ko: "모두 정답! 이 규칙들은 완벽하게 알고 있네요.",
  },
  good: {
    zh: "不錯！答錯的題目再看一次說明，就會記住了。",
    en: "Nice work. Look over the ones you missed and they will stick.",
    ja: "いいですね！間違えた問題の説明をもう一度読めば、きっと覚えられます。",
    vi: "Tốt lắm! Xem lại giải thích của những câu sai là bạn sẽ nhớ.",
    es: "¡Bien! Repasa la explicación de las que fallaste y se te quedarán.",
    ko: "좋아요! 틀린 문제의 설명을 한 번 더 보면 확실히 기억할 거예요.",
  },
  again: { zh: "再來一輪", en: "Play another round", ja: "もう1ラウンド", vi: "Chơi thêm vòng nữa", es: "Otra ronda", ko: "한 라운드 더" },
  start: { zh: "開始這一球", en: "Play the rally", ja: "ラリーを再生", vi: "Bắt đầu pha bóng", es: "Jugar el punto", ko: "랠리 재생" },
  watching: { zh: "看這一球怎麼打⋯", en: "Watch the rally…", ja: "ラリーの展開を見てください⋯", vi: "Xem pha bóng diễn ra thế nào⋯", es: "Mira cómo se juega el punto⋯", ko: "랠리를 지켜보세요…" },
  won: {
    zh: "{team}（{role}）贏了這一球",
    en: "{team} ({role}) won the rally",
    ja: "{team}（{role}）がラリーを取りました",
    vi: "{team} ({role}) thắng pha bóng này",
    es: "{team} ({role}) ganó el punto",
    ko: "{team}({role})이 랠리를 따냈어요",
  },
  serving: { zh: "發球方", en: "serving team", ja: "サーブ側", vi: "đội giao bóng", es: "equipo que saca", ko: "서브 팀" },
  receiving: { zh: "接球方", en: "receiving team", ja: "レシーブ側", vi: "đội đỡ giao bóng", es: "equipo que resta", ko: "리시브 팀" },
  ask: {
    zh: "下一球要怎麼報分？",
    en: "What is the call for the next serve?",
    ja: "次のサーブのスコアコールは？",
    vi: "Pha tiếp theo hô điểm thế nào?",
    es: "¿Cómo se canta el marcador del siguiente saque?",
    ko: "다음 서브의 스코어 콜은?",
  },
  tally: { zh: "答對 {r} / {n}", en: "{r} of {n} right", ja: "正解 {r} / {n}", vi: "Đúng {r} / {n}", es: "{r} de {n} correctas", ko: "정답 {r} / {n}" },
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
    <div className="flex flex-col items-center gap-2 rounded-xl bg-fill p-4 text-center ring-1 ring-hairline">
      <p className="text-sm font-medium text-ink-caption">{tr(COPY.roundDone, lang)}</p>
      <p className="text-3xl font-bold tabular-nums text-ink">{fill(tr(COPY.roundScore, lang), { n: judge.right, total })}</p>
      <p className="text-sm leading-relaxed text-ink-body">{tr(perfect ? COPY.perfect : COPY.good, lang)}</p>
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
      <div className="flex items-center justify-between text-xs font-medium text-ink-caption">
        <span>{fill(tr(COPY.question, lang), { n: judge.index + 1, total })}</span>
        <span className="tabular-nums">{fill(tr(COPY.right, lang), { n: judge.right })}</span>
      </div>
      <p className="text-base font-semibold leading-snug text-ink">{tr(q.prompt, lang)}</p>
      {!answered ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            {JUDGEMENTS.map((j) => (
              <button
                key={j.value}
                type="button"
                onClick={() => answer(j.value)}
                className="flex flex-col items-center gap-0.5 rounded-xl bg-fill-strong px-1 py-2.5 transition hover:bg-fill-hover"
              >
                <span className="text-base font-bold text-ink">{tr(j.label, lang)}</span>
                <span className="text-2xs leading-tight text-ink-caption">{tr(j.hint, lang)}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={restart} className="inline-flex items-center gap-1 self-start text-sm text-ink-secondary underline-offset-4 transition hover:text-ink hover:underline pointer-coarse:min-h-11">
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
        <p className="text-right text-xs font-medium tabular-nums text-ink-caption">{fill(tr(COPY.tally, lang), { r: call.right, n: call.asked })}</p>
      )}
      <ScoreCall game={call.before} />
      {phase === "ready" && (
        <button type="button" onClick={play} className={NEXT}>
          {tr(COPY.start, lang)}
        </button>
      )}
      {phase === "playing" && <p className="text-sm text-ink-secondary">{tr(COPY.watching, lang)}</p>}
      {phase === "result" && (
        <>
          <p className="flex items-center gap-2 text-sm text-ink-body">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TEAM[call.winner].color }} />
            {fill(tr(COPY.won, lang), { team: tr(TEAM[call.winner].name, lang), role: tr(role, lang) })}
          </p>
          <p className="text-base font-semibold text-ink">{tr(COPY.ask, lang)}</p>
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
                      ? "bg-fill-strong text-ink hover:bg-fill-hover"
                      : state === "right"
                        ? "bg-accent text-on-accent"
                        : state === "wrong"
                          ? "bg-fault/30 text-red-100 ring-1 ring-fault/60"
                          : "bg-fill text-ink-hint"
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
      <p className={`text-sm leading-relaxed text-ink-secondary ${MORE}`}>{tr(mode === "judge" ? COPY.judgeIntro : COPY.callIntro, lang)}</p>
      {mode === "judge" ? <Judge /> : <CallDrill />}
    </>
  );
}
