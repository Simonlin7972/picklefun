import { COURT } from "./court";
import { beatEnd, hitKey, sequence, YOU_AND_OPPONENT, type Demo, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const r = COURT.ballR;
const { halfL, halfW, nvz } = COURT;
const WIND_UP = 0.5;

type Text = { title: Bilingual; desc: Bilingual };
const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
const onCourt = (p: V3): V3 => [p[0], 0, p[2]];

export const CASES_INTRO: Bilingual = {
  zh: "比賽裡最常遇到的幾種情況。選一個看示範。",
  en: "The situations you will meet most often in a game. Pick one to watch it.",
};

/** Serve, deep return, then a soft third shot into the kitchen so the serving side can come forward. */
function thirdShotDrop(): Rally {
  const c1: V3 = [1.6, 0.74, halfL + 0.3];
  const serve = arc(c1, [-1.4, r, -5.2], 2.4);
  const up1 = bounce(serve, 0.55, 0.5, 0.4);
  const c2 = endOf(up1);
  const ret = arc(c2, [1.0, r, 5.4], 2.8);
  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  const land3: V3 = [-0.6, r, -1.2];
  const drop = arc(c3, land3, 2.3);
  const low = bounce(drop, 0.5, 0.4);
  const beats = sequence(WIND_UP, [serve, up1, ret, up2, drop, low]);
  const [tServe, tLand1, tReturn, , tThird, tLand3] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[5]) + 1.2;
  return {
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tLand1, {
        title: { zh: "發球", en: "Serve" },
        desc: { zh: "發球方兩個人都留在底線，因為接發球一定要等它落地。", en: "Both players on the serving side stay back, because the return must bounce." },
      }),
      step(tLand1, tThird, {
        title: { zh: "接發球打深，然後上網", en: "Deep return, then come to the net" },
        desc: {
          zh: "接球方把球回到對方底線附近，自己趁機走到廚房線。",
          en: "The receiver sends the ball deep and uses the time to walk up to the kitchen line.",
        },
      }),
      step(tThird, tLand3, {
        title: { zh: "第三拍放小球", en: "Third shot drop" },
        desc: {
          zh: "發球方不硬拚，把球輕輕吊高，讓它落進對方的廚房。",
          en: "Instead of hitting hard, the serving side lifts the ball softly so it lands in the opponents' kitchen.",
        },
      }),
      step(
        tLand3,
        duration,
        {
          title: { zh: "球落在廚房，發球方上網", en: "It lands in the kitchen: move up" },
          desc: {
            zh: "球又低又短，對手沒辦法殺球。發球方趁這個空檔走到廚房線，雙方站成平手。",
            en: "The ball is low and short, so the opponents cannot attack it. The serving side uses that moment to reach the kitchen line, and the teams are level.",
          },
        },
        "ok",
      ),
    ],
    markers: [{ step: 3, pos: onCourt(land3), kind: "ok", label: { zh: "落在廚房", en: "In the kitchen" } }],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3, "dink"), { t: tThird + 1.9, stand: [0.6, 0, nvz + 0.4] }],
      far: [hitKey("far", tReturn, c2), { t: tReturn + 1.9, stand: [-0.6, 0, -(nvz + 0.4)] }],
    },
    pathColor: "#ffffff",
    fullPath: false,
  };
}

/** Both players at the kitchen line, trading soft shots that bounce in the kitchen. */
function dinkRally(): Rally {
  const a: V3 = [-0.4, 0.7, -2.4];
  const land1: V3 = [0.6, r, 0.8];
  const d1 = arc(a, land1, 1.25);
  const u1 = bounce(d1, 0.7, 0.5, 0.33);
  const b = endOf(u1);
  const d2 = arc(b, [-0.7, r, -0.8], 1.2);
  const u2 = bounce(d2, 0.7, 0.5, 0.33);
  const c = endOf(u2);
  const d3 = arc(c, [-0.5, r, 0.9], 1.2);
  const u3 = bounce(d3, 0.7, 0.5, 0.33);
  const d = endOf(u3);
  const d4 = arc(d, [0.4, r, -0.9], 1.2);
  const out = bounce(d4, 0.6, 0.5);
  const beats = sequence(WIND_UP, [d1, u1, d2, u2, d3, u3, d4, out]);
  const t = beats.map((x) => x.t0);
  const duration = beatEnd(beats[7]) + 0.8;
  const nearReady: V3 = [0.4, 0, nvz + 0.45];
  const farReady: V3 = [-0.5, 0, -(nvz + 0.45)];
  return {
    beats,
    duration,
    hold: a,
    steps: [
      step(0, t[1], {
        title: { zh: "丁克", en: "Dink" },
        desc: {
          zh: "在廚房線附近輕輕把球推過網，讓它落在對方廚房。",
          en: "A soft shot from near the kitchen line that drops over the net into the opponents' kitchen.",
        },
      }),
      step(t[1], t[3], {
        title: { zh: "進廚房打彈起來的球", en: "Step in for the bounced ball" },
        desc: { zh: "球落地了，所以可以踩進廚房打，一樣輕輕放回去。", en: "The ball has bounced, so you may step into the kitchen and dink it back." },
      }),
      step(t[3], t[5], {
        title: { zh: "打完退回線後", en: "Back behind the line" },
        desc: { zh: "每打完一球就退出廚房，才來得及截擊下一球。", en: "After each shot, step back out so you are ready to volley the next one." },
      }),
      step(
        t[5],
        duration,
        {
          title: { zh: "比耐心", en: "A test of patience" },
          desc: {
            zh: "丁克打低，對方就殺不了。誰先把球打高，誰就會被攻擊。",
            en: "A low dink cannot be attacked. Whoever pops the ball up first gives the other side the attack.",
          },
        },
        "ok",
      ),
    ],
    markers: [{ step: 1, pos: onCourt(land1), kind: "bounce", label: { zh: "落在廚房", en: "In the kitchen" } }],
    players: {
      near: [
        { t: t[0], stand: nearReady },
        hitKey("near", t[2], b),
        { t: t[2] + 0.9, stand: nearReady },
        hitKey("near", t[6], d),
        { t: t[6] + 0.9, stand: nearReady },
      ],
      far: [hitKey("far", t[0], a), hitKey("far", t[4], c), { t: t[4] + 0.9, stand: farReady }],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A hard drive that is going long: the player steps aside and lets it land out. */
function letItGo(): Rally {
  const from: V3 = [-1.0, 1.0, -5.0];
  const land: V3 = [1.8, r, halfL + 0.6];
  const drive = arc(from, land, 2.0);
  const out = bounce(drive, 0.5, 0.5);
  const beats = sequence(WIND_UP, [drive, out]);
  const tLand = beats[1].t0;
  const duration = beatEnd(beats[1]) + 0.6;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand, {
        title: { zh: "對手大力抽球", en: "Opponent drives hard" },
        desc: {
          zh: "球又高又快，朝你肩膀飛來。這種球多半會出界，讓開，不要碰。",
          en: "The ball is fast and shoulder-high. Balls like this usually sail long, so step aside and do not touch it.",
        },
      }),
      step(
        tLand,
        duration,
        {
          title: { zh: "出界，這一分你贏", en: "Out: you win the rally" },
          desc: {
            zh: "球落在界外才算出界。落地前只要被你打到，或打到你的身體，就還是活球，甚至算你失誤。",
            en: "A ball is only out once it lands out. If you hit it first, or it hits your body, it is still live, and if it hits you, you lose the rally.",
          },
        },
        "ok",
      ),
    ],
    markers: [{ step: 1, pos: onCourt(land), kind: "ok", label: { zh: "出界", en: "Out" } }],
    players: {
      near: [
        { t: WIND_UP, stand: [1.2, 0, 5.0] },
        { t: WIND_UP + 0.75, stand: [0.2, 0, 5.3] },
      ],
      far: [hitKey("far", WIND_UP, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A ball that lands on the sideline: it is in, and play goes on. */
function onTheLine(): Rally {
  const from: V3 = [0.5, 0.9, -5.5];
  const land: V3 = [halfW - 0.02, r, 4.0];
  const shot = arc(from, land, 2.2);
  const up = bounce(shot, 0.55, 0.5, 0.45);
  const c = endOf(up);
  const reply = arc(c, [-1.0, r, -4.5], 2.2);
  const out = bounce(reply, 0.5, 0.5);
  const beats = sequence(WIND_UP, [shot, up, reply, out]);
  const [, tLand, tHit] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[3]) + 0.4;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand, {
        title: { zh: "球飛向邊線", en: "The ball heads for the sideline" },
        desc: { zh: "看起來快要出界了。", en: "It looks as if it might go out." },
      }),
      step(
        tLand,
        tHit,
        {
          title: { zh: "壓線，算界內", en: "On the line: in" },
          desc: {
            zh: "球只要碰到線就是界內。唯一的例外是發球：發球壓到廚房線算失誤。",
            en: "A ball that touches any part of a line is in. The one exception is the serve, which is a fault if it touches the kitchen line.",
          },
        },
        "ok",
      ),
      step(tHit, duration, {
        title: { zh: "繼續打", en: "Play on" },
        desc: {
          zh: "自己這一邊的球由自己判。看不清楚的球，要判對方好球。",
          en: "You call the lines on your own side. If you are not sure, the ball is in.",
        },
      }),
    ],
    markers: [{ step: 1, pos: onCourt(land), kind: "ok", label: { zh: "界內", en: "In" } }],
    players: {
      near: [{ t: WIND_UP, stand: [1.8, 0, 5.6] }, hitKey("near", tHit, c)],
      far: [hitKey("far", WIND_UP, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A short ball the player cannot reach before it bounces a second time. */
function doubleBounce(): Rally {
  const from: V3 = [-0.5, 0.8, -3.0];
  const land1: V3 = [-1.6, r, 1.2];
  const shot = arc(from, land1, 1.5);
  const first = bounce(shot, 0.6, 0.6);
  const land2 = endOf(first);
  const second = bounce(first, 0.5, 0.6);
  const beats = sequence(WIND_UP, [shot, first, second]);
  const [, tLand1, tLand2] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[2]) + 0.6;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand1, {
        title: { zh: "對手放短球", en: "Opponent drops it short" },
        desc: { zh: "你站在後場，球落在網前。", en: "You are deep in the court and the ball lands near the net." },
      }),
      step(tLand1, tLand2, {
        title: { zh: "第一跳", en: "First bounce" },
        desc: { zh: "球落地一次沒關係，要在它第二次落地之前打回去。", en: "One bounce is fine. You must hit the ball before it bounces again." },
      }),
      step(
        tLand2,
        duration,
        {
          title: { zh: "第二跳：這一分輸掉", en: "Second bounce: you lose the rally" },
          desc: {
            zh: "球在同一邊落地兩次就是失誤。所以打完球要盡量往廚房線靠，短球才救得到。",
            en: "A ball that bounces twice on one side is a fault. This is why you move up toward the kitchen line whenever you can: short balls stay in reach.",
          },
        },
        "fault",
      ),
    ],
    markers: [
      { step: 1, pos: onCourt(land1), kind: "bounce", label: { zh: "第一跳", en: "First bounce" } },
      { step: 2, pos: onCourt(land2), kind: "fault", label: { zh: "第二跳", en: "Second bounce" } },
    ],
    players: {
      near: [
        { t: WIND_UP + 0.3, stand: [1.5, 0, 6.2] },
        { t: tLand2 + 0.5, stand: [-0.6, 0, 3.2] },
      ],
      far: [hitKey("far", WIND_UP, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

export const CASES: Demo[] = [
  { id: "thirdDrop", label: { zh: "第三拍放小球", en: "Third shot drop" }, tone: "ok", build: thirdShotDrop },
  { id: "dink", label: { zh: "丁克對打", en: "Dink rally" }, tone: "ok", build: dinkRally },
  { id: "letItGo", label: { zh: "出界球別碰", en: "Let it go out" }, tone: "ok", build: letItGo },
  { id: "line", label: { zh: "壓線球", en: "On the line" }, tone: "ok", build: onTheLine },
  { id: "double", label: { zh: "球跳兩次", en: "Double bounce" }, tone: "fault", build: doubleBounce },
];
