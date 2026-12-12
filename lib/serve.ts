import { COURT, netHeight } from "./court";
import { beatEnd, hitKey, sequence, type Rally } from "./rally";
import { arc, at, bounce, endOf, fall, velocityAt, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const { halfW, halfL, nvz, line, ballR, postX } = COURT;

/** Which service court the server stands behind, as they face the net. */
export type ServeSide = "right" | "left";

/** Landing point on the court, as [x, z]. */
export type Target = [number, number];

export type VerdictCode =
  | "in"
  | "line"
  | "kitchen"
  | "kitchenLine"
  | "wrongCourt"
  | "out"
  | "net"
  | "short";

export type Verdict = { code: VerdictCode; ok: boolean; title: Bilingual; desc: Bilingual };

const VERDICTS: Record<VerdictCode, Omit<Verdict, "code">> = {
  in: {
    ok: true,
    title: { zh: "好球", en: "Legal serve", ja: "有効なサーブ", vi: "Giao bóng hợp lệ", es: "Saque válido", ko: "정상 서브" },
    desc: {
      zh: "球落在對角的發球區裡。",
      en: "The ball landed inside the diagonal service court.",
      ja: "ボールが対角のサービスコートの中に落ちました。",
      vi: "Bóng rơi vào ô giao bóng chéo góc.",
      es: "La pelota cayó dentro del cuadro de saque en diagonal.",
      ko: "공이 대각선 서비스 코트 안에 떨어졌어요.",
    },
  },
  line: {
    ok: true,
    title: { zh: "好球（壓線）", en: "Legal serve (on the line)", ja: "有効なサーブ（ライン上）", vi: "Giao bóng hợp lệ (chạm vạch)", es: "Saque válido (sobre la línea)", ko: "정상 서브(라인 위)" },
    desc: {
      zh: "壓到底線、邊線或中線，都算界內。",
      en: "The baseline, sideline and centerline all count as in.",
      ja: "ベースライン、サイドライン、センターラインのどれに触れても、インです。",
      vi: "Chạm vạch cuối sân, vạch biên hay vạch giữa đều tính là trong sân.",
      es: "Tocar la línea de fondo, la lateral o la central cuenta como dentro.",
      ko: "베이스라인, 사이드라인, 센터라인 어디에 걸쳐도 인이에요.",
    },
  },
  kitchen: {
    ok: false,
    title: { zh: "失誤：落在廚房", en: "Fault: in the kitchen", ja: "フォルト：キッチンに落下", vi: "Lỗi: rơi vào bếp", es: "Falta: en la cocina", ko: "폴트: 키친에 떨어짐" },
    desc: {
      zh: "發球必須越過廚房才算數。",
      en: "A serve has to clear the kitchen.",
      ja: "サーブはキッチンを越えなければなりません。",
      vi: "Giao bóng phải vượt qua bếp mới hợp lệ.",
      es: "El saque tiene que pasar la cocina.",
      ko: "서브는 키친을 넘어가야 해요.",
    },
  },
  kitchenLine: {
    ok: false,
    title: { zh: "失誤：壓到廚房線", en: "Fault: on the kitchen line", ja: "フォルト：キッチンライン上", vi: "Lỗi: chạm vạch bếp", es: "Falta: sobre la línea de cocina", ko: "폴트: 키친 라인에 걸침" },
    desc: {
      zh: "廚房線算廚房的一部分，發球壓到就是失誤。",
      en: "The kitchen line is part of the kitchen, so a serve that touches it is a fault.",
      ja: "キッチンラインはキッチンの一部なので、サーブが触れるとフォルトです。",
      vi: "Vạch bếp là một phần của bếp, nên giao bóng chạm vạch là lỗi.",
      es: "La línea de cocina forma parte de la cocina, así que si el saque la toca, es falta.",
      ko: "키친 라인은 키친의 일부라서, 서브가 닿으면 폴트예요.",
    },
  },
  wrongCourt: {
    ok: false,
    title: { zh: "失誤：發錯區", en: "Fault: wrong service court", ja: "フォルト：サービスコート違い", vi: "Lỗi: sai ô giao bóng", es: "Falta: cuadro equivocado", ko: "폴트: 서비스 코트 잘못" },
    desc: {
      zh: "球要發到對角，不是正對面。",
      en: "Serve diagonally, not straight ahead.",
      ja: "サーブは対角に打ちます。正面ではありません。",
      vi: "Phải giao bóng chéo góc, không phải thẳng phía trước.",
      es: "Saca en diagonal, no al frente.",
      ko: "서브는 정면이 아니라 대각선으로 넣어요.",
    },
  },
  out: {
    ok: false,
    title: { zh: "失誤：出界", en: "Fault: out", ja: "フォルト：アウト", vi: "Lỗi: ra ngoài", es: "Falta: fuera", ko: "폴트: 아웃" },
    desc: {
      zh: "球落在球場外面。",
      en: "The ball landed outside the court.",
      ja: "ボールがコートの外に落ちました。",
      vi: "Bóng rơi ngoài sân.",
      es: "La pelota cayó fuera de la pista.",
      ko: "공이 코트 밖에 떨어졌어요.",
    },
  },
  net: {
    ok: false,
    title: { zh: "失誤：掛網", en: "Fault: into the net", ja: "フォルト：ネット", vi: "Lỗi: vào lưới", es: "Falta: a la red", ko: "폴트: 네트" },
    desc: {
      zh: "球打到網子，沒有過去。",
      en: "The ball hit the net and did not go over.",
      ja: "ボールがネットに当たり、越えませんでした。",
      vi: "Bóng chạm lưới và không qua được.",
      es: "La pelota dio en la red y no pasó.",
      ko: "공이 네트에 맞고 넘어가지 못했어요.",
    },
  },
  short: {
    ok: false,
    title: { zh: "失誤：沒過網", en: "Fault: did not cross the net", ja: "フォルト：ネットを越えない", vi: "Lỗi: không qua lưới", es: "Falta: no pasó la red", ko: "폴트: 네트를 못 넘김" },
    desc: {
      zh: "球落在自己這一邊。",
      en: "The ball landed on the server's own side.",
      ja: "ボールが自分側のコートに落ちました。",
      vi: "Bóng rơi ở phần sân của chính mình.",
      es: "La pelota cayó en tu propio lado.",
      ko: "공이 서버 쪽 코트에 떨어졌어요.",
    },
  },
};

/** The ruling for a code, with its words. */
export const verdict = (code: VerdictCode): Verdict => ({ code, ...VERDICTS[code] });

/** The far-side x direction of the legal court: a serve from the right goes to x < 0. */
const legalSign = (side: ServeSide) => (side === "right" ? -1 : 1);

/** Judges a serve by where it lands. Net contact is handled separately in buildServe. */
export function judgeLanding(side: ServeSide, [x, z]: Target): Verdict {
  if (z >= 0) return verdict("short");
  const ax = Math.abs(x);
  const az = Math.abs(z);
  if (ax > halfW || az > halfL) return verdict("out");
  if (az > nvz - line && az <= nvz) return verdict("kitchenLine");
  if (az <= nvz) return verdict("kitchen");
  const onCenterline = ax <= line / 2;
  if (!onCenterline && Math.sign(x) !== legalSign(side)) return verdict("wrongCourt");
  const onLine = onCenterline || ax >= halfW - line || az >= halfL - line;
  return verdict(onLine ? "line" : "in");
}

/** The area the landing point may be dragged across. */
export function clampTarget([x, z]: Target): Target {
  return [Math.min(Math.max(x, -4.7), 4.7), Math.min(Math.max(z, -9), 5.5)];
}

export type Preset = { id: string; label: Bilingual; target: Target };

/** Example landing points for a serve from the right; mirrored for the left. */
const RIGHT_PRESETS: Preset[] = [
  { id: "in", label: { zh: "好球", en: "Legal", ja: "有効", vi: "Hợp lệ", es: "Válido", ko: "정상" }, target: [-1.6, -5.0] },
  { id: "line", label: {
    zh: "壓底線",
    en: "On the baseline",
    ja: "ベースライン上",
    vi: "Chạm vạch cuối sân",
    es: "Sobre la línea de fondo",
    ko: "베이스라인 위",
  }, target: [-1.5, -(halfL - 0.02)] },
  { id: "kitchen", label: { zh: "落在廚房", en: "In the kitchen", ja: "キッチンに落下", vi: "Rơi vào bếp", es: "En la cocina", ko: "키친에 떨어짐" }, target: [-1.5, -1.3] },
  { id: "kitchenLine", label: {
    zh: "壓廚房線",
    en: "On the kitchen line",
    ja: "キッチンライン上",
    vi: "Chạm vạch bếp",
    es: "Sobre la línea de cocina",
    ko: "키친 라인 위",
  }, target: [-1.5, -(nvz - 0.025)] },
  { id: "wrongCourt", label: { zh: "發錯區", en: "Wrong court", ja: "コート違い", vi: "Sai ô", es: "Cuadro equivocado", ko: "코트 잘못" }, target: [1.5, -5.0] },
  { id: "out", label: { zh: "出界", en: "Out", ja: "アウト", vi: "Ra ngoài", es: "Fuera", ko: "아웃" }, target: [-3.7, -5.2] },
  { id: "net", label: { zh: "掛網", en: "Into the net", ja: "ネット", vi: "Vào lưới", es: "A la red", ko: "네트" }, target: [-1.2, -0.25] },
];

export function presetsFor(side: ServeSide): Preset[] {
  const flip = side === "right" ? 1 : -1;
  return RIGHT_PRESETS.map((p) => ({ ...p, target: [p.target[0] * flip, p.target[1]] }));
}

export const DEFAULT_TARGET: Record<ServeSide, Target> = { right: [-1.6, -5.0], left: [1.6, -5.0] };

/** Seconds of wind-up before the paddle meets the ball. */
const WIND_UP = 0.45;
const APEX = 1.9;

const COLOR = { ok: "#b7f24a", fault: "#ff6a5c" };

const SERVE_STEP: Pick<Rally["steps"][number], "title" | "desc"> = {
  title: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" },
  desc: {
    zh: "下手擊球，球往對角飛。",
    en: "An underhand hit sends the ball cross-court.",
    ja: "アンダーハンドで打ち、ボールは対角へ飛びます。",
    vi: "Đánh bóng từ dưới lên, bóng bay chéo góc.",
    es: "Un golpe por abajo manda la pelota en diagonal.",
    ko: "언더핸드로 쳐서 공을 대각선으로 보내요.",
  },
};

export function buildServe(side: ServeSide, target: Target): { rally: Rally; verdict: Verdict } {
  const sx = side === "right" ? 1.5 : -1.5;
  const contact: V3 = [sx, 0.74, halfL + 0.35];
  const shot = arc(contact, [target[0], ballR, target[1]], APEX);

  // Does the ball reach the net plane below the top of the net?
  let hitsNet = false;
  let tNet = 0;
  if (target[1] < 0) {
    tNet = (0 - contact[2]) / shot.v0[2];
    const p = at(shot, tNet);
    hitsNet = Math.abs(p[0]) <= postX && p[1] - ballR < netHeight(p[0]);
  }

  const result = hitsNet ? verdict("net") : judgeLanding(side, target);
  const flight = hitsNet ? { ...shot, duration: tNet } : shot;
  const after = hitsNet
    ? // The ball dies on the net and drops on the server's side.
      fall([at(shot, tNet)[0], at(shot, tNet)[1], 0.06], [shot.v0[0] * 0.1, Math.min(velocityAt(shot, tNet)[1], 0) * 0.3, 0.7])
    : bounce(shot, 0.55, 0.5);
  const beats = sequence(WIND_UP, [flight, after]);
  const tLand = beatEnd(beats[0]);
  const duration = beatEnd(beats[1]) + 0.4;
  const mark: V3 = hitsNet ? [endOf(after)[0], 0, endOf(after)[2]] : [target[0], 0, target[1]];
  const receiverX = legalSign(side) * 1.6;

  const rally: Rally = {
    beats,
    duration,
    hold: contact,
    steps: [
      { t0: 0, t1: tLand, ...SERVE_STEP },
      { t0: tLand, t1: duration, title: result.title, desc: result.desc, tone: result.ok ? "ok" : "fault" },
    ],
    markers: [{ step: 1, pos: mark, kind: result.ok ? "ok" : "fault", label: result.title }],
    players: {
      near: [hitKey("near", WIND_UP, contact, "serve")],
      far: [{ t: 0, stand: [receiverX, 0, -(halfL + 0.4)] }],
    },
    pathColor: result.ok ? COLOR.ok : COLOR.fault,
    fullPath: true,
  };
  return { rally, verdict: result };
}

export const SERVE_RULES: Bilingual[] = [
  {
    zh: "下手發球，球拍由下往上揮。",
    en: "Serve underhand, with the paddle moving in an upward arc.",
    ja: "サーブはアンダーハンドで、パドルを下から上へ振ります。",
    vi: "Giao bóng tay thấp, vung vợt từ dưới lên.",
    es: "Saca por abajo, moviendo la pala de abajo hacia arriba.",
    ko: "서브는 언더핸드로, 패들을 아래에서 위로 휘둘러요.",
  },
  {
    zh: "擊球點要低於腰部。",
    en: "Contact the ball below your waist.",
    ja: "打点は腰より下にします。",
    vi: "Điểm chạm bóng phải thấp hơn thắt lưng.",
    es: "Golpea la pelota por debajo de la cintura.",
    ko: "타점은 허리보다 아래여야 해요.",
  },
  {
    zh: "擊球時至少一隻腳在底線後方，不能踩線。",
    en: "At contact, at least one foot is behind the baseline and neither foot touches it.",
    ja: "打つとき、少なくとも片足はベースラインの後ろに置き、ラインを踏んではいけません。",
    vi: "Khi đánh, ít nhất một chân phải ở sau vạch cuối sân, và không được giẫm vạch.",
    es: "Al golpear, al menos un pie debe estar detrás de la línea de fondo, sin pisar la línea.",
    ko: "칠 때 적어도 한 발은 베이스라인 뒤에 있어야 하고, 라인을 밟으면 안 돼요.",
  },
  {
    zh: "球要落在對角的發球區，不能落在廚房或廚房線上。",
    en: "The ball must land in the diagonal service court, not in the kitchen or on the kitchen line.",
    ja: "ボールは対角のサービスコートに落とします。キッチンやキッチンライン上に落ちてはいけません。",
    vi: "Bóng phải rơi vào ô giao bóng chéo góc, không được rơi vào bếp hay trên vạch bếp.",
    es: "La pelota debe caer en el cuadro de saque en diagonal, no en la cocina ni sobre la línea de cocina.",
    ko: "공은 대각선 서비스 코트에 떨어져야 해요. 키친이나 키친 라인 위에 떨어지면 안 돼요.",
  },
  {
    zh: "每次只有一次發球機會。球擦網後落在正確的區域，繼續打。",
    en: "You get one serve attempt. A serve that clips the net and lands in the correct court stays in play.",
    ja: "サーブのチャンスは毎回1回だけです。ネットに触れても正しいコートに落ちれば、そのままプレーを続けます。",
    vi: "Mỗi lần chỉ có một cơ hội giao bóng. Bóng chạm lưới mà vẫn rơi vào đúng ô thì tiếp tục chơi.",
    es: "Tienes un solo intento de saque. Si roza la red y cae en el cuadro correcto, se sigue jugando.",
    ko: "서브 기회는 매번 한 번뿐이에요. 네트에 스쳐도 올바른 코트에 떨어지면 그대로 플레이해요.",
  },
];

export const DROP_SERVE_NOTE: Bilingual = {
  zh: "也可以用落地發球（Drop serve）：讓球自然落地彈起再打，這時前兩條不適用。",
  en: "You may also use a drop serve: let the ball drop and bounce, then hit it. The first two rules then do not apply.",
  ja: "ドロップサーブを使うこともできます。ボールを自然に落としてバウンドさせてから打つ方法で、この場合は最初の2つのルールは適用されません。",
  vi: "Bạn cũng có thể giao bóng thả nảy (drop serve): thả bóng cho nảy tự nhiên rồi mới đánh; khi đó hai quy tắc đầu không áp dụng.",
  es: "También puedes usar el saque de bote: deja caer la pelota, que bote y luego golpéala. En ese caso, las dos primeras reglas no se aplican.",
  ko: "드롭 서브를 해도 돼요. 공을 자연스럽게 떨어뜨려 바운드시킨 뒤 치는 방법이고, 이때는 앞의 두 가지 규칙이 적용되지 않아요.",
};
