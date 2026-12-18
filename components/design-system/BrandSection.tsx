"use client";

import { useId, useRef } from "react";
import { PANEL } from "@/components/score/ui";
import { Logo, LOGO_HOLES } from "@/components/ui/Logo";
import { SECONDARY } from "@/components/ui/primitives";
import { SCENES, type SceneId } from "@/lib/scenes";
import { Code, Section, Sub, Swatch } from "./kit";

/*
 * The brand rules, as agreed in the Figma guideline (both versions, 2026-12-17). The first version
 * keeps the product clear and quiet; the second gives posters, film and courtside their voice.
 * The drawings here are references: nothing in the product uses them yet.
 */

/** The ball's holes in its 48-unit box, in the order they light up: the centre, then clockwise outwards. */
const HOLES = LOGO_HOLES.map(([d, deg, rx, ry]) => {
  const a = (deg * Math.PI) / 180;
  return { cx: +(24 + d * Math.cos(a)).toFixed(2), cy: +(24 + d * Math.sin(a)).toFixed(2), rx, ry, deg };
});

function Holes({ count = HOLES.length, fill }: { count?: number; fill: (i: number) => string }) {
  return HOLES.slice(0, count).map(({ cx, cy, rx, ry, deg }, i) => (
    <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={fill(i)} transform={`rotate(${deg} ${cx} ${cy})`} />
  ));
}

/** The ball keeping score: one hole lit for each point. */
function ScoreBall({ points }: { points: number }) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label={`${points} 分`} className="h-16 w-16">
      <circle cx={24} cy={24} r={22} fill="var(--color-slate-700)" />
      <Holes fill={(i) => (i < points ? "var(--color-accent)" : "var(--color-page)")} />
    </svg>
  );
}

/** Digits set in holes, five across and seven down. */
const DIGITS = [
  "01110 10001 10001 10001 10001 10001 01110",
  "00100 01100 00100 00100 00100 00100 01110",
  "01110 10001 00001 00110 01000 10000 11111",
  "11110 00001 00001 01110 00001 00001 11110",
  "00010 00110 01010 10010 11111 00010 00010",
  "11111 10000 11110 00001 00001 10001 01110",
  "01110 10000 10000 11110 10001 10001 01110",
  "11111 00001 00010 00100 01000 01000 01000",
  "01110 10001 10001 01110 10001 10001 01110",
  "01110 10001 10001 01111 00001 00001 01110",
].map((rows) => rows.split(" "));

function HoleDigit({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 50 70" role="img" aria-label={String(n)} className="h-16 w-auto fill-accent">
      {DIGITS[n].flatMap((row, y) => [...row].map((on, x) => on === "1" && <circle key={`${x}-${y}`} cx={x * 10 + 5} cy={y * 10 + 5} r={4.4} />))}
    </svg>
  );
}

/** A picture seen through the ball's holes: one, the inner seven, or all thirteen. */
function Window({ holes }: { holes: 1 | 7 | 13 }) {
  const id = useId();
  // The inner seven take up less of the ball, so the picture and the view close in on them.
  const inner = holes === 7;
  return (
    <svg viewBox={inner ? "8 8 32 32" : "0 0 48 48"} aria-hidden className="h-40 w-full rounded-xl bg-page ring-1 ring-hairline">
      <mask id={id}>{holes === 1 ? <circle cx={24} cy={24} r={20} fill="white" /> : <Holes count={holes} fill={() => "white"} />}</mask>
      <image href="/changelog/2026-12-08-scenes.webp" x={inner ? -4.1 : -12.6} y={inner ? 7 : 2} width={inner ? 54.4 : 70.4} height={inner ? 34 : 44} mask={`url(#${id})`} />
    </svg>
  );
}

const FALL = 180;
const SQUASH = 60;
const RISE = 260;

/** The bounce, as one animation: quick down, flat for a moment, slow up, three landings at most. */
function bounce(drop: number) {
  const frames: { at: number; transform: string; easing?: string }[] = [];
  let t = 0;
  const add = (dt: number, transform: string, easing?: string) => frames.push({ at: (t += dt), transform, easing });
  add(0, `translateY(${-drop}px)`, "ease-in");
  // How flat each landing is, and how high the ball goes after it, as shares of the first drop.
  [
    [1, 0.6],
    [0.75, 0.3],
    [0.5, 0],
  ].forEach(([flat, next], i) => {
    const pace = i === 0 ? 1 : 0.8;
    add(FALL * pace, "translateY(0) scale(1, 1)");
    add(SQUASH / 2, `translateY(0) scale(${1 + 0.45 * flat}, ${1 - 0.38 * flat})`);
    add(SQUASH / 2, "translateY(0) scale(1, 1)", "ease-out");
    if (next) add(RISE * pace, `translateY(${-drop * next}px)`, "ease-in");
  });
  return { frames: frames.map(({ at, ...f }) => ({ ...f, offset: at / t })), duration: t };
}

function Bounce() {
  const ball = useRef<HTMLDivElement>(null);
  const play = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { frames, duration } = bounce(96);
    ball.current?.animate(frames, { duration });
  };
  return (
    <div className={`${PANEL} flex flex-col gap-3 p-4`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">掉得快，彈得慢</p>
        <button type="button" onClick={play} className={`${SECONDARY} h-8 px-3 text-xs`}>
          重播
        </button>
      </div>
      <div className="flex h-40 flex-col items-center justify-end overflow-hidden rounded-xl bg-team-a pb-5">
        <div ref={ball} className="h-9 w-9 origin-bottom rounded-full bg-page" />
        <div className="h-0.5 w-3/4 rounded-full bg-page" />
      </div>
      <p className="font-mono text-3xs leading-relaxed text-ink-caption">
        掉下 {FALL}ms ease-in · 壓扁 {SQUASH}ms，寬 145%、高 62% · 彈起 {RISE}ms ease-out · 最多落地三次
      </p>
    </div>
  );
}

/** Each court's own pair, for posters and film: a deep ground and a bright one. */
const WORLD: [SceneId, string, string][] = [
  ["park", "#204b84", "#7cc4ff"],
  ["tokyo", "#131038", "#ff9a3d"],
  ["sydney", "#445c85", "#f0dfb4"],
  ["taipei", "#2d1f63", "#f078a8"],
  ["fuji", "#345442", "#f3c1dc"],
];

type Pair = [string, string];

const TRAITS: Pair[] = [
  ["看得見", "規則不用背。能示範的，就不用一大段字解釋。"],
  ["說人話", "先講白話，再補術語。講完你可以直接上場用。"],
  ["有耐心", "第一次打也不會尷尬。答錯了，就告訴你為什麼。"],
  ["愛玩", "計分、練習、教學，每一件都有點遊戲感。"],
];

const USES: Pair[] = [
  ["當窗戶", "從洞裡看見球場"],
  ["當燈", "得一分，亮一個洞"],
  ["會彈", "落地壓扁，再跳起來"],
  ["當句點", "一句話講完，放一顆球；一頁只放一顆"],
];

const VOICE: Pair[] = [
  ["選一個，我們帶你去對的地方。", "請選擇您欲使用之功能項目。"],
  ["完全沒打過？從認識球場開始，一章一章看。", "初學者專區：系統化的學習路徑。"],
  ["收到了。你的支持會變成更多教學和工具。", "感謝您的慷慨捐款。"],
];

const WORDS: Pair[] = [
  ["PickleFun", "Picklefun、Pickle Fun"],
  ["匹克坊", "匹克芳、匹克房"],
  ["雙彈跳規則", "兩跳規則"],
  ["廚房區", "非截擊區（第一次提到時可以補充）"],
  ["出界", "界外"],
  ["發球方／接球方", "進攻方／防守方"],
  ["支持、請喝咖啡", "捐款、贊助"],
];

const WINDOWS: [1 | 7 | 13, string][] = [
  [1, "一個洞：只講一件事"],
  [7, "七個洞：同一個場景，分開看"],
  [13, "十三個洞：整顆球，最大聲"],
];

function Rules({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2 text-sm text-ink-secondary md:grid-cols-2">
      {items.map((t) => (
        <li key={t} className="flex gap-2.5">
          <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          {t}
        </li>
      ))}
    </ul>
  );
}

function Cards({ items }: { items: Pair[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(([name, use]) => (
        <div key={name} className={`${PANEL} p-4`}>
          <p className="text-lg font-bold">{name}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{use}</p>
        </div>
      ))}
    </div>
  );
}

/** What to write, beside what not to. */
function Pairs({ items }: { items: Pair[] }) {
  return (
    <dl className={`${PANEL} divide-y divide-hairline px-4`}>
      {items.map(([yes, no]) => (
        <div key={yes} className="grid gap-x-6 gap-y-1 py-3 text-sm sm:grid-cols-2">
          <dt className="font-semibold text-ink">{yes}</dt>
          <dd className="text-ink-caption">
            <span className="mr-2 text-fault-soft">不用</span>
            {no}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function BrandSection() {
  return (
    <Section
      id="brand"
      kicker="Brand"
      title="品牌"
      intro="2026-12-17 定案，完整版在 Figma 的 Brand 頁。第 1 版管清楚：標誌、字級、App 畫面、文章。第 2 版「看得穿」管大聲：海報、影片、球場邊、周邊。App 裡維持安靜，不放大圖形。"
    >
      <Sub title="個性">
        <Cards items={TRAITS} />
      </Sub>

      <Sub title="標誌 Logo" src="components/ui/Logo.tsx">
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className={`${PANEL} flex justify-center p-4`}>
            <div className="border border-dashed border-accent/70 p-12">
              <Logo className="h-24 w-24" />
            </div>
          </div>
          <Rules
            items={[
              "四周留半顆球的距離，不放文字、圖案，也不貼齊邊緣。",
              "螢幕最小：球 20px，組合標誌高 24px。印刷最小：球直徑 6 mm，組合標誌高 8 mm。",
              "預設用「球＋PickleFun」。「匹克坊」只加在中文畫面。窄於 120px 只放球。",
              "彩色放不上去時，用單色墨色版或白色版。",
              "標誌不壓扁、不描邊、不加陰影。第 2 版會壓扁的是實心圓球，不是標誌。",
            ]}
          />
        </div>
      </Sub>

      <Sub title="球的四種用法" note="只用在海報、影片、球場邊、分享圖、周邊。">
        <Cards items={USES} />
      </Sub>

      <Sub title="球會記分" note="從中間開始，內圈順時針，再到外圈。最多 13 分，打到 15 分、21 分或延長賽會不夠用，所以只當宣傳圖形，不取代計分器的數字。">
        <div className={`${PANEL} flex flex-wrap gap-5 p-4`}>
          {[0, 1, 4, 7, 11, 13].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2">
              <ScoreBall points={n} />
              <span className="font-mono text-2xs text-ink-caption">{n}</span>
            </div>
          ))}
        </div>
      </Sub>

      <Sub title="洞洞數字" note="只用在海報和大看板。介面的分數照舊，也不拿來排內文。">
        <div className={`${PANEL} flex flex-wrap gap-5 p-4`}>
          {DIGITS.map((_, n) => (
            <HoleDigit key={n} n={n} />
          ))}
        </div>
      </Sub>

      <Sub title="從洞裡看" note="洞裡一定要看得出是什麼；只剩天空或地板就換位置。">
        <div className="grid gap-4 sm:grid-cols-3">
          {WINDOWS.map(([holes, use]) => (
            <figure key={holes} className="flex flex-col gap-2">
              <Window holes={holes} />
              <figcaption className="text-xs text-ink-caption">{use}</figcaption>
            </figure>
          ))}
        </div>
      </Sub>

      <Sub title="每座球場兩個顏色" note="深色底配萊姆綠的球，亮色底配墨色的球和字。只給宣傳用，所以沒放進 tokens.json；介面的強調色仍然只有 lime-300。">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {WORLD.map(([id, deep, bright]) => (
            <div key={id} className="grid grid-cols-2 gap-2">
              <Swatch hex={deep} name={SCENES[id].name.zh} use="深色底" />
              <Swatch hex={bright} name={id} use="亮色底" />
            </div>
          ))}
        </div>
      </Sub>

      <Sub title="彈的節奏" note="標題可以跟著球彈一次，彈完站好。介面的進退場照「動態」那一節，不用這個。">
        <div className="max-w-sm">
          <Bounce />
        </div>
      </Sub>

      <Sub title="怎麼取景">
        <Rules items={["一個畫面講一件事，其他都不動。", "把球的路線畫出來：虛線加落點。", "鏡頭站高一點，線和區域都看得到，人不擋住重點。"]} />
      </Sub>

      <Sub
        title="怎麼說話"
        note={
          <>
            用「你」，不用「您」。一句話只說一件事。先講做什麼，再講為什麼。文案放 <Code>lib/</Code> 的各語言欄位。
          </>
        }
      >
        <Pairs items={VOICE} />
      </Sub>

      <Sub title="用詞" note="同一件事，全站只用一個說法。「失誤」和「犯規」還沒定，見最後一節。">
        <Pairs items={WORDS} />
      </Sub>
    </Section>
  );
}
