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
    title: { zh: "好球", en: "Legal serve" },
    desc: { zh: "球落在對角的發球區裡。", en: "The ball landed inside the diagonal service court." },
  },
  line: {
    ok: true,
    title: { zh: "好球（壓線）", en: "Legal serve (on the line)" },
    desc: {
      zh: "壓到底線、邊線或中線，都算界內。",
      en: "The baseline, sideline and centerline all count as in.",
    },
  },
  kitchen: {
    ok: false,
    title: { zh: "失誤：落在廚房", en: "Fault: in the kitchen" },
    desc: { zh: "發球必須越過廚房才算數。", en: "A serve has to clear the kitchen." },
  },
  kitchenLine: {
    ok: false,
    title: { zh: "失誤：壓到廚房線", en: "Fault: on the kitchen line" },
    desc: {
      zh: "廚房線算廚房的一部分，發球壓到就是失誤。",
      en: "The kitchen line is part of the kitchen, so a serve that touches it is a fault.",
    },
  },
  wrongCourt: {
    ok: false,
    title: { zh: "失誤：發錯區", en: "Fault: wrong service court" },
    desc: { zh: "球要發到對角，不是正對面。", en: "Serve diagonally, not straight ahead." },
  },
  out: {
    ok: false,
    title: { zh: "失誤：出界", en: "Fault: out" },
    desc: { zh: "球落在球場外面。", en: "The ball landed outside the court." },
  },
  net: {
    ok: false,
    title: { zh: "失誤：掛網", en: "Fault: into the net" },
    desc: { zh: "球打到網子，沒有過去。", en: "The ball hit the net and did not go over." },
  },
  short: {
    ok: false,
    title: { zh: "失誤：沒過網", en: "Fault: did not cross the net" },
    desc: { zh: "球落在自己這一邊。", en: "The ball landed on the server's own side." },
  },
};

const verdict = (code: VerdictCode): Verdict => ({ code, ...VERDICTS[code] });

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
  { id: "in", label: { zh: "好球", en: "Legal" }, target: [-1.6, -5.0] },
  { id: "line", label: { zh: "壓底線", en: "On the baseline" }, target: [-1.5, -(halfL - 0.02)] },
  { id: "kitchen", label: { zh: "落在廚房", en: "In the kitchen" }, target: [-1.5, -1.3] },
  { id: "kitchenLine", label: { zh: "壓廚房線", en: "On the kitchen line" }, target: [-1.5, -(nvz - 0.025)] },
  { id: "wrongCourt", label: { zh: "發錯區", en: "Wrong court" }, target: [1.5, -5.0] },
  { id: "out", label: { zh: "出界", en: "Out" }, target: [-3.7, -5.2] },
  { id: "net", label: { zh: "掛網", en: "Into the net" }, target: [-1.2, -0.25] },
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
  title: { zh: "發球", en: "Serve" },
  desc: { zh: "下手擊球，球往對角飛。", en: "An underhand hit sends the ball cross-court." },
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
  { zh: "下手發球，球拍由下往上揮。", en: "Serve underhand, with the paddle moving in an upward arc." },
  { zh: "擊球點要低於腰部。", en: "Contact the ball below your waist." },
  {
    zh: "擊球時至少一隻腳在底線後方，不能踩線。",
    en: "At contact, at least one foot is behind the baseline and neither foot touches it.",
  },
  {
    zh: "球要落在對角的發球區，不能落在廚房或廚房線上。",
    en: "The ball must land in the diagonal service court, not in the kitchen or on the kitchen line.",
  },
  {
    zh: "每次只有一次發球機會。球擦網後落在正確的區域，繼續打。",
    en: "You get one serve attempt. A serve that clips the net and lands in the correct court stays in play.",
  },
];

export const DROP_SERVE_NOTE: Bilingual = {
  zh: "也可以用落地發球（Drop serve）：讓球自然落地彈起再打，這時前兩條不適用。",
  en: "You may also use a drop serve: let the ball drop and bounce, then hit it. The first two rules then do not apply.",
};
