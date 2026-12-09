import { COURT } from "./court";
import { beatEnd, hitKey, sequence, type Demo, type PlayerKey, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, fall, type Segment, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const { halfL, nvz, ballR: r } = COURT;
/** Time to take in where everyone stands before the serve. */
const WIND_UP = 1.6;
/** Where a player waits at the kitchen line, measured from the net. */
const LINE = nvz + 0.45;
/** Just behind the baseline. */
const BACK = halfL + 0.3;

type Text = { title: Bilingual; desc: Bilingual };

const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
/** A player standing at `stand` from time t. */
const still = (t: number, stand: V3): PlayerKey => ({ t, stand });

/**
 * The opening spots, serving from the right-hand court. The near team serves: A serves
 * and B is A's partner. The far team receives: C returns and D is C's partner.
 */
const START = {
  partner: [-1.55, 0, halfL + 0.1] as V3,
  receiver: [-1.55, 0, -BACK] as V3,
  receiverPartner: [1.55, 0, -LINE] as V3,
};

const TEXT = {
  open: {
    title: { zh: "開局站位", en: "Where everyone starts" },
    desc: {
      zh: "發球方兩人都站在底線後面。接球方：接球員站底線，隊友直接站在廚房線。",
      en: "Both servers stand behind the baseline. On the receiving side, the receiver is at the baseline and the partner is already at the kitchen line.",
    },
  },
  serve: {
    title: { zh: "發球，兩人留在底線", en: "Serve, and stay back" },
    desc: {
      zh: "接發球一定會落地彈一次，所以發球方先別往前，站在後面才接得到。",
      en: "The return has to bounce, so the serving team stays back where they can reach it.",
    },
  },
  returnUp: {
    title: { zh: "接發球，接球員上網", en: "Return, and move up" },
    desc: {
      zh: "接球員把球回得深一點，然後馬上往前跑到廚房線，和隊友站成一排。",
      en: "The receiver hits the return deep, then runs up to the kitchen line to join the partner.",
    },
  },
  drop: {
    title: { zh: "第三拍放小球", en: "Third-shot drop" },
    desc: {
      zh: "發球方打一顆輕輕的小球（Drop），落進對方的廚房。對方只能輕輕回，發球方趁這段時間往前走。",
      en: "The serving team plays a soft drop that lands in the other kitchen. It can only be answered softly, which gives them time to move up.",
    },
  },
  allUp: {
    title: { zh: "四個人都到廚房線", en: "All four at the kitchen line" },
    desc: {
      zh: "雙方都站在廚房線，接下來是網前的小球對打（Dink）。誰先站到網前，誰就佔上風。",
      en: "Both teams are at the kitchen line, and the dinking starts. Whoever gets to the net first has the upper hand.",
    },
  },
  rush: {
    title: { zh: "發球後衝上網", en: "Rushing in after the serve" },
    desc: {
      zh: "發球員和隊友一發完球就往前跑。",
      en: "The server and partner run forward straight after the serve.",
    },
  },
  feet: {
    title: { zh: "球彈在腳邊", en: "A bounce at their feet" },
    desc: {
      zh: "接發球一定要讓它落地，結果剛好彈在跑到一半的發球員腳邊。",
      en: "The return must be allowed to bounce, and it bounces right at the feet of the server, still on the move.",
    },
  },
  rushNet: {
    title: { zh: "掛網", en: "Into the net" },
    desc: {
      zh: "邊跑邊打腳邊的球很難控制，這球打進網。發球後先留在底線，第三拍之後再上網。",
      en: "A ball at your feet on the run is hard to control, and this one goes into the net. Stay back after serving, and move up after the third shot.",
    },
  },
  stay: {
    title: { zh: "接完球留在底線", en: "Staying back after the return" },
    desc: {
      zh: "接球員回完球沒有往前，一直待在底線。",
      en: "The receiver hits the return and stays at the baseline.",
    },
  },
  drive: {
    title: { zh: "第三拍打到腳邊", en: "A third shot at the feet" },
    desc: {
      zh: "發球方把第三拍打得又深又低，落在底線的接球員腳邊，然後趁機往前。",
      en: "The serving team drives the third shot deep and low at the receiver's feet, then moves up.",
    },
  },
  pop: {
    title: { zh: "只能挑高", en: "Forced to pop it up" },
    desc: {
      zh: "腳邊的球很難壓低，只能回出一顆高球。",
      en: "A ball at the feet is hard to keep low, so it comes back high.",
    },
  },
  smashed: {
    title: { zh: "被扣殺", en: "Smashed away" },
    desc: {
      zh: "對方在網前扣殺得分。接發球後要馬上上網，跟隊友站在一起。",
      en: "The other team smashes it from the net. After returning, move up to join your partner.",
    },
  },
} satisfies Record<string, Text>;

export const POSITION_INTRO: Bilingual = {
  zh: "雙打四個人一開始站哪裡、什麼時候往前。目標是讓自己這邊兩個人都站到廚房線。",
  en: "Where the four players start in doubles, and when to move up. The aim is to get both of you to the kitchen line.",
};

export const POSITION_RULES: Bilingual[] = [
  { zh: "發球方：兩人都站在底線後面，因為接發球一定會落地。", en: "Serving team: both behind the baseline, because the return must bounce." },
  { zh: "接球方：接球員站底線，隊友直接站在廚房線。", en: "Receiving team: the receiver at the baseline, the partner at the kitchen line." },
  { zh: "接球員回完球馬上往前，和隊友並排。", en: "The receiver moves up straight after the return." },
  { zh: "發球方用第三拍小球（Drop）爭取時間，再一起上網。", en: "The serving team buys time with a third-shot drop, then moves up together." },
  { zh: "底線和廚房線中間最容易被打腳邊，不要停在那裡。", en: "Between the baseline and the kitchen line, balls land at your feet. Do not stop there." },
];

/** The serve and where it bounces, the same in every example. */
function serveShot() {
  const c1: V3 = [1.6, 0.74, BACK];
  const serve = arc(c1, [-1.5, r, -4.6], 2.4);
  const up1 = bounce(serve, 0.55, 0.5, 0.45);
  return { c1, serve, up1, c2: endOf(up1) };
}

function finish(segs: Segment[]) {
  const beats = sequence(WIND_UP, segs);
  return { beats, duration: beatEnd(beats[beats.length - 1]) + 0.4 };
}

const BASE = { pathColor: "#ffffff", fullPath: false } satisfies Partial<Rally>;

/** The serving team stays back, the receiver moves up, a drop lets the servers follow. */
function buildCorrect(): Rally {
  const { c1, serve, up1, c2 } = serveShot();
  const land2: V3 = [0.9, r, 5.3];
  const ret = arc(c2, land2, 2.8);
  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  const dropLand: V3 = [-0.5, r, -1.3];
  const drop = arc(c3, dropLand, 2.1);
  const up3 = bounce(drop, 0.45, 0.5, 0.4);
  const c4 = endOf(up3);
  const dink = arc(c4, [0.7, r, 1.2], 1.25);
  const up4 = bounce(dink, 0.45, 0.5, 0.4);
  const c5 = endOf(up4);
  const dink2 = arc(c5, [-0.9, r, -1.1], 1.25);
  const up5 = bounce(dink2, 0.45, 0.5, 0.5);

  const tServe = WIND_UP;
  const tReturn = tServe + serve.duration + up1.duration;
  const tThird = tReturn + ret.duration + up2.duration;
  const tFourth = tThird + drop.duration + up3.duration;
  const tFifth = tFourth + dink.duration + up4.duration;
  const { beats, duration } = finish([serve, up1, ret, up2, drop, up3, dink, up4, dink2, up5]);

  return {
    ...BASE,
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tServe, TEXT.open),
      step(tServe, tReturn, TEXT.serve),
      step(tReturn, tThird, TEXT.returnUp),
      step(tThird, tFourth, TEXT.drop),
      step(tFourth, duration, TEXT.allUp, "ok"),
    ],
    markers: [{ step: 3, pos: [dropLand[0], 0, dropLand[2]], kind: "bounce", label: { zh: "落進廚房", en: "Lands in the kitchen" } }],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3), hitKey("near", tFifth, c5, "dink")],
      far: [
        still(0, START.receiver),
        hitKey("far", tReturn, c2),
        still(Math.min(tReturn + 1.9, tFourth - 0.4), [-1.3, 0, -LINE]),
        hitKey("far", tFourth, c4, "dink"),
      ],
    },
    partners: {
      near: [still(0, START.partner), still(tThird, START.partner), still(tThird + 2.2, [-1.4, 0, LINE])],
      far: [still(0, START.receiverPartner)],
    },
  };
}

/** The serving team charges in and the return bounces at their feet. */
function buildRush(): Rally {
  const { c1, serve, up1, c2 } = serveShot();
  const land2: V3 = [1.2, r, 3.7];
  const ret = arc(c2, land2, 2.6);
  // It skids low off the bounce, right where the server is arriving.
  const up2 = bounce(ret, 0.45, 0.5, 0.2);
  const c3 = endOf(up2);
  const onNet: V3 = [0.7, 0.55, 0.04];
  const shot = arc(c3, onNet, 0.95);
  const drop = fall(onNet, [shot.v0[0] * 0.1, 0, 0.6]);

  const tServe = WIND_UP;
  const tReturn = tServe + serve.duration + up1.duration;
  const tLand2 = tReturn + ret.duration;
  const tHit = tLand2 + up2.duration;
  const { beats, duration } = finish([serve, up1, ret, up2, shot, drop]);

  return {
    ...BASE,
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tServe, TEXT.open),
      // The landing is over in a blink, so its step starts as the ball comes down.
      step(tServe, tLand2 - 0.5, TEXT.rush),
      step(tLand2 - 0.5, tHit, TEXT.feet),
      step(tHit, duration, TEXT.rushNet, "fault"),
    ],
    markers: [
      { step: 2, pos: [land2[0], 0, land2[2]], kind: "bounce", label: { zh: "腳邊", en: "At the feet" } },
      { step: 3, pos: [onNet[0], 0, 0.35], kind: "fault", label: TEXT.rushNet.title },
    ],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tHit, c3, "dink")],
      far: [still(0, START.receiver), hitKey("far", tReturn, c2), still(tReturn + 1.9, [-1.3, 0, -LINE])],
    },
    partners: {
      near: [still(0, START.partner), still(tServe + 0.2, START.partner), still(tLand2, [-1.4, 0, 3.8])],
      far: [still(0, START.receiverPartner)],
    },
  };
}

/** The receiver stays at the baseline: a drive at the feet, a pop-up, a smash. */
function buildStayBack(): Rally {
  const { c1, serve, up1, c2 } = serveShot();
  const land2: V3 = [0.9, r, 5.3];
  const ret = arc(c2, land2, 2.8);
  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  const driveLand: V3 = [-1.3, r, -(halfL - 0.7)];
  const drive = arc(c3, driveLand, 1.3);
  const up3 = bounce(drive, 0.5, 0.5, 0.18);
  const c4 = endOf(up3);
  const c5: V3 = [-1.1, 2.3, 3.1];
  const pop = arc(c4, c5, 3.8);
  const smashLand: V3 = [0.5, r, -3.6];
  const smash = arc(c5, smashLand, 0);
  const away = bounce(smash, 0.5, 0.5, 0.6);

  const tServe = WIND_UP;
  const tReturn = tServe + serve.duration + up1.duration;
  const tThird = tReturn + ret.duration + up2.duration;
  const tPop = tThird + drive.duration + up3.duration;
  const tSmash = tPop + pop.duration;
  const { beats, duration } = finish([serve, up1, ret, up2, drive, up3, pop, smash, away]);

  return {
    ...BASE,
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tServe, TEXT.open),
      step(tServe, tReturn, TEXT.serve),
      step(tReturn, tThird, TEXT.stay),
      step(tThird, tPop, TEXT.drive),
      step(tPop, tSmash, TEXT.pop),
      step(tSmash, duration, TEXT.smashed, "fault"),
    ],
    markers: [
      { step: 3, pos: [driveLand[0], 0, driveLand[2]], kind: "bounce", label: { zh: "腳邊", en: "At the feet" } },
      { step: 5, pos: [smashLand[0], 0, smashLand[2]], kind: "fault", label: { zh: "扣殺得分", en: "Smash winner" } },
    ],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3, "drive"), still(tThird + 2, [1.3, 0, LINE])],
      far: [still(0, START.receiver), hitKey("far", tReturn, c2), still(tReturn + 1, [-1.4, 0, -BACK]), hitKey("far", tPop, c4, "dink")],
    },
    partners: {
      near: [still(0, START.partner), still(tThird, START.partner), hitKey("near", tSmash, c5, "smash")],
      far: [still(0, START.receiverPartner)],
    },
  };
}

export const POSITION_DEMOS: Demo[] = [
  { id: "correct", label: { zh: "正確站位：第三拍後全員上網", en: "Right: all up after the third shot" }, tone: "ok", build: buildCorrect },
  { id: "rush", label: { zh: "站錯：發球後衝上網", en: "Wrong: rushing in after serving" }, tone: "fault", build: buildRush },
  { id: "stayBack", label: { zh: "站錯：接發球後留在底線", en: "Wrong: receiver stays back" }, tone: "fault", build: buildStayBack },
];
