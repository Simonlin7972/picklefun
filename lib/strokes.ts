import type { Stroke } from "./athlete";
import { COURT } from "./court";
import { beatEnd, hitKey, sequence, YOU_AND_OPPONENT, type Demo, type Marker, type PlayerKey, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, type Segment, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const { halfL, nvz, ballR: r } = COURT;
const WIND_UP = 0.8;
/** Where a player waits at the kitchen line, measured from the net. */
const LINE = nvz + 0.45;
/** How long the moment of contact stays on screen as its own step, either side of the hit. */
const LEAD = 0.45;
const FOLLOW = 0.35;

type Text = { title: Bilingual; desc: Bilingual };

const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
const still = (t: number, stand: V3): PlayerKey => ({ t, stand });

/** What each stroke example says at its three moments: the ball coming, the hit, and where it goes. */
type StrokeText = { when: Text; hit: Text; flight: Text; landing: Bilingual };

/**
 * One stroke example: the opponent feeds the ball, you hit the stroke, and the ball goes
 * where that stroke sends it. The hit gets a step of its own, so in slow motion it can be
 * watched on its own.
 */
type Plan = {
  /** The opponent's hit that sets up the stroke. */
  feedFrom: V3;
  feedStroke: Stroke;
  /** The feed's flight, and the bounce before you hit it, if it bounces. */
  feed: Segment[];
  /** Your stroke and what the ball does after it. */
  shot: Segment[];
  stroke: Stroke;
  landing: V3;
  /** Where the opponent ends up, if they move after feeding. */
  opponentTo?: V3;
};

function build(plan: Plan, text: StrokeText): Rally {
  const beats = sequence(WIND_UP, [...plan.feed, ...plan.shot]);
  const tHit = WIND_UP + plan.feed.reduce((sum, s) => sum + s.duration, 0);
  const contact = endOf(plan.feed[plan.feed.length - 1]);
  const duration = beatEnd(beats[beats.length - 1]) + 0.5;
  const tLand = tHit + plan.shot[0].duration;
  const opponent: PlayerKey[] = [hitKey("far", WIND_UP, plan.feedFrom, plan.feedStroke)];
  if (plan.opponentTo) opponent.push(still(tHit + 0.2, opponent[0].stand), still(tLand, plan.opponentTo));
  const markers: Marker[] = [{ step: 2, pos: [plan.landing[0], 0, plan.landing[2]], kind: "ok", label: text.landing }];

  return {
    beats,
    duration,
    hold: plan.feedFrom,
    steps: [
      step(0, tHit - LEAD, text.when),
      step(tHit - LEAD, tHit + FOLLOW, text.hit),
      step(tHit + FOLLOW, duration, text.flight, "ok"),
    ],
    markers,
    players: { near: [hitKey("near", tHit, contact, plan.stroke)], far: opponent },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A soft ball dropping into your kitchen, as the opponent's dink sends it. */
function dinkFeed() {
  const feedFrom: V3 = [-0.3, 0.42, -LINE - 0.2];
  const feed = arc(feedFrom, [0.25, r, 1.3], 1.15);
  // Met near the top of its bounce, about knee high.
  return { feedFrom, feed: [feed, bounce(feed, 0.5, 0.5, 0.26)] };
}

/**
 * A deep ball to your baseline, so you hit from the back of the court. The opponent
 * hits it from the kitchen line, or with `fromBack` from their own baseline.
 */
function deepFeed(fromBack = false) {
  const feedFrom: V3 = fromBack ? [-0.6, 0.8, -halfL - 0.1] : [-0.6, 0.95, -LINE - 0.15];
  const feed = arc(feedFrom, [0.9, r, halfL - 1.4], fromBack ? 2.6 : 2.3);
  return { feedFrom, feed: [feed, bounce(feed, 0.55, 0.5, 0.5)] };
}

function buildDink(): Rally {
  const { feedFrom, feed } = dinkFeed();
  const landing: V3 = [-0.5, r, -1.25];
  const shot = arc(endOf(feed[1]), landing, 1.15);
  return build(
    { feedFrom, feedStroke: "dink", feed, shot: [shot, bounce(shot, 0.45, 0.5, 0.55)], stroke: "dink", landing },
    STROKE_TEXT.dink,
  );
}

function buildDrive(): Rally {
  const { feedFrom, feed } = deepFeed(true);
  const landing: V3 = [-1.1, r, -(halfL - 0.9)];
  const shot = arc(endOf(feed[1]), landing, 1.3);
  return build(
    { feedFrom, feedStroke: "drive", feed, shot: [shot, bounce(shot, 0.55, 0.5, 0.45)], stroke: "drive", landing },
    STROKE_TEXT.drive,
  );
}

function buildDrop(): Rally {
  const { feedFrom, feed } = deepFeed();
  const landing: V3 = [-0.4, r, -1.3];
  const shot = arc(endOf(feed[1]), landing, 2.0);
  return build(
    { feedFrom, feedStroke: "volley", feed, shot: [shot, bounce(shot, 0.45, 0.5, 0.55)], stroke: "dink", landing },
    STROKE_TEXT.drop,
  );
}

function buildLob(): Rally {
  const { feedFrom, feed } = dinkFeed();
  const landing: V3 = [-0.7, r, -(halfL - 0.8)];
  const shot = arc(endOf(feed[1]), landing, 4.6);
  return build(
    {
      feedFrom,
      feedStroke: "dink",
      feed,
      shot: [shot, bounce(shot, 0.55, 0.5, 0.5)],
      stroke: "dink",
      landing,
      // Caught at the net, the opponent turns and chases it back.
      opponentTo: [-0.9, 0, -(halfL - 1.6)],
    },
    STROKE_TEXT.lob,
  );
}

function buildSmash(): Rally {
  // The opponent, stuck at the baseline, can only pop it up high.
  const feedFrom: V3 = [-0.8, 0.5, -halfL + 0.3];
  const contact: V3 = [0.35, 2.35, LINE + 0.6];
  const feed = arc(feedFrom, contact, 4.3);
  const landing: V3 = [-1.2, r, -3.4];
  const shot = arc(contact, landing, 0);
  return build(
    { feedFrom, feedStroke: "dink", feed: [feed], shot: [shot, bounce(shot, 0.5, 0.5, 0.7)], stroke: "smash", landing },
    STROKE_TEXT.smash,
  );
}

const STROKE_TEXT: Record<"dink" | "drive" | "drop" | "lob" | "smash", StrokeText> = {
  dink: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it" },
      desc: {
        zh: "雙方都站在廚房線，對方輕輕放了一顆落在你廚房裡的低球。",
        en: "Both sides are at the kitchen line and the opponent drops a low ball into your kitchen.",
      },
    },
    hit: {
      title: { zh: "擊球：由低往高輕輕送", en: "The hit: low to high, gently" },
      desc: {
        zh: "膝蓋彎下去、拍面稍微打開。用肩膀帶動手臂往前推，手腕固定，不要甩。",
        en: "Bend your knees and open the paddle face a little. Push from the shoulder with a firm wrist; do not flick.",
      },
    },
    flight: {
      title: { zh: "球路：過網就往下掉", en: "The flight: over, then down" },
      desc: {
        zh: "球剛好越過網子，落在對方廚房裡。對方沒辦法往下壓，只能一樣輕輕回。",
        en: "It just clears the net and lands in their kitchen. They cannot hit down on it, so they have to dink back.",
      },
    },
    landing: { zh: "落在對方廚房", en: "Lands in their kitchen" },
  },
  drive: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it" },
      desc: {
        zh: "球彈得夠高，你又在後場，想直接用速度逼對方。",
        en: "The ball sits up nicely, you are at the back, and you want to pressure them with pace.",
      },
    },
    hit: {
      title: { zh: "擊球：大動作往前打", en: "The hit: a full swing forward" },
      desc: {
        zh: "側身、拍子往後拉，重心從後腳移到前腳，在身體前方擊球，順勢揮到肩膀。",
        en: "Turn sideways, take the paddle back, shift your weight forward, meet the ball in front and follow through to the shoulder.",
      },
    },
    flight: {
      title: { zh: "球路：又平又快", en: "The flight: flat and fast" },
      desc: {
        zh: "球貼著網子飛過去，落在對方後場。對方得往後退，很難打出好球。",
        en: "It skims the net and lands deep, pushing them back and making a good reply hard.",
      },
    },
    landing: { zh: "又快又深", en: "Fast and deep" },
  },
  drop: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it" },
      desc: {
        zh: "你在後場、對方已經站在廚房線，最常見的是發球方的第三拍。",
        en: "You are at the back and they are at the kitchen line, most often on the serving team's third shot.",
      },
    },
    hit: {
      title: { zh: "擊球：輕輕往上抬", en: "The hit: a soft lift" },
      desc: {
        zh: "跟小球一樣由低往高，但從後場打，揮拍要長一點、慢一點，拍面朝上。",
        en: "Low to high like a dink, but from the back: a longer, slower swing with the face open.",
      },
    },
    flight: {
      title: { zh: "球路：拋物線落進廚房", en: "The flight: an arc into the kitchen" },
      desc: {
        zh: "球在自己這邊最高，過網後往下掉進對方廚房。對方只能往上挑，你趁機往前到廚房線。",
        en: "It peaks on your side and falls into their kitchen. They can only lift it, which gives you time to move up.",
      },
    },
    landing: { zh: "落進廚房", en: "Into the kitchen" },
  },
  lob: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it" },
      desc: {
        zh: "對方貼在網前，後面整片空著。偶爾用一次，讓他措手不及。",
        en: "The opponent is tight on the net with the whole back court empty. Use it now and then to catch them out.",
      },
    },
    hit: {
      title: { zh: "擊球：拍面朝上往上送", en: "The hit: open face, lift" },
      desc: {
        zh: "準備動作跟小球一樣，讓對方以為你要放小球，最後一刻拍面打開、往上送高。",
        en: "Set up as if for a dink so they read a dink, then open the face at the last moment and lift it high.",
      },
    },
    flight: {
      title: { zh: "球路：越過頭頂", en: "The flight: over their head" },
      desc: {
        zh: "球飛過對方頭頂，落在後場，對方只能轉身往回追。不夠高的話會被直接扣殺，要打就打夠高。",
        en: "It sails over them into the back court and they have to turn and chase. Too low and it gets smashed, so commit to the height.",
      },
    },
    landing: { zh: "落到後場", en: "Lands deep" },
  },
  smash: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it" },
      desc: {
        zh: "對方回了一顆又高又短的球，飛到你頭頂上。",
        en: "The opponent sends up a high, short ball that comes over your head.",
      },
    },
    hit: {
      title: { zh: "擊球：在最高點往下壓", en: "The hit: down from the top" },
      desc: {
        zh: "側身、拍子舉高，另一隻手指著球。在頭頂前方最高點擊球，往下壓。",
        en: "Turn sideways, raise the paddle, point at the ball with your other hand, and hit it down at the highest point, in front of your head.",
      },
    },
    flight: {
      title: { zh: "球路：往下砸", en: "The flight: straight down" },
      desc: {
        zh: "球往下砸進對方場內，對方來不及反應，通常直接得分。",
        en: "It slams down into their court before they can react, usually winning the point.",
      },
    },
    landing: { zh: "扣殺得分", en: "Smash winner" },
  },
};

export const STROKES_INTRO: Bilingual = {
  zh: "五種最常用的擊球，拆成三步：什麼時候用、怎麼打、球會飛去哪裡。鏡頭會跟著你，想看清楚可以開慢動作。",
  en: "The five shots you will use most, in three steps: when to use it, how to hit it and where it goes. The camera follows you; turn on slow motion to see it clearly.",
};

/** The points to remember for each stroke, by its demo id. */
export const STROKE_TIPS: Record<string, Bilingual[]> = {
  dink: [
    { zh: "站在廚房線，膝蓋彎、重心低。", en: "Stand at the kitchen line, knees bent, weight low." },
    { zh: "用肩膀推，手腕不要甩。", en: "Push from the shoulder; keep the wrist out of it." },
    { zh: "目標是對方廚房，寧可低也不要高。", en: "Aim for their kitchen. Low beats high." },
  ],
  drive: [
    { zh: "球彈高、你在後場時才用。", en: "Use it from the back, on a ball that sits up." },
    { zh: "重心往前、在身體前方擊球。", en: "Move your weight forward and meet the ball in front." },
    { zh: "打低、打深，讓對方往後退。", en: "Keep it low and deep to push them back." },
  ],
  drop: [
    { zh: "第三拍最常用，幫自己爭取上網的時間。", en: "The classic third shot: it buys you time to move up." },
    { zh: "揮拍慢、拍面朝上，球的最高點在自己這邊。", en: "Swing slow with an open face, peaking on your side." },
    { zh: "打完往前走，不要停在中場。", en: "Move up after it; do not stop mid-court." },
  ],
  lob: [
    { zh: "對方貼網時偶爾用，不要常用。", en: "Use it now and then, when they crowd the net." },
    { zh: "準備動作跟小球一樣，讓對方猜不到。", en: "Disguise it as a dink." },
    { zh: "一定要夠高、夠深，太低會被扣殺。", en: "High and deep, or it gets smashed." },
  ],
  smash: [
    { zh: "只打又高又短的球。", en: "Only on a high, short ball." },
    { zh: "側身、另一隻手指著球，在最高點擊球。", en: "Turn sideways, point with your free hand, hit at the top." },
    { zh: "往下壓、打向對方腳邊或空檔。", en: "Hit down, at their feet or into the gap." },
  ],
};

export const STROKE_DEMOS: Demo[] = [
  { id: "dink", label: { zh: "小球 Dink", en: "Dink" }, tone: "ok", build: buildDink },
  { id: "drive", label: { zh: "抽球 Drive", en: "Drive" }, tone: "ok", build: buildDrive },
  { id: "drop", label: { zh: "放小球 Drop", en: "Drop" }, tone: "ok", build: buildDrop },
  { id: "lob", label: { zh: "挑高球 Lob", en: "Lob" }, tone: "ok", build: buildLob },
  { id: "smash", label: { zh: "扣殺 Smash", en: "Smash" }, tone: "ok", build: buildSmash },
];
