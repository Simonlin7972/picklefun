import { COURT } from "./court";
import { beatEnd, hitKey, sequence, YOU_AND_OPPONENT, type Demo, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const r = COURT.ballR;
const { nvz } = COURT;
const WIND_UP = 0.5;

type Text = { title: Bilingual; desc: Bilingual };
const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
const feet = (stand: V3): V3 => [stand[0], 0, stand[2]];

export const KITCHEN_INTRO: Bilingual = {
  zh: "廚房是球網兩側各 2.13 公尺的區域。規則只有一條：碰到廚房（包含廚房線）的時候，不能截擊。",
  en: "The kitchen is the 7 ft zone on each side of the net. It has one rule: you may not volley while touching it, and the kitchen line counts as part of it.",
};

export const KITCHEN_RULES: Bilingual[] = [
  { zh: "截擊（Volley）是指球落地前直接打。", en: "A volley is a ball hit out of the air, before it bounces." },
  { zh: "廚房線算廚房的一部分，踩線截擊也犯規。", en: "The kitchen line is part of the kitchen, so volleying with a foot on the line is a fault." },
  {
    zh: "截擊後被慣性帶進廚房也犯規，就算球已經死了也一樣。",
    en: "It is also a fault if your momentum carries you into the kitchen after a volley, even once the ball is dead.",
  },
  { zh: "球拍、帽子、任何身上的東西掉進廚房，也算碰到。", en: "Your paddle, hat or anything else you carry counts too if it lands in the kitchen." },
  { zh: "球落地之後，隨時可以進廚房打。", en: "Once the ball has bounced, you may step in and hit it." },
  {
    zh: "沒在截擊時，可以隨意站在廚房裡。要截擊之前，雙腳要先回到線後。",
    en: "When you are not volleying you may stand in the kitchen freely. Before you volley, both feet must be back behind the line.",
  },
];

const FEED: Text = {
  title: { zh: "對手擊球", en: "Opponent hits" },
  desc: { zh: "球直接飛向你，還沒落地。", en: "The ball comes straight at you and has not bounced." },
};

/** The opponent's shot from mid-court, the same in every volley example. */
const feedFrom: V3 = [-0.5, 0.9, -5.5];

/** A volley by the near player with the ball met at `contactZ`, and what the feet do afterwards. */
function volleyDemo(contactZ: number, verdict: Text, tone: "ok" | "fault", momentum?: Text): Rally {
  const contact: V3 = [0.6, 1.1, contactZ];
  const feed = arc(feedFrom, contact, 1.6);
  const volley = arc(contact, [-1.5, r, -4.5], 1.5);
  const out = bounce(volley, 0.5, 0.5);
  const beats = sequence(WIND_UP, [feed, volley, out]);
  const tVolley = beats[1].t0;
  const duration = beatEnd(beats[2]) + 0.4;
  const hit = hitKey("near", tVolley, contact);
  // In the momentum example the player's follow-through carries them over the line.
  const tStep = tVolley + 0.55;
  const carried: V3 = [hit.stand[0], 0, nvz - 0.75];
  return {
    beats,
    duration,
    hold: feedFrom,
    steps: momentum
      ? [step(0, tVolley, FEED), step(tVolley, tStep, verdict), step(tStep, duration, momentum, "fault")]
      : [step(0, tVolley, FEED), step(tVolley, duration, verdict, tone)],
    markers: momentum
      ? [{ step: 2, pos: carried, kind: "fault", label: momentum.title }]
      : [{ step: 1, pos: feet(hit.stand), kind: tone, label: verdict.title }],
    players: {
      near: momentum ? [hit, { t: tVolley + 0.75, stand: carried }] : [hit],
      far: [hitKey("far", WIND_UP, feedFrom)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A soft ball that bounces in the kitchen: the player steps in, hits it, and steps back out. */
function bouncedDemo(): Rally {
  const from: V3 = [-0.3, 0.7, -2.5];
  const land: V3 = [0.5, r, 0.7];
  const dink = arc(from, land, 1.25);
  const up = bounce(dink, 0.7, 0.5, 0.33);
  const contact = endOf(up);
  const reply = arc(contact, [-0.4, r, -1.0], 1.2);
  const out = bounce(reply, 0.6, 0.5);
  const beats = sequence(WIND_UP, [dink, up, reply, out]);
  const [tDink, tLand, tHit] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[3]) + 0.9;
  const ready: V3 = [0.4, 0, nvz + 0.45];
  const hit = hitKey("near", tHit, contact);
  const tBack = tHit + 0.5;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand, {
        title: { zh: "對手放小球", en: "Opponent plays it short" },
        desc: { zh: "球輕輕過網，落進你的廚房。", en: "The ball drops softly over the net into your kitchen." },
      }),
      step(tLand, tHit, {
        title: { zh: "球在廚房落地", en: "The ball bounces in the kitchen" },
        desc: { zh: "球一落地，你就可以進廚房。", en: "As soon as it bounces, you may step in." },
      }),
      step(
        tHit,
        tBack,
        {
          title: { zh: "進廚房打，合法", en: "Step in and hit: legal" },
          desc: {
            zh: "這不是截擊，所以站在廚房裡打完全沒問題。",
            en: "This is not a volley, so hitting it from inside the kitchen is fine.",
          },
        },
        "ok",
      ),
      step(
        tBack,
        duration,
        {
          title: { zh: "退回線後", en: "Step back out" },
          desc: {
            zh: "打完馬上退出廚房。留在裡面的話，下一球就不能截擊。",
            en: "Get back behind the line right away. If you stay in, you cannot volley the next ball.",
          },
        },
        "ok",
      ),
    ],
    markers: [
      { step: 1, pos: [land[0], 0, land[2]], kind: "bounce", label: { zh: "落地", en: "Bounce" } },
      { step: 2, pos: feet(hit.stand), kind: "ok", label: { zh: "合法", en: "Legal" } },
    ],
    players: {
      near: [{ t: tDink, stand: ready }, hit, { t: tHit + 1.1, stand: ready }],
      far: [hitKey("far", tDink, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

export const KITCHEN_DEMOS: Demo[] = [
  {
    id: "behind",
    label: { zh: "線後截擊", en: "Volley behind the line" },
    tone: "ok",
    build: () =>
      volleyDemo(
        1.75,
        {
          title: { zh: "線後截擊，合法", en: "Volley from behind the line: legal" },
          desc: {
            zh: "雙腳都在廚房線後面，可以截擊。球拍伸到廚房上空沒關係，重點是腳。",
            en: "Both feet are behind the kitchen line, so the volley is legal. Reaching over the kitchen with your paddle is fine: it is your feet that matter.",
          },
        },
        "ok",
      ),
  },
  {
    id: "inside",
    label: { zh: "站在廚房截擊", en: "Volley in the kitchen" },
    tone: "fault",
    build: () =>
      volleyDemo(
        0.6,
        {
          title: { zh: "犯規：在廚房裡截擊", en: "Fault: volleyed in the kitchen" },
          desc: {
            zh: "腳踩在廚房裡（或廚房線上）時，球沒落地就打，這一分輸掉。",
            en: "You hit the ball out of the air with a foot in the kitchen or on its line, so you lose the rally.",
          },
        },
        "fault",
      ),
  },
  {
    id: "momentum",
    label: { zh: "慣性衝進廚房", en: "Carried in by momentum" },
    tone: "fault",
    build: () =>
      volleyDemo(
        1.75,
        {
          title: { zh: "線後截擊", en: "Volley from behind the line" },
          desc: { zh: "擊球當下腳在線後，到這裡還沒問題。", en: "At contact both feet are behind the line. So far, so good." },
        },
        "fault",
        {
          title: { zh: "犯規：慣性帶進廚房", en: "Fault: momentum into the kitchen" },
          desc: {
            zh: "截擊之後煞不住，踩進了廚房。就算球已經落地、這一球已經結束，還是犯規。",
            en: "You could not stop after the volley and stepped into the kitchen. It is a fault even if the ball has already landed and the rally is over.",
          },
        },
      ),
  },
  {
    id: "bounced",
    label: { zh: "球落地後進廚房", en: "Step in after the bounce" },
    tone: "ok",
    build: bouncedDemo,
  },
];
