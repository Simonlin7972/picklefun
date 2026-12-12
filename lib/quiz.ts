import { CASES } from "./cases";
import { COURT, netHeight } from "./court";
import { KITCHEN_DEMOS } from "./kitchen";
import { beatEnd, hitKey, sequence, type Demo, type Rally, type Step } from "./rally";
import { callOf, newGame, otherTeam, rallyWon, type Game } from "./scoring";
import { buildServe, presetsFor, type ServeSide } from "./serve";
import { arc, bounce, type V3 } from "./trajectory";
import { buildTwoBounce } from "./twoBounce";
import type { Bilingual } from "./zones";

/** The practice chapter has two drills: judging a play, and calling the score. */
export type QuizMode = "judge" | "call";

/** What the visitor says about a play: good and play on, a fault that ends the rally, or play it again. */
export type Judgement = "ok" | "fault" | "let";

export const JUDGEMENTS: { value: Judgement; label: Bilingual; hint: Bilingual }[] = [
  { value: "ok", label: { zh: "好球", en: "Good", ja: "有効", vi: "Bóng tốt", es: "Buena", ko: "유효" }, hint: {
    zh: "合法，繼續打",
    en: "Legal, play on",
    ja: "ルールどおり、プレー続行",
    vi: "Hợp lệ, đánh tiếp",
    es: "Legal, se sigue jugando",
    ko: "정상, 계속 플레이",
  } },
  { value: "fault", label: { zh: "失誤", en: "Fault", ja: "フォルト", vi: "Lỗi", es: "Falta", ko: "폴트" }, hint: {
    zh: "這一分結束",
    en: "The rally ends",
    ja: "このラリーは終了",
    vi: "Pha bóng kết thúc",
    es: "El punto termina",
    ko: "이 랠리는 끝",
  } },
  { value: "let", label: { zh: "重發", en: "Replay", ja: "やり直し", vi: "Đánh lại", es: "Repetir", ko: "다시 하기" }, hint: {
    zh: "重新再打一次",
    en: "Play it again",
    ja: "もう一度プレーし直す",
    vi: "Chơi lại pha đó",
    es: "Se vuelve a jugar",
    ko: "다시 한 번 플레이",
  } },
];

export type Question = {
  id: string;
  /** What to decide while watching. */
  prompt: Bilingual;
  answer: Judgement;
  build: () => Rally;
};

const { ballR, halfL } = COURT;

const SERVE_PROMPT: Bilingual = {
  zh: "這顆發球算好球嗎？",
  en: "Is this serve good?",
  ja: "このサーブは有効ですか？",
  vi: "Cú giao bóng này có hợp lệ không?",
  es: "¿Este saque es bueno?",
  ko: "이 서브는 유효할까요?",
};

function serveQuestion(side: ServeSide, preset: string): Question {
  const target = presetsFor(side).find((p) => p.id === preset)!.target;
  const ok = buildServe(side, target).verdict.ok;
  return { id: `serve-${side}-${preset}`, prompt: SERVE_PROMPT, answer: ok ? "ok" : "fault", build: () => buildServe(side, target).rally };
}

const demo = (demos: Demo[], id: string) => demos.find((d) => d.id === id)!.build;

/**
 * A serve that clips the top of the net and still drops into the right service court. It
 * used to be replayed; since 2021 it is simply in play, which is why it is worth asking.
 */
function netCordServe(): Rally {
  const windUp = 0.45;
  const contact: V3 = [1.5, 0.74, halfL + 0.35];
  const clip: V3 = [-0.12, netHeight(-0.12) + ballR, 0];
  const toNet = arc(contact, clip, 1.6);
  const land: V3 = [-1.3, ballR, -2.9];
  const dribble = arc(clip, land, clip[1] + 0.12);
  const up = bounce(dribble, 0.5, 0.5);
  const beats = sequence(windUp, [toNet, dribble, up]);
  const [, tClip, tLand] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[2]) + 0.5;
  const steps: Step[] = [
    {
      t0: 0,
      t1: tClip,
      title: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" },
      desc: {
        zh: "發得有點低，球朝網子飛去。",
        en: "The serve is a little low and heads for the top of the net.",
        ja: "サーブが少し低く、ボールがネットに向かって飛んでいきます。",
        vi: "Cú giao hơi thấp, bóng bay về phía mép lưới.",
        es: "El saque sale un poco bajo y la pelota va hacia la parte de arriba de la red.",
        ko: "서브가 조금 낮아서 공이 네트 쪽으로 날아가요.",
      },
    },
    {
      t0: tClip,
      t1: tLand,
      title: { zh: "擦網", en: "It clips the net", ja: "ネットをかすめる", vi: "Chạm mép lưới", es: "Toca la red", ko: "네트에 스침" },
      desc: {
        zh: "球擦過網頂，翻過去往下掉。",
        en: "The ball brushes the tape and drops over.",
        ja: "ボールがネットの上をかすめ、向こう側へ落ちます。",
        vi: "Bóng sượt qua mép lưới, lật qua và rơi xuống.",
        es: "La pelota roza la parte de arriba de la red, pasa y cae.",
        ko: "공이 네트 위를 스치고 넘어가 떨어져요.",
      },
    },
    {
      t0: tLand,
      t1: duration,
      title: {
        zh: "好球：擦網照打",
        en: "Good: a net serve is played",
        ja: "有効：ネットに触れてもそのままプレー",
        vi: "Bóng tốt: chạm lưới vẫn đánh tiếp",
        es: "Buena: si toca la red, se sigue jugando",
        ko: "유효: 네트에 닿아도 그대로 플레이",
      },
      desc: {
        zh: "以前發球擦網要重發，2021 年起取消了。只要過網、落在對角的發球區，就是好球，接球方要繼續打。",
        en: "A serve that touched the net used to be replayed; since 2021 it is not. If it goes over and lands in the diagonal service court, it is good and the receiver plays it.",
        ja: "以前はサーブがネットに触れるとやり直しでしたが、2021年に廃止されました。ネットを越えて対角のサービスコートに入れば有効で、レシーバー側はそのままプレーを続けます。",
        vi: "Trước đây giao bóng chạm lưới phải giao lại, nhưng từ năm 2021 quy định này đã bị bỏ. Chỉ cần bóng qua lưới và rơi vào ô giao bóng chéo bên kia là hợp lệ, bên đỡ giao bóng phải đánh tiếp.",
        es: "Antes, un saque que tocaba la red se repetía; desde 2021 ya no. Si pasa la red y cae en el cuadro de saque en diagonal, es bueno y el equipo restador tiene que seguir jugando.",
        ko: "예전에는 서브가 네트에 닿으면 다시 했지만, 2021년부터 없어졌어요. 네트를 넘어 대각선 서비스 코트에 들어가면 유효이고, 리시버는 그대로 플레이를 이어 가요.",
      },
      tone: "ok",
    },
  ];
  return {
    beats,
    duration,
    hold: contact,
    steps,
    markers: [{ step: 2, pos: [land[0], 0, land[2]], kind: "ok", label: { zh: "好球", en: "Good", ja: "有効", vi: "Bóng tốt", es: "Buena", ko: "유효" } }],
    players: {
      near: [hitKey("near", windUp, contact, "serve")],
      far: [{ t: 0, stand: [-1.6, 0, -(halfL + 0.4)] }],
    },
    pathColor: "#ffffff",
    fullPath: false,
  };
}

const KITCHEN_PROMPT: Bilingual = {
  zh: "這次擊球合法嗎？",
  en: "Is this shot legal?",
  ja: "このショットは有効ですか？",
  vi: "Cú đánh này có hợp lệ không?",
  es: "¿Es legal este golpe?",
  ko: "이 샷, 규칙에 맞을까요?",
};

export const QUESTIONS: Question[] = [
  serveQuestion("right", "in"),
  serveQuestion("left", "kitchen"),
  serveQuestion("right", "kitchenLine"),
  serveQuestion("left", "line"),
  serveQuestion("right", "wrongCourt"),
  { id: "serve-net-cord", prompt: SERVE_PROMPT, answer: "ok", build: netCordServe },
  {
    id: "bounce-legal",
    prompt: {
      zh: "第三拍截擊，這樣打合法嗎？",
      en: "The third shot is a volley. Is that legal?",
      ja: "3打目をボレーしました。これは有効ですか？",
      vi: "Cú thứ ba đánh vô-lê, như vậy có hợp lệ không?",
      es: "El tercer golpe es una volea. ¿Es legal?",
      ko: "세 번째 샷을 발리했어요. 규칙에 맞을까요?",
    },
    answer: "ok",
    build: () => buildTwoBounce("legal"),
  },
  {
    id: "bounce-fault",
    prompt: {
      zh: "發球方直接截擊接發球，合法嗎？",
      en: "The serving side volleys the return. Is that legal?",
      ja: "サーブ側がリターンをそのままボレーしました。有効ですか？",
      vi: "Bên giao bóng vô-lê luôn cú trả giao bóng, có hợp lệ không?",
      es: "El equipo que saca volea el resto. ¿Es legal?",
      ko: "서브 쪽이 리턴을 바로 발리했어요. 규칙에 맞을까요?",
    },
    answer: "fault",
    build: () => buildTwoBounce("fault"),
  },
  { id: "kitchen-inside", prompt: KITCHEN_PROMPT, answer: "fault", build: demo(KITCHEN_DEMOS, "inside") },
  { id: "kitchen-momentum", prompt: KITCHEN_PROMPT, answer: "fault", build: demo(KITCHEN_DEMOS, "momentum") },
  { id: "kitchen-bounced", prompt: KITCHEN_PROMPT, answer: "ok", build: demo(KITCHEN_DEMOS, "bounced") },
  { id: "kitchen-behind", prompt: KITCHEN_PROMPT, answer: "ok", build: demo(KITCHEN_DEMOS, "behind") },
  {
    id: "case-line",
    prompt: {
      zh: "球落在邊線上，這一球算？",
      en: "The ball lands on the sideline. What is it?",
      ja: "ボールがサイドラインの上に落ちました。判定は？",
      vi: "Bóng rơi trúng vạch biên, tính sao?",
      es: "La pelota cae sobre la línea lateral. ¿Cómo se juzga?",
      ko: "공이 사이드라인 위에 떨어졌어요. 판정은?",
    },
    answer: "ok",
    build: demo(CASES, "line"),
  },
  {
    id: "case-out",
    prompt: {
      zh: "你讓開沒打，對手這一拍算？",
      en: "You let it go. What was the opponent's shot?",
      ja: "あなたは打たずに見送りました。相手のこのショットの判定は？",
      vi: "Bạn né ra không đánh, cú đánh này của đối thủ tính sao?",
      es: "La dejas pasar sin golpearla. ¿Cómo queda el golpe del rival?",
      ko: "치지 않고 그냥 보냈어요. 상대 샷의 판정은?",
    },
    answer: "fault",
    build: demo(CASES, "letItGo"),
  },
  {
    id: "case-double",
    prompt: {
      zh: "對手放短球，你沒追到。結果？",
      en: "The opponent drops it short and you do not get there. What happens?",
      ja: "相手が短いボールを落とし、あなたは追いつけませんでした。結果は？",
      vi: "Đối thủ bỏ nhỏ bóng ngắn, bạn không đuổi kịp. Kết quả thế nào?",
      es: "El rival hace una dejada corta y no llegas. ¿Qué pasa?",
      ko: "상대가 짧게 떨어뜨렸고, 따라가지 못했어요. 결과는?",
    },
    answer: "fault",
    build: demo(CASES, "double"),
  },
];

export const QUESTION_BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q])) as Record<string, Question>;

/** Questions in one round. */
export const ROUND = 8;

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A fresh round: a random selection of questions, in random order. */
export const newRound = (): string[] => shuffle(QUESTIONS.map((q) => q.id)).slice(0, ROUND);

const WATCH = { zh: "仔細看", en: "Watch closely", ja: "よく見て", vi: "Xem kỹ", es: "Mira bien", ko: "잘 보세요" } satisfies Bilingual;

/**
 * The play as a question: the same ball and players, without anything that gives the
 * answer away (verdict marks, coloured paths, step titles). The path still appears shot by shot.
 */
export function asQuestion(rally: Rally): Rally {
  const steps = rally.beats.map((b, i) => ({
    t0: i === 0 ? 0 : b.t0,
    t1: rally.beats[i + 1]?.t0 ?? rally.duration,
    title: { zh: `${WATCH.zh} ${i + 1}`, en: `${WATCH.en} ${i + 1}`, ja: `${WATCH.ja} ${i + 1}`, vi: `${WATCH.vi} ${i + 1}`, es: `${WATCH.es} ${i + 1}`, ko: `${WATCH.ko} ${i + 1}` },
    desc: WATCH,
  }));
  return { ...rally, steps, markers: [], pathColor: "#ffffff", fullPath: false };
}

/** The step that settles the play: the last one marked good or bad, or else the last one. */
export function verdictOf(rally: Rally): Step {
  return [...rally.steps].reverse().find((s) => s.tone) ?? rally.steps[rally.steps.length - 1];
}

// ---- Calling the score ----

export type Call = [number, number, 1 | 2];

export const callText = (c: Call) => c.join("–");

/** A game partway through, reached by playing random rallies from the start; now and then the opening 0–0–2. */
export function randomGame(): Game {
  for (;;) {
    let g = newGame();
    const rallies = Math.random() < 0.15 ? 0 : 3 + Math.floor(Math.random() * 22);
    // Serving teams win a little more often than not, as in real games.
    for (let i = 0; i < rallies; i++) g = rallyWon(g, Math.random() < 0.55 ? g.serving : otherTeam(g.serving));
    if (!g.winner && Math.max(g.score.A, g.score.B) <= 9) return g;
  }
}

const same = (a: Call, b: Call) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

/**
 * Four calls to choose from: the right one and three that beginners commonly give instead
 * (the old call, the server number wrong, the scores the wrong way round, the wrong team scoring).
 */
export function callChoices(before: Game, after: Game): { options: Call[]; correct: number } {
  const right = callOf(after);
  const [a, b, n] = right;
  const flip = (x: 1 | 2): 1 | 2 => (x === 1 ? 2 : 1);
  const wrong: Call[] = [callOf(before), [a, b, flip(n)], [b, a, n], [a + 1, b, n], [a, b + 1, n], [b, a, flip(n)]];
  const picked: Call[] = [];
  for (const c of shuffle(wrong)) {
    if (picked.length === 3) break;
    if (!same(c, right) && !picked.some((p) => same(p, c))) picked.push(c);
  }
  const options = shuffle([right, ...picked]);
  return { options, correct: options.findIndex((c) => same(c, right)) };
}
