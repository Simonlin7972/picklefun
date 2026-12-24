"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { CHAPTERS } from "@/lib/chapters";
import type { Demo } from "@/lib/rally";
import { SCENE_LIST } from "@/lib/scenes";
import { DEFAULT_PLAYERS, DEFAULT_TEAM_NAMES, type Setup } from "@/lib/scoreboard";
import { gameAt, newGame, rallyWon } from "@/lib/scoring";
import { TEAM } from "@/lib/teams";
import TOKENS from "@/design/tokens.json";
import { CourtMini, COURT_RATIO } from "@/components/score/CourtMini";
import { Brand, Confirm, FIELD, PAGE, PANEL } from "@/components/score/ui";
import { LOOKS } from "@/components/scene/Player";
import { Help } from "@/components/ui/Help";
import * as Icons from "@/components/ui/icons";
import { Logo, LOGO_HOLES, LogoBook, LogoGame, LogoScore } from "@/components/ui/Logo";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { ServiceSwitcher } from "@/components/ui/ServiceSwitcher";
import { BottomBar, BottomSheet, ReorderGrip, useReorder, CloseButton, DialogActions, DialogHeader, FullScreenDialog, GLASS_BUTTON, glassTrigger, ICON_BUTTON, Menu, MenuItem, MenuSeparator, Modal, OUTLINE, OUTLINE_PICKED, PRIMARY, SECONDARY, Segmented, Switch, useLayout } from "@/components/ui/primitives";
import { ScenePicker } from "@/components/ui/ScenePicker";
import { ScoreCall } from "@/components/ui/ScorePanel";
import { DemoPicker, ToneCard } from "@/components/ui/shared";
import { IconButton } from "@/components/ui/Transport";
import { BrandSection } from "./BrandSection";
import type { PoseId } from "./Characters3D";
import { Cell, Code, COURT_BACKDROP, CourtTop, Device, RoutePreview, Section, Sub, Swatch } from "./kit";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const Characters3D = dynamic(() => import("./Characters3D"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-ink-hint">載入 3D…</div>,
});

const NAV = [
  ["brand", "品牌"],
  ["color", "色彩"],
  ["type", "字體"],
  ["shape", "形狀・尺寸・層次"],
  ["motion", "動態"],
  ["icons", "圖示"],
  ["controls", "控制元件"],
  ["feedback", "回饋・標籤"],
  ["overlays", "浮層"],
  ["score", "計分"],
  ["mobile", "Mobile patterns"],
  ["routes", "實際頁面"],
  ["scenes", "場景"],
  ["characters", "人物"],
  ["audit", "一致性檢查"],
] as const;

/* ------------------------------------------------------------------ */

export default function DesignSystem() {
  const layout = useLayout();
  return (
    <div className={`min-h-dvh ${PAGE}`}>
      <header className="sticky top-0 z-40 border-b border-hairline bg-glass-popover backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-edge py-3">
          <Logo className="h-8 w-8 shrink-0" />
          <div className="min-w-0">
            <p className="font-brand text-xl leading-none font-extrabold whitespace-nowrap">
              Pickle<span className="text-accent">Fun</span> <span className="font-sans text-sm font-semibold text-ink-caption">Design System</span>
            </p>
            <p className="hidden truncate text-xs text-ink-hint sm:block">內部用・所有元件直接從 codebase 渲染</p>
          </div>
          <span className="ml-auto hidden rounded-full bg-fill px-2.5 py-1 font-mono text-2xs text-ink-caption ring-1 ring-hairline sm:inline">layout: {layout}</span>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-edge pb-2 lg:hidden">
          {NAV.map(([id, name]) => (
            <a key={id} href={`#${id}`} className="shrink-0 rounded-full bg-fill px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-fill-strong hover:text-ink">
              {name}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto flex max-w-7xl gap-10 px-edge pb-24">
        <aside className="sticky top-20 hidden h-[calc(100dvh-6rem)] w-44 shrink-0 overflow-y-auto pt-8 lg:block">
          <ol className="flex flex-col gap-0.5">
            {NAV.map(([id, name], i) => (
              <li key={id}>
                <a href={`#${id}`} className="flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm text-ink-secondary transition hover:bg-fill-strong hover:text-ink">
                  <span className="w-4 text-right text-2xs text-ink-hint tabular-nums">{i + 1}</span>
                  {name}
                </a>
              </li>
            ))}
          </ol>
        </aside>

        <main className="min-w-0 flex-1 pt-8">
          <BrandSection />
          <ColorSection />
          <TypeSection />
          <ShapeSection />
          <MotionSection />
          <IconSection />
          <ControlsSection />
          <FeedbackSection />
          <OverlaySection />
          <ScoreSection />
          <MobileSection />
          <RoutesSection />
          <SceneSection />
          <CharacterSection />
          <AuditSection />
        </main>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tokens                                                              */

function Grid({ children, cols = "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6" }: { children: ReactNode; cols?: string }) {
  return <div className={`grid gap-4 ${cols}`}>{children}</div>;
}

type TokenLeaf = { $value: string; $description?: string; alpha?: number };
type TokenGroup = Record<string, unknown>;

/** A group's tokens, without its $type and $description. */
const leaves = (group: TokenGroup) => Object.entries(group).filter(([k]) => !k.startsWith("$")) as [string, TokenLeaf][];

/** How a colour token reads, as CSS: its palette shade or raw value, at its opacity. */
function tokenCss({ $value, alpha }: TokenLeaf) {
  const ref = $value.match(/^\{palette\.(\w+)(?:\.(\d+))?\}$/);
  const base = ref ? `var(--color-${ref[1]}${ref[2] ? `-${ref[2]}` : ""})` : $value;
  const code = ref ? `${ref[1]}${ref[2] ? `-${ref[2]}` : ""}` : $value;
  return alpha === undefined
    ? { css: base, code }
    : { css: `color-mix(in oklab, ${base} ${alpha * 100}%, transparent)`, code: `${code} · ${Math.round(alpha * 100)}%` };
}

/** One group of colour tokens, each swatch named the way a class or Swift uses it. */
function TokenSwatches({ group, prefix, only }: { group: TokenGroup; prefix: string; only?: (key: string) => boolean }) {
  return (
    <Grid>
      {leaves(group)
        .filter(([key]) => !only || only(key))
        .map(([key, token]) => {
          const { css, code } = tokenCss(token);
          return <Swatch key={key} glass={token.alpha !== undefined} hex={css} code={code} name={`${prefix}${key}`} use={token.$description} />;
        })}
    </Grid>
  );
}

/** The roles in tokens.json's `color` group, sorted into what they are for. */
const ROLE_GROUPS: [string, string | undefined, (key: string) => boolean][] = [
  ["強調 Accent", "品牌只用一個強調色 lime-300；lime 上的字一律 on-accent。", (k) => k.startsWith("accent") || k === "on-accent" || k === "focus"],
  ["表面 Surfaces（深色玻璃層）", "從淡到濃：越重要、越需要可讀性的浮層越不透明。全部配 ring-1 ring-hairline＋backdrop-blur-md。", (k) => /^(page|body|fill|hairline|glass|scrim)/.test(k)],
  ["文字 Ink", undefined, (k) => k.startsWith("ink")],
  ["語意 Semantic", "ToneCard：底 15%、框 40%、標題用 -soft。", (k) => /^(ok|fault|danger|error|warning)/.test(k)],
  ["淺色頁 Paper", "規則速查、文章等白底頁。", (k) => k.startsWith("paper")],
];

function ColorSection() {
  return (
    <Section
      id="color"
      kicker="Tokens"
      title="色彩"
      intro="本節直接讀 design/tokens.json，改 JSON 後 npm run tokens，網頁 CSS、lib/tokens.ts 和 iOS 的 Tokens.swift 一起更新。名稱就是 class（bg-glass、text-ink-caption）和 Swift（.pfGlass）用的名字。半透明的色票墊了球場底色，看起來跟真實畫面一致。"
    >
      {ROLE_GROUPS.map(([title, note, only]) => (
        <Sub key={title} title={title} note={note} src="design/tokens.json color">
          <TokenSwatches group={TOKENS.color} prefix="" only={only} />
        </Sub>
      ))}
      <Sub title="品牌 Brand" src="design/tokens.json brand · components/ui/Logo.tsx">
        <TokenSwatches group={TOKENS.brand} prefix="brand-" />
      </Sub>
      <Sub
        title="服務標誌 Service marks"
        src="components/ui/Logo.tsx Logo · LogoBook · LogoScore · LogoGame"
        note="每個服務各一個標誌，同一組萊姆漸層、同一個左上光源，挖空處透出背景。用在左上角 ServiceSwitcher（28px）與它的選單列（36px）。要新增服務時照這個畫法：實心漸層形狀＋mask 挖空，不加描邊、不用其他顏色。淺色頁（theme-paper 底下）自動換成較深的一組（brand-logo-*-paper），因為原本最亮的那一段在白底上會糊掉；標誌的漸層一律用 Logo.tsx 的 Stops，不要直接寫色碼。"
      >
        {(["dark", "paper"] as const).map((bg) => (
          <div key={bg} className={bg === "dark" ? `${PANEL} mb-3 grid gap-4 p-4 sm:grid-cols-2` : "theme-paper grid gap-4 rounded-2xl bg-paper-card p-4 ring-1 ring-paper-line sm:grid-cols-2"}>
            {[
              ["匹克坊 · 3D 教學", Logo],
              ["學匹克球 · 文章", LogoBook],
              ["計分器", LogoScore],
              ["手指匹克", LogoGame],
            ].map(([name, Mark]) => {
              const M = Mark as typeof Logo;
              return (
                <div key={name as string} className="flex items-center gap-4">
                  <M className="h-12 w-12" />
                  <M className="h-9 w-9" />
                  <M className="h-7 w-7" />
                  <span className="text-sm font-semibold text-ink-body">{name as string}</span>
                </div>
              );
            })}
          </div>
        ))}
      </Sub>
      <Sub title="文字 Text">
        <div className={`${PANEL} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3`}>
          {[
            ["text-ink", "標題、主要內容"],
            ["text-ink-strong", "ToneCard 內文"],
            ["text-ink-body", "選單列、說明內文"],
            ["text-ink-secondary", "未選 tab、副資訊"],
            ["text-ink-caption", "caption、英文對照、圖示"],
            ["text-ink-hint", "提示、分隔破折號"],
          ].map(([cls, use]) => (
            <p key={cls} className={`text-sm ${cls}`}>
              <span className="font-semibold">匹克坊 PickleFun 4–2–1</span>
              <span className="ml-2 font-mono text-3xs text-ink-hint">
                {cls} · {use}
              </span>
            </p>
          ))}
          <p className="rounded-lg bg-accent px-2 py-1 text-sm font-semibold text-on-accent">
            lime 上的字一律 slate-950 <span className="font-mono text-3xs text-slate-700">text-on-accent</span>
          </p>
        </div>
      </Sub>
      <Sub title="隊伍 Teams" src="design/tokens.json team · lib/teams.ts">
        <TokenSwatches group={TOKENS.team} prefix="team-" />
      </Sub>
      <Sub title="迷你球場 Court" src="design/tokens.json court · components/score/CourtMini.tsx">
        <TokenSwatches group={TOKENS.court} prefix="court." />
      </Sub>
      <Sub title="手指匹克 Game" src="design/tokens.json game · components/game/GameScene.tsx">
        <TokenSwatches group={TOKENS.game} prefix="game." />
      </Sub>
      <Sub
        title="成績卡・分享圖 Card"
        src="design/tokens.json card · components/game/card.ts · lib/shareCard.tsx · lib/shareCopy.ts"
        note="分享圖（og:image）全站一套版型：lib/shareCard.tsx 畫，各頁的 opengraph-image.tsx 只給文字和背景，twitter-image.tsx 轉出同一張。1200 × 630 橫式，每頁一張、每種語言一張，不共用。左邊 logo＋PickleFun（中文頁加「匹克坊」）、白色大標（一行放不下就縮，最小 52）、lime 副標（中文長句縮成一行，西文改換行）、slate-400 小字；右邊 3D 球場往左漸暗成 card.ink。右側最多再放一個物件：計分器放手機，規則速查斜放該語言的規則卡。字體跟頁面語言走：繁中、英、越、西用圓體，日文 M PLUS Rounded 1c，簡中 Noto Sans SC，韓文 NanumSquareRound；PickleFun 一律 Baloo 2。一律輸出 JPEG（品質 84），每張 100 KB 內；不出 PNG，有球場照片的 PNG 會到將近 1 MB，部分聊天軟體不顯示預覽。文案放 lib/shareCopy.ts，文章的圖直接拆文章標題。"
      >
        <TokenSwatches group={TOKENS.card} prefix="card." />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["/zh-hant/opengraph-image/card", "首頁"],
            ["/zh-hant/rules/opengraph-image/card", "規則速查：右側疊規則卡"],
            ["/zh-hant/learn/two-bounce-rule/opengraph-image/card", "文章：標題拆成大標＋副標"],
          ].map(([src, caption]) => (
            <figure key={src} className="flex flex-col gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- the site's own share picture, drawn by its route */}
              <img src={src} alt="" width={1200} height={630} loading="lazy" className="aspect-[1200/630] w-full rounded-xl bg-white/5 object-cover ring-1 ring-hairline" />
              <figcaption className="text-xs leading-snug text-ink-caption">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </Sub>
      <Sub title="3D 世界的顏色（不在 token）" src="lib/scenes.ts · components/scene/Player.tsx" note="場景、服裝是 3D 美術資料，iOS 第一版用不到，沒有放進 token。">
        <Grid>
          <Swatch hex="#ffd84a" name="kitchen tint" use="廚房章節的 3D 黃色覆蓋（28%）" />
          <Swatch hex="#2b3140" name="A 短褲" />
          <Swatch hex="#1f2a30" name="B 短褲" />
          <Swatch hex="#24345e" name="A 球拍" />
          <Swatch hex="#5a2a2a" name="B 球拍" />
        </Grid>
      </Sub>
    </Section>
  );
}

/** Each language's face: [language, face, sample, the face to draw the sample in on this zh page]. */
const LANG_FACES: [string, string, string, string | null][] = [
  ["繁中 · 英 · 越 · 西", "--font-goround", "匹克坊 Pickleball Aa", null],
  ["簡中", "PingFang SC / Noto Sans SC + Geist", "匹克坊 简体", '"PingFang SC", "Noto Sans SC", sans-serif'],
  ["日本語", "--font-rounded-ja (M PLUS Rounded 1c)", "ピックルボール 練習", "var(--font-rounded-ja)"],
  ["한국어", "--font-sans-ko (NanumSquareRound，自架)", "피클볼 키친 서브", "var(--font-sans-ko)"],
];

const TYPE_SCALE: [string, string, string][] = [
  ["text-3xs font-bold", "10", "徽章（發球、獲勝）"],
  ["text-2xs", "11", "數字下方 caption、changelog tag"],
  ["text-xs", "12", "meta、英文對照、進度"],
  ["text-sm", "14", "內文、按鈕、選單列（桌機）"],
  ["text-base font-semibold", "16", "清單列、選單列（手機）、Dialog 標題"],
  ["text-lg font-bold", "18", "Sheet 標題、ChapterNav"],
  ["text-xl font-bold", "20", "贏球按鈕、Changelog 標題"],
  ["text-2xl font-bold", "24", "桌機 Panel 章節標題"],
  ["text-4xl font-bold tabular-nums", "36", "ScoreCall 數字"],
  ["text-5xl font-extrabold tabular-nums", "48", "ScoreBanner（手機）、手指匹克標題"],
  ["text-7xl font-extrabold tabular-nums", "72", "計分器隊伍分數、ScoreBanner（桌機）"],
];

function TypeSection() {
  return (
    <Section id="type" kicker="Tokens" title="字體" intro="中英共用圓體 Chiron GoRound TC；品牌字 Baloo 2 只給 wordmark 與遊戲大數字；數字一律 tabular-nums。">
      <div className="grid gap-4 md:grid-cols-3">
        <div className={`${PANEL} p-4`}>
          <p className="font-mono text-2xs text-ink-hint">font-sans · --font-goround</p>
          <p className="mt-2 text-3xl font-bold">匹克坊 Aa 123</p>
          <p className="mt-1 text-sm text-ink-secondary">一起匹克坊，打球沒煩惱！</p>
          <div className="mt-3 flex gap-3 text-base">
            <span className="font-medium">500</span>
            <span className="font-semibold">600</span>
            <span className="font-bold">700</span>
            <span className="font-extrabold">800</span>
          </div>
        </div>
        <div className={`${PANEL} p-4`}>
          <p className="font-mono text-2xs text-ink-hint">font-brand · --font-baloo (800)</p>
          <p className="mt-2 font-brand text-4xl leading-none font-extrabold">
            Pickle<span className="text-accent">Fun</span>
          </p>
          <p className="mt-3 font-brand text-5xl leading-none font-extrabold tabular-nums">128</p>
        </div>
        <div className={`${PANEL} p-4`}>
          <p className="font-mono text-2xs text-ink-hint">font-mono · --font-geist-mono</p>
          <p className="mt-2 font-mono text-lg">4-2-1 · 0.75rem</p>
          <p className="mt-1 text-xs text-ink-caption">只在除錯面板與本頁使用</p>
        </div>
      </div>
      <Sub title="各語言字體（依 html lang 切換，見 globals.css）">
        <div className={`${PANEL} divide-y divide-fill text-sm`}>
          {LANG_FACES.map(([lang, face, sample, family]) => (
            <div key={lang} className="flex items-baseline gap-4 px-4 py-2.5">
              <span className="w-16 shrink-0 text-ink-secondary">{lang}</span>
              <span className="min-w-0 flex-1 truncate text-lg font-bold" style={family ? { fontFamily: family } : undefined}>
                {sample}
              </span>
              <span className="hidden shrink-0 font-mono text-2xs text-ink-hint md:block">{face}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-caption">韓文用 NAVER 的 NanumSquareRound 圓體（OFL，woff2 自架在 public/fonts，只有韓文頁會下載）。它的 Bold 偏細，所以 600 對應 Bold、700–800 對應 ExtraBold；並以 word-break: keep-all 讓詞不從中間斷。規則卡與分享圖讀 assets/fonts 的 woff。</p>
      </Sub>
      <Sub title="字級 Scale（實際用到的）">
        <div className={`${PANEL} divide-y divide-fill`}>
          {TYPE_SCALE.map(([cls, px, use]) => (
            <div key={cls} className="flex items-baseline gap-4 px-4 py-2.5">
              <span className="w-8 shrink-0 text-right font-mono text-2xs text-ink-hint">{px}</span>
              <span className={`min-w-0 flex-1 truncate leading-tight ${cls}`}>發球 Serve 4–2–1</span>
              <span className="hidden shrink-0 text-xs text-ink-caption md:block">{use}</span>
              <span className="hidden shrink-0 font-mono text-3xs text-ink-hint xl:block">{cls}</span>
            </div>
          ))}
        </div>
      </Sub>
      <Sub title="雙語 pattern" src="altOf() in components/ui/shared.tsx" note="中文介面在中文旁附英文術語（slate-400、小一級）；英文介面只有英文。清單列（場地導覽、步驟、章節、場景）裡的英文只在桌機 hover 或鍵盤 focus 時出現，單行截斷不改列高；觸控螢幕沒有 hover 也沒空間，一律不顯示（pointer-coarse:hidden）。標題與說明文字裡的英文照常顯示。">
        <div className={`${PANEL} flex flex-col gap-2 p-4`}>
          <p className="text-2xl font-bold">
            廚房規則<span className="ml-2 text-sm font-normal text-ink-caption">Kitchen rules</span>
          </p>
          <p className="text-base font-semibold">
            雙彈跳規則<span className="ml-2 text-xs font-normal text-ink-caption">Two-bounce rule</span>
          </p>
        </div>
      </Sub>
    </Section>
  );
}

function ShapeSection() {
  const radii: [string, string][] = [
    ["rounded-lg", "Segmented 選項、DemoPicker chip"],
    ["rounded-xl", "清單列、選單列、輸入框、ToneCard、tab 軌道"],
    ["rounded-2xl", "Panel、Sheet、Dialog、頂列 Logo、計分卡"],
    ["rounded-3xl", "ScoreBanner"],
    ["rounded-full", "所有按鈕、pill、徽章、Switch"],
  ];
  const heights: [string, number, string][] = [
    ["h-7", 28, "語言 pill（桌機，coarse→h-11）"],
    ["h-9", 36, "桌機次要控制（coarse→h-11）"],
    ["h-10", 40, "ScenePicker、選單列、Help ?"],
    ["h-11", 44, "最小觸控目標：IconButton、Field、手機一切"],
    ["h-12", 48, "Sheet 裡的章節／場景清單列"],
    ["h-14", 56, "計分器主 CTA"],
  ];
  return (
    <Section id="shape" kicker="Tokens" title="形狀・尺寸・層次">
      <Sub title="圓角 Radius">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {radii.map(([cls, use]) => (
            <div key={cls} className="flex flex-col gap-2">
              <div className={`h-20 bg-fill-strong ring-1 ring-hairline-strong ${cls}`} />
              <Code>{cls}</Code>
              <p className="text-2xs leading-snug text-ink-hint">{use}</p>
            </div>
          ))}
        </div>
      </Sub>
      <Sub
        title="外框 Outline"
        src="primitives.tsx OUTLINE · OUTLINE_PICKED · FIELD · GLASS_BUTTON"
        note="能按、能輸入的東西一律 2px（ring-2）；不能按的容器（面板、浮層、提示）維持 1px，粗線就代表「這個能操作」。用 ring 不用 border：畫在框外，改粗細不會擠動內容。"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2">
            <div className={`flex h-16 items-center justify-center rounded-2xl bg-fill text-sm text-ink-body ${OUTLINE}`}>能按 · 預設</div>
            <Code>ring-2 ring-hairline</Code>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex h-16 items-center justify-center rounded-2xl bg-fill-strong text-sm text-ink ring-2 ring-accent/50">能按 · hover</div>
            <Code>hover:ring-accent/50</Code>
          </div>
          <div className="flex flex-col gap-2">
            <div className={`flex h-16 items-center justify-center rounded-2xl bg-accent/15 text-sm text-ink ${OUTLINE_PICKED}`}>已選</div>
            <Code>ring-2 ring-accent</Code>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex h-16 items-center justify-center rounded-2xl bg-fill text-sm text-ink-caption ring-1 ring-hairline">容器（不能按）</div>
            <Code>ring-1 ring-hairline</Code>
          </div>
        </div>
      </Sub>
      <Sub title="控制高度 Control heights" note="pointer-coarse:（觸控螢幕）一律把 h-9 / h-10 撐到 h-11，確保 44px 觸控目標。">
        <div className="flex flex-wrap items-end gap-4">
          {heights.map(([cls, px, use]) => (
            <div key={cls} className="flex w-36 flex-col gap-2">
              <div className="flex w-full items-center justify-center rounded-full bg-fill-strong text-xs text-ink-secondary ring-1 ring-hairline" style={{ height: px }}>
                {px}px
              </div>
              <Code>{cls}</Code>
              <p className="text-2xs leading-snug text-ink-hint">{use}</p>
            </div>
          ))}
        </div>
      </Sub>
      <Sub
        title="邊距 --edge"
        src="app/globals.css · design/tokens.json size"
        note="HUD 與螢幕邊緣的距離：0.75rem，寬螢幕 1rem；遇到瀏海、圓角、home bar 取較大者。utility：pt-edge / pb-edge / px-edge。要讓出左上角的服務切換鈕時用 pt-below-brand：edge＋切換鈕高度（--size-touch，44px）＋ 8px 間距，不要另外寫死數字。"
      >
        <div className={`relative h-40 max-w-md overflow-hidden rounded-2xl ${COURT_BACKDROP}`}>
          <div className="absolute inset-3 rounded-xl border border-dashed border-accent/70" />
          <div className="absolute top-3 left-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-glass ring-1 ring-hairline backdrop-blur-md">
            <Logo className="h-7 w-7" />
          </div>
          <span className="absolute top-4 right-4 font-mono text-2xs text-ink">max(var(--edge), env(safe-area-inset-*))</span>
        </div>
      </Sub>
      <Sub title="層次 Elevation">
        <div className={`grid gap-4 rounded-2xl p-6 sm:grid-cols-3 ${COURT_BACKDROP}`}>
          <div className="rounded-2xl bg-glass p-4 ring-1 ring-hairline backdrop-blur-md">
            <p className="text-sm font-semibold">Glass</p>
            <p className="mt-1 font-mono text-3xs text-ink-secondary">bg-glass ring-1 ring-hairline backdrop-blur-md</p>
          </div>
          <div className="rounded-2xl bg-glass-popover p-4 shadow-xl ring-1 shadow-black/30 ring-hairline backdrop-blur-md">
            <p className="text-sm font-semibold">Popover</p>
            <p className="mt-1 font-mono text-3xs text-ink-secondary">bg-glass-popover shadow-xl shadow-black/30</p>
          </div>
          <div className="rounded-2xl bg-glass-dialog p-4 shadow-2xl ring-1 shadow-black/40 ring-hairline">
            <p className="text-sm font-semibold">Dialog</p>
            <p className="mt-1 font-mono text-3xs text-ink-secondary">bg-glass-dialog shadow-2xl shadow-black/40</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-caption">
          z 軸：3D canvas → 世界標籤 → HUD <Code>z-30</Code> → 下拉 <Code>z-40</Code> → SceneCover <Code>z-[45]</Code> → Loader <Code>z-50</Code> → 原生 dialog（top layer）
        </p>
      </Sub>
    </Section>
  );
}

function Replay({ label, cls, spec, children }: { label: string; cls: string; spec: string; children: ReactNode }) {
  const [n, setN] = useState(0);
  return (
    <div className={`${PANEL} flex flex-col gap-3 p-4`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{label}</p>
        <button type="button" onClick={() => setN((v) => v + 1)} className={`${SECONDARY} h-8 px-3 text-xs`}>
          重播
        </button>
      </div>
      <div className={`relative flex h-32 items-center justify-center overflow-hidden rounded-xl ${COURT_BACKDROP}`}>
        <div key={n} className={cls}>
          {children}
        </div>
      </div>
      <p className="font-mono text-3xs leading-relaxed text-ink-caption">{spec}</p>
    </div>
  );
}

function MotionSection() {
  const [seg, setSeg] = useState("a");
  return (
    <Section id="motion" kicker="Tokens" title="動態" intro="一條共用曲線 cubic-bezier(0.22, 1, 0.36, 1)（快進、慢停）。進場 0.32–0.35s，下拉選單 220ms 展開／150ms 收回，淡出 110ms／淡入 200ms。全部尊重 prefers-reduced-motion（只剩淡入淡出）。">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Replay label="dialog-in" cls="animate-[dialog-in_0.32s_cubic-bezier(0.22,1,0.36,1)]" spec="translateY(16px) scale(.98) → 0 · 0.32s">
          <div className="rounded-2xl bg-glass-dialog px-6 py-4 text-sm font-semibold ring-1 ring-hairline">Dialog</div>
        </Replay>
        <Replay label="sheet-in" cls="absolute inset-x-3 bottom-3 animate-[sheet-in_0.34s_cubic-bezier(0.22,1,0.36,1)]" spec="translateY(100% + 2rem) → 0 · 0.34s · handle 浮在卡片上方 8px">
          <Handle />
          <div className="rounded-2xl bg-slate-900 px-4 pt-3 pb-4 ring-1 ring-hairline">
            <p className="text-sm font-bold">Bottom sheet</p>
          </div>
        </Replay>
        <Replay label="menu-in" cls="menu-in origin-top-left absolute top-3 left-3" spec="從按鈕那一角：translateY(-4px) scale(.92), opacity 0 → 1 · 220ms · origin-top-left／right">
          <div className="w-40 rounded-2xl bg-glass-popover p-1.5 text-sm ring-1 ring-hairline">
            <div className="rounded-xl bg-fill-strong px-3 py-2">選單列</div>
            <div className="px-3 py-2 text-ink-body">選單列</div>
          </div>
        </Replay>
        <Replay label="menu-out" cls="menu-out origin-top-left absolute top-3 left-3" spec="收回同一角 · 150ms ease-in · useFold 等動畫播完才移除">
          <div className="w-40 rounded-2xl bg-glass-popover p-1.5 text-sm ring-1 ring-hairline">
            <div className="rounded-xl bg-fill-strong px-3 py-2">選單列</div>
            <div className="px-3 py-2 text-ink-body">選單列</div>
          </div>
        </Replay>
        <Replay label="hint-in" cls="hint-in" spec="translateY(8px), opacity 0 → 1 · 0.35s">
          <div className="rounded-2xl bg-glass-dialog px-5 py-3 text-sm ring-1 ring-hairline">第一次造訪提示</div>
        </Replay>
        <Replay label="loader-bounce" cls="" spec="ball 0.9s 無限 · 影子 scaleX .55↔1">
          <div className="relative h-[52px] w-12">
            <span className="loader-shadow absolute top-11 left-1/2 h-1.5 w-8 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" />
            <Logo className="loader-ball absolute top-0 left-0 h-12 w-12" />
          </div>
        </Replay>
      </div>
      <Sub title="Segmented 滑塊" src="primitives.tsx" note="白塊滑到選中項：duration-300 + 共用曲線。">
        <div className="max-w-sm">
          <Segmented
            value={seg}
            onChange={setSeg}
            options={[
              { value: "a", label: "單打" },
              { value: "b", label: "雙打" },
              { value: "c", label: "輪替" },
            ]}
          />
        </div>
      </Sub>
    </Section>
  );
}

function IconSection() {
  const list = Object.entries(Icons).filter(([, v]) => typeof v === "function") as [string, Icons.Icon][];
  return (
    <Section id="icons" kicker="Tokens" title="圖示" intro="Phosphor duotone（細淡底色＋線條）；勾、叉、箭頭、點點、下載改用 regular 細線。吃 currentColor，尺寸 h-4（選單）／h-5（按鈕）。">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7 xl:grid-cols-9">
        {list.map(([name, Glyph]) => (
          <div key={name} className="flex flex-col items-center gap-2 rounded-xl bg-fill px-1 py-3 ring-1 ring-hairline">
            <Glyph className="h-6 w-6 text-ink" />
            <span className="max-w-full truncate text-3xs text-ink-caption">{name}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="flex items-center gap-2 text-sm text-ink-secondary">
          <Icons.Play className="h-4 w-4 text-ink-caption" /> h-4 · 選單
        </span>
        <span className="flex items-center gap-2 text-sm text-ink-secondary">
          <Icons.Play className="h-5 w-5" /> h-5 · 按鈕
        </span>
        <span className="flex items-center gap-2 text-sm text-ink-secondary">
          <Icons.HandTap className="h-5 w-5 text-accent" /> lime · 說明列
        </span>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Components                                                          */

const DEMOS: Demo[] = [
  { id: "in", label: { zh: "對角發球", en: "Cross-court", ja: "対角へのサーブ", vi: "Giao chéo sân", es: "Saque cruzado", ko: "대각선 서브" }, tone: "ok", build: () => null as never },
  { id: "short", label: {
    zh: "落在廚房",
    en: "In the kitchen",
    ja: "キッチンに落ちる",
    vi: "Rơi vào bếp",
    es: "En la cocina",
    ko: "키친에 떨어짐",
  }, tone: "fault", build: () => null as never },
  { id: "long", label: { zh: "出界", en: "Out", ja: "アウト", vi: "Ra ngoài", es: "Fuera", ko: "아웃" }, tone: "fault", build: () => null as never },
];

function ReorderDemo() {
  const [list, setList] = useState(["小明", "阿華", "Simon", "Kevin"]);
  const order = useReorder(list.length, (from, to) =>
    setList((l) => {
      const next = [...l];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    }),
  );
  return (
    <ol className={`${PANEL} flex flex-col gap-1.5 p-3`}>
      {list.map((name, i) => (
        <li key={i} ref={order.row(i)} style={order.style(i)} className={`flex items-center gap-2 rounded-xl ${order.dragging === i ? "bg-page shadow-lg shadow-black/40" : ""}`}>
          <span className="w-4 text-right text-xs text-ink-hint tabular-nums">{i + 1}</span>
          <span className={`${FIELD} flex h-11 items-center`}>{name}</span>
          <ReorderGrip label={`拖曳換 ${name} 的順序`} {...order.grip(i)} />
        </li>
      ))}
    </ol>
  );
}

function ControlsSection() {
  const lang = useLang();
  const [demo, setDemo] = useState("in");
  const [sw, setSw] = useState(true);
  const [seg2, setSeg2] = useState<11 | 7>(11);
  const [slow, setSlow] = useState(false);
  const [text, setText] = useState("橘隊");
  return (
    <Section id="controls" kicker="Components" title="控制元件" intro="灰色小字是該狀態；「hover（模擬）」用靜態 class 畫出 hover 色，方便一眼比對。">
      <Sub title="按鈕 Buttons" src="components/ui/primitives.tsx PRIMARY · SECONDARY · ICON_BUTTON · GLASS_BUTTON · CloseButton">
        <div className={`${PANEL} overflow-x-auto p-4`}>
          <div className="grid min-w-[640px] grid-cols-[8rem_repeat(4,1fr)] items-center gap-x-4 gap-y-5">
            <span />
            {["default", "hover（模擬）", "pressed / on", "disabled"].map((s) => (
              <span key={s} className="text-2xs font-semibold text-ink-hint">
                {s}
              </span>
            ))}
            <span className="text-xs text-ink-secondary">Primary</span>
            <button type="button" className={`${PRIMARY} h-11 px-5 text-sm`}>開始比賽</button>
            <span className={`${PRIMARY} inline-flex h-11 items-center justify-center bg-accent-soft! px-5 text-sm`}>開始比賽</span>
            <span className={`${PRIMARY} inline-flex h-11 scale-[0.98] items-center justify-center px-5 text-sm`}>開始比賽</span>
            <button type="button" disabled className={`${PRIMARY} h-11 px-5 text-sm`}>開始比賽</button>

            <span className="text-xs text-ink-secondary">Secondary</span>
            <button type="button" className={`${SECONDARY} h-11 px-5 text-sm`}>取消</button>
            <span className={`${SECONDARY} inline-flex h-11 items-center justify-center bg-fill-hover! px-5 text-sm`}>取消</span>
            <span className={`${SECONDARY} inline-flex h-11 scale-[0.98] items-center justify-center px-5 text-sm`}>取消</span>
            <button type="button" disabled className={`${SECONDARY} h-11 px-5 text-sm`}>取消</button>

            <span className="text-xs text-ink-secondary">Danger</span>
            <button type="button" className="h-11 rounded-full bg-danger px-5 text-sm font-semibold text-ink transition hover:bg-fault">中止</button>
            <span className="inline-flex h-11 items-center justify-center rounded-full bg-fault px-5 text-sm font-semibold text-ink">中止</span>
            <span className="text-2xs text-slate-600">—</span>
            <span className="text-2xs text-slate-600">—</span>

            <span className="text-xs text-ink-secondary">Icon</span>
            <div className="flex gap-2">
              <IconButton label="上一步" icon={Icons.SkipBack} onClick={() => {}} />
              <IconButton label="播放" icon={Icons.Play} onClick={() => {}} primary />
            </div>
            <div className="flex gap-2">
              <span className={`${ICON_BUTTON} bg-fill-hover!`}>
                <Icons.SkipBack className="h-5 w-5" />
              </span>
              <span className={`${ICON_BUTTON} bg-accent-soft! text-on-accent`}>
                <Icons.Play className="h-5 w-5" />
              </span>
            </div>
            <span className="text-2xs text-slate-600">—</span>
            <span className="text-2xs text-slate-600">—</span>

            <span className="text-xs text-ink-secondary">Toggle pill</span>
            <button
              type="button"
              onClick={() => setSlow((v) => !v)}
              aria-pressed={slow}
              className={`h-11 w-fit rounded-full px-4 text-sm font-medium transition ${slow ? "bg-accent text-on-accent" : "bg-fill-strong text-ink hover:bg-fill-hover"}`}
            >
              慢動作
            </button>
            <span className="inline-flex h-11 w-fit items-center rounded-full bg-fill-hover px-4 text-sm font-medium text-ink">慢動作</span>
            <span className="inline-flex h-11 w-fit items-center rounded-full bg-accent px-4 text-sm font-medium text-on-accent">慢動作</span>
            <span className="text-2xs text-slate-600">—</span>

            <span className="text-xs text-ink-secondary">Glass（浮在 3D 上）</span>
            <div className={`w-fit rounded-full p-1.5 ${COURT_BACKDROP}`}>
              <button type="button" aria-label="回首頁" className={`${GLASS_BUTTON} h-11 w-11`}>
                <Icons.ChevronLeft className="h-5 w-5" />
              </button>
            </div>
            <div className={`w-fit rounded-full p-1.5 ${COURT_BACKDROP}`}>
              <span className={`${GLASS_BUTTON} h-11 w-11 bg-glass-hover!`}>
                <Icons.ChevronLeft className="h-5 w-5" />
              </span>
            </div>
            <div className={`w-fit rounded-full p-1.5 ${COURT_BACKDROP}`}>
              <span className={`${GLASS_BUTTON} h-11 w-11 scale-95`}>
                <Icons.ChevronLeft className="h-5 w-5" />
              </span>
            </div>
            <span className="text-2xs text-slate-600">—</span>

            <span className="text-xs text-ink-secondary">Close ✕</span>
            <CloseButton label="關閉" onClick={() => {}} />
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-fill-strong text-ink">
              <Icons.X className="h-4 w-4" />
            </span>
            <span className="text-2xs text-slate-600">—</span>
            <span className="text-2xs text-slate-600">—</span>
          </div>
        </div>
      </Sub>

      <Sub title="底部主按鈕 BottomBar" src="primitives.tsx BottomBar">
        <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
          <p className="text-sm leading-relaxed text-ink-secondary">
            頁面很長、主要動作在最下面時用：按鈕固定在畫面底部，內容從它後面捲過去，上緣有一段淡出，下面留手機的 home bar 空間。
            按鈕後面是實心底色，disabled 的半透明按鈕不會透出後面的內容。一頁只放一個，放在頁面欄位最後（要送出表單就放在 form 裡）。
            用在：計分器「開始比賽」「開始輪流」、常打的球友「加入 N 人」。編輯中的頁面放「取消｜儲存」兩顆等寬（儲存沒改動時 disabled）；有改動按返回或 Esc 先跳「改動還沒儲存」，按鈕是「繼續編輯｜不存，離開」（Confirm 的 cancelLabel）。
          </p>
          <div className="relative h-64 overflow-y-auto rounded-2xl bg-page px-3 ring-1 ring-hairline">
            <div className="flex flex-col gap-2 pt-3">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className={`${PANEL} h-10`} />
              ))}
            </div>
            <BottomBar>
              <button type="button" className={`${PRIMARY} h-12 text-base`}>開始比賽</button>
            </BottomBar>
          </div>
        </div>
      </Sub>

      <Sub title="換順序 useReorder · ReorderGrip" src="primitives.tsx useReorder · ReorderGrip">
        <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
          <p className="text-sm leading-relaxed text-ink-secondary">
            順序有意義的清單（輪流打的到場順序）用：每列最右邊一個 ⋮⋮ 把手，按住上下拖，經過的列會讓開，放開就換到那裡；鍵盤在把手上按 ↑ ↓ 一次移一格。
            還沒填的空白列沒有把手，也不跟著換。輸入列空白時滿寬，有名字才出現右邊的程度、✕、把手。
          </p>
          <ReorderDemo />
        </div>
      </Sub>

      <div className="grid gap-8 lg:grid-cols-2">
        <Sub title="Segmented" src="primitives.tsx">
          <div className="flex flex-col gap-3">
            <Segmented value={seg2} onChange={setSeg2} options={[{ value: 11, label: "打 11 分" }, { value: 7, label: "打 7 分" }]} />
            <Segmented value="b" onChange={() => {}} options={[{ value: "a", label: "場地" }, { value: "b", label: "發球" }, { value: "c", label: "計分" }, { value: "d", label: "練習" }]} />
          </div>
        </Sub>
        <Sub title="Switch" src="primitives.tsx" note="只畫在選單列裡，整列是按鈕。">
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => setSw((v) => !v)} className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-ink-body hover:bg-fill-strong">
              擊球音效 <Switch on={sw} />
            </button>
            <Cell label="on">
              <Switch on />
            </Cell>
            <Cell label="off">
              <Switch on={false} />
            </Cell>
          </div>
        </Sub>
        <Sub title="輸入框 Field" src="components/ui/primitives.tsx FIELD">
          <div className="grid grid-cols-2 gap-3">
            <Cell label="default（可輸入）" className="col-span-2">
              <input value={text} onChange={(e) => setText(e.target.value)} className={FIELD} aria-label="隊名" />
            </Cell>
            <Cell label="placeholder">
              <input placeholder="隊名" className={FIELD} aria-label="隊名" />
            </Cell>
            <Cell label="focus（模擬）">
              <input defaultValue="藍隊" className={`${FIELD} bg-fill-strong ring-accent`} aria-label="隊名" />
            </Cell>
            <Cell label="錯誤訊息" className="col-span-2">
              <p className="text-sm text-error">比分要贏 2 分才算結束</p>
            </Cell>
          </div>
        </Sub>
        <Sub title="DemoPicker" src="shared.tsx" note="✓ / ✗ 表示這個例子合法或犯規。">
          <DemoPicker demos={DEMOS} value={demo} onChange={setDemo} />
        </Sub>
      </div>

      <Sub
        title="服務切換鈕 ServiceSwitcher（真實元件）"
        src="components/ui/ServiceSwitcher.tsx"
        note="每一頁的左上角：標誌＋PickleFun＋目前在哪個部分＋chevron；手機只留標誌和名稱。點開是 Menu（桌機下拉、手機 BottomSheet），列出匹克坊全部內容：3D 教學、學匹克球（文章，該語言有文章才出現）、計分器、手指匹克。tone=glass 用在深色頁（球場、計分器、遊戲），tone=paper 用在淺色頁（文章）：按鈕、下拉、手機 sheet 一起變淺色（theme-paper）。要加新的入口就加進這個選單並畫一個服務標誌，不要另外放進 ⋯。"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className={`flex min-h-64 items-start gap-3 rounded-2xl p-4 ${COURT_BACKDROP}`}>
            <ServiceSwitcher current="learn" />
          </div>
          <div className="flex min-h-64 items-start gap-3 rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
            <ServiceSwitcher current="read" tone="paper" />
          </div>
        </div>
      </Sub>

      <Sub
        title="淺色頁 theme-paper"
        src="app/globals.css theme-paper"
        note="浮層的明暗跟著所在的頁面：深色頁開深色選單，淺色頁（文章、規則速查）開淺色選單。不另做淺色元件：在包住元件的那一層加 theme-paper，它把 ink、fill、hairline、glass、sheet 這些顏色角色換成 paper 那組，裡面的 Menu、MenuItem、BottomSheet、CloseButton、分隔線自動跟著變。遮罩（scrim）不換，淺色頁一樣用深色遮罩。萊姆綠文字在白底太淡，改用 accent-on-light。置中 dialog 目前淺色頁沒用到，要用時同樣包 theme-paper 再檢查一次。"
      >
        <div className="theme-paper flex flex-col gap-0.5 rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
          <div className="w-72 rounded-2xl bg-glass-popover p-1.5 shadow-xl shadow-black/10 ring-1 ring-hairline">
            <MenuItem current className="bg-fill-strong">目前這一列</MenuItem>
            <MenuItem>一般列（hover 淡灰底）</MenuItem>
            <MenuSeparator />
            <MenuItem>分隔線下的列</MenuItem>
          </div>
        </div>
      </Sub>

      <Sub title="導覽 Navigation（頂列，真實元件）" src="ScenePicker.tsx · MoreMenu.tsx · Help.tsx · score/ui.tsx Brand" note="這些都是實際元件，點下去會改到本頁的 store（語言、場景等），不影響正式資料。">
        <div className={`flex flex-wrap items-start gap-3 rounded-2xl p-4 ${COURT_BACKDROP}`}>
          <Brand />
          <div className="ml-auto flex items-center gap-2">
            <ScenePicker />
            <MoreMenu />
            <Help className="relative" />
          </div>
        </div>
      </Sub>

      <Sub title="章節 Tabs／清單列（樣式快照）" src="components/ui/Hud.tsx ChapterTabs · ChapterListBody" note="Hud 內部元件未匯出，這裡照搬 class；改 Hud 時記得同步。">
        <div className="grid gap-6 lg:grid-cols-2">
          <nav className="grid grid-cols-3 gap-1 rounded-xl bg-fill p-1">
            {CHAPTERS.slice(0, 6).map((c, i) => {
              const active = i === 1;
              const seen = i === 0;
              return (
                <span
                  key={c.id}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-medium ${active ? "bg-accent text-on-accent" : "text-ink-secondary"} ${i === 2 ? "bg-fill-strong text-ink" : ""}`}
                >
                  {seen ? <Icons.Check className={`h-3.5 w-3.5 ${active ? "" : "text-accent"}`} /> : <span className="text-xs tabular-nums opacity-70">{i + 1}</span>}
                  {tr(c.short, lang)}
                </span>
              );
            })}
          </nav>
          <ol className="flex flex-col gap-1">
            {[
              ["default", 3, false, false],
              ["seen", 1, true, false],
              ["active", 2, false, true],
            ].map(([state, n, seen, active]) => (
              <li key={state as string} className={`flex h-12 items-center gap-3 rounded-xl px-3 ${active ? "bg-accent text-on-accent" : "text-ink"}`}>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${active ? "bg-slate-950/15" : seen ? "bg-accent/20 text-accent" : "bg-fill-strong text-ink-secondary"}`}
                >
                  {seen ? <Icons.Check className="h-3.5 w-3.5" /> : (n as number)}
                </span>
                <span className="text-base font-semibold">{tr(CHAPTERS[(n as number) - 1].title, lang)}</span>
                <span className={`ml-auto text-2xs ${active ? "text-slate-700" : "text-ink-hint"}`}>{state as string}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-2 text-2xs text-ink-hint">按 Tab 鍵可以看到全站統一的 lime focus ring（globals.css）。左：tabs 的第 1 格 seen、第 2 格 active、第 3 格 hover（模擬）。</p>
      </Sub>

      <Sub
        title="選單列 Menu rows（真實元件）"
        src="primitives.tsx MenuItem · MenuSeparator · MENU_ROW"
        note="每列左邊一個 16px 灰色圖示（h-4 w-4 text-ink-caption）、文字 flex-1，右邊才放次數、開關或 ›；危險列的圖示跟文字一樣紅。點下去會開東西的列分兩種：opens 開對話框或 sheet，手機上疊在選單的 sheet 上面，關掉回到選單；opens=&quot;page&quot; 開一個獨立頁面（FullScreenDialog，例如計分器的球友戰績、最近的比賽），選單在打開時就收起，按返回回到原本的頁面，不會再看到選單。"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div role="menu" aria-label="選單列範例" className="flex flex-col gap-0.5 rounded-2xl bg-glass-popover p-1.5 ring-1 ring-hairline">
            <MenuItem>
              <Icons.Play className="h-4 w-4 shrink-0 text-ink-caption" />
              <span className="min-w-0 flex-1 truncate">比賽模擬</span>
            </MenuItem>
            <MenuItem opens>
              <Icons.MapPin className="h-4 w-4 shrink-0 text-ink-caption" />
              <span className="min-w-0 flex-1 truncate">場景</span>
              <span className="flex items-center gap-1.5 text-ink-caption">
                台北 101 <Icons.ChevronRight className="h-4 w-4" />
              </span>
            </MenuItem>
            <MenuSeparator />
            <MenuItem checked keepOpen>
              <Icons.SpeakerHigh className="h-4 w-4 shrink-0 text-ink-caption" />
              <span className="min-w-0 flex-1 truncate">擊球音效</span>
              <Switch on />
            </MenuItem>
            <MenuItem className="text-error! hover:text-fault-soft!">中止這場（危險列）</MenuItem>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-caption">手機：最後幾列兩兩成 tile（max-md:grid-cols-2），沒有圖示、置中</p>
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-900 p-3 ring-1 ring-hairline">
              {["安裝成 App", "重設學習進度", "操作說明", "更新日誌", "關於這裡"].map((t, i, all) => (
                <span key={t} className={`flex h-11 items-center justify-center rounded-xl bg-fill text-base font-medium text-ink-body ${i === all.length - 1 ? "col-span-2" : ""}`}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Sub>
    </Section>
  );
}

function FeedbackSection() {
  return (
    <Section id="feedback" kicker="Components" title="回饋・標籤・進度">
      <div className="grid gap-8 lg:grid-cols-2">
        <Sub title="ToneCard" src="shared.tsx">
          <div className="flex flex-col gap-3">
            <ToneCard tone="ok" title="好球！" sub="Legal serve">
              發球落在對角的發球區，而且越過了廚房線。
            </ToneCard>
            <ToneCard tone="fault" title="犯規" sub={null}>
              球落在廚房裡，發球失誤，換下一位發球。
            </ToneCard>
          </div>
        </Sub>
        <Sub title="徽章 Badges・Chips">
          <div className="flex flex-wrap items-center gap-3">
            <Cell label="狀態徽章">
              <span className="rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">發球</span>
            </Cell>
            <Cell label="提示徽章（outline）">
              <span className="rounded-full px-1.5 py-0.5 text-3xs font-medium text-ink-secondary ring-1 ring-hairline-strong">點這裡改先發</span>
            </Cell>
            <Cell label="changelog tag">
              <span className="rounded-full bg-accent/15 px-2 py-0.5 text-2xs font-semibold tracking-wide text-accent-soft uppercase">New</span>
            </Cell>
            <Cell label="未讀點">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-glass font-bold ring-2 ring-hairline">
                ?
                <span className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-slate-950" />
              </span>
            </Cell>
            <Cell label="遊戲：新紀錄">
              <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent shadow-[0_0_20px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]">新紀錄！</span>
            </Cell>
            <Cell label="遊戲：倍數">
              <span className="rounded-full bg-accent px-2 py-0.5 font-brand text-lg leading-tight text-on-accent">×3</span>
            </Cell>
          </div>
        </Sub>
        <Sub title="進度 Progress" src="Hud.tsx ProgressBar · Loader.tsx">
          <div className="flex flex-col gap-4">
            {[0, 3, 8].map((done) => (
              <div key={done} className="flex items-center gap-2 text-xs text-ink-caption">
                <span>學習進度</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-fill-strong">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(done / 8) * 100}%` }} />
                </div>
                <span className="tabular-nums">{done}/8</span>
              </div>
            ))}
            <p className="text-xs font-medium text-accent">8 章都看完了，去「練習」試試身手！（全部完成）</p>
          </div>
        </Sub>
        <Sub title="3D 世界標籤（樣式快照）" src="components/ui/Labels.tsx · CourtMini TAG">
          <div className={`flex flex-wrap items-center gap-3 rounded-2xl p-5 ${COURT_BACKDROP}`}>
            <div className="rounded-full bg-glass-popover px-3.5 py-1.5 shadow-lg ring-1 ring-hairline-strong backdrop-blur">
              <span className="text-sm font-semibold text-accent-soft">廚房</span>
              <span className="ml-2 text-xs text-ink-secondary">Non-volley zone</span>
            </div>
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-on-accent">A 發球員</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-on-accent">C 接球員</span>
            <span className="rounded-full bg-glass-popover px-2.5 py-1 text-xs font-bold text-ink ring-1 ring-hairline-strong">B</span>
          </div>
          <p className="mt-2 text-2xs text-ink-hint">角色色：發球員 lime、接球員白、隊友深色玻璃。3D 與 /score 迷你球場一致。</p>
        </Sub>
      </div>
    </Section>
  );
}

const OVERLAY_RULES: [string, string, string, string][] = [
  ["Menu", "按鈕往下展開（useFold 收合回按鈕）", "BottomSheet", "Language、ServiceSwitcher、Scene、⋯、記分器 ⋯"],
  ["Modal", "置中 dialog，寬 sm 22／md 26／lg 30rem", "BottomSheet 型態，按鈕平均寬度", "Confirm、輸入比分、改名、About、Changelog、Welcome"],
  ["BottomSheet", "（只在手機用）", "下方 sheet，往下拉、點背景、✕、Esc 關", "遊戲設定"],
  ["FullScreenDialog", "整頁", "整頁", "常打的球友、手指匹克成績卡"],
  ["Help 浮窗", "按鈕上方的卡片（useDismiss）", "（手機改放在 ⋯ 裡的操作說明）", "3D 右下 ?"],
];

function OverlaySection() {
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [page, setPage] = useState(false);
  const [picked, setPicked] = useState("中文");
  return (
    <Section
      id="overlays"
      kicker="Components"
      title="浮層 Overlays"
      intro="全部是原生 <dialog>：焦點、Esc、點背景關閉都免費。規則：置中 dialog 和下拉選單只在桌機；手機一律從下方 sheet 出現，按鈕在底部平均寬度。開關都有進出動畫。"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Menu
          kind="listbox"
          label="語言"
          closeLabel="關閉"
          caption
          panelClassName="min-w-44"
          button={(props, open) => (
            <button {...props} className={`flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium ${glassTrigger(open)}`}>
              開 Menu：{picked}
              <Icons.ChevronDown className="h-4 w-4" />
            </button>
          )}
        >
          {["中文", "English", "日本語"].map((l) => (
            <MenuItem key={l} selected={l === picked} onSelect={() => setPicked(l)}>
              {l}
            </MenuItem>
          ))}
        </Menu>
        <button type="button" onClick={() => setModal(true)} className={`${SECONDARY} h-11 px-5 text-sm`}>
          開 Modal
        </button>
        <button type="button" onClick={() => setConfirm(true)} className={`${SECONDARY} h-11 px-5 text-sm`}>
          開 Confirm
        </button>
        <button type="button" onClick={() => setSheet(true)} className={`${SECONDARY} h-11 px-5 text-sm`}>
          開 BottomSheet
        </button>
        <button type="button" onClick={() => setPage(true)} className={`${SECONDARY} h-11 px-5 text-sm`}>
          開 FullScreenDialog
        </button>
      </div>
      <Modal open={modal} onClose={() => setModal(false)} labelledBy="ds-modal">
        <div className="flex flex-col gap-4 p-5">
          <DialogHeader id="ds-modal" title="操作說明" />
          <p className="text-sm leading-relaxed text-ink-secondary">拖曳旋轉視角、滾輪縮放，右上角可以換場景。</p>
          <DialogActions>
            <button type="button" onClick={() => setModal(false)} className={`${PRIMARY} h-11 px-5 text-sm`}>
              知道了
            </button>
          </DialogActions>
        </div>
      </Modal>
      <Confirm open={confirm} title="中止這場比賽？" confirmLabel="中止" onConfirm={() => {}} onClose={() => setConfirm(false)}>
        比分會保存成「未完賽」，不判勝負。
      </Confirm>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="設定" closeLabel="關閉">
        <div className="flex flex-col gap-0.5">
          {["比賽模擬", "即時計分器", "手指匹克遊戲", "操作說明"].map((t) => (
            <button key={t} type="button" onClick={() => setSheet(false)} className="flex h-11 items-center rounded-xl px-3 text-base font-medium text-ink-body hover:bg-fill-strong">
              {t}
            </button>
          ))}
        </div>
      </BottomSheet>
      {page && (
        <FullScreenDialog onClose={() => setPage(false)} labelledBy="ds-page" className={PAGE}>
          <div className="mx-auto flex max-w-lg flex-col gap-4 px-edge pt-edge">
            <button type="button" onClick={() => setPage(false)} className={`${SECONDARY} flex h-11 w-fit items-center gap-1 pr-4 pl-2 text-sm`}>
              <Icons.ChevronLeft className="h-5 w-5" />
              返回
            </button>
            <h2 id="ds-page" className="text-2xl font-bold">
              整頁浮層
            </h2>
            <p className="text-sm text-ink-caption">焦點留在裡面、Esc 返回、後面的頁面不會捲動。</p>
          </div>
        </FullScreenDialog>
      )}

      <Sub title="什麼時候用哪個" src="components/ui/primitives.tsx">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-xs text-ink-caption">
              <tr>
                <th className="py-2 pr-4 font-medium">元件</th>
                <th className="py-2 pr-4 font-medium">桌機</th>
                <th className="py-2 pr-4 font-medium">手機</th>
                <th className="py-2 font-medium">用在</th>
              </tr>
            </thead>
            <tbody>
              {OVERLAY_RULES.map(([name, desk, phone, where]) => (
                <tr key={name} className="border-t border-hairline align-top">
                  <td className="py-2 pr-4 font-mono text-xs text-accent">{name}</td>
                  <td className="py-2 pr-4 text-ink-body">{desk}</td>
                  <td className="py-2 pr-4 text-ink-body">{phone}</td>
                  <td className="py-2 text-ink-caption">{where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sub>

      <div className="grid gap-4 md:grid-cols-3">
        <Sub title="Modal 寬度（桌機）" note="size sm 22rem・md 26rem・lg 30rem（都 min(92vw, …)）；手機一律是 sheet">
          <div className="flex flex-col gap-1.5">
            {[22, 26, 30].map((r) => (
              <div key={r} className="h-3 rounded-full bg-fill-strong" style={{ width: `${(r / 30) * 100}%` }} />
            ))}
          </div>
        </Sub>
        <Sub title="SceneCover（樣式快照）" src="SceneCover.tsx">
          <div className={`relative h-32 overflow-hidden rounded-xl ${COURT_BACKDROP}`}>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-glass-sheet backdrop-blur-sm">
              <div className="relative h-[52px] w-12">
                <span className="loader-shadow absolute top-11 left-1/2 h-1.5 w-8 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" />
                <Logo className="loader-ball absolute top-0 left-0 h-12 w-12" />
              </div>
              <p className="text-sm font-medium text-ink/90">前往 東京鐵塔…</p>
            </div>
          </div>
        </Sub>
        <Sub
          title="Loader（樣式快照）"
          src="Loader.tsx"
          note="球場一好就走：最少停 0.9 秒；球在空中就直接打出去，只在 0.35 秒內會落地時才等它落地。同一個分頁第二次載入不再飛出，0.3 秒淡出。減少動態效果時也只淡出。"
        >
          <div className="flex h-32 flex-col items-center justify-center gap-3 rounded-xl bg-[radial-gradient(ellipse_at_center,var(--color-page-glow)_0%,var(--color-page)_75%)]">
            <p className="font-brand text-2xl leading-none font-extrabold">
              Pickle<span className="text-accent">Fun</span>
            </p>
            <div className="h-1.5 w-40 overflow-hidden rounded-full bg-fill-strong">
              <div className="h-full w-3/5 rounded-full bg-accent" />
            </div>
            <p className="text-xs text-ink-hint">搭建球場中…</p>
          </div>
        </Sub>
      </div>

      <Sub
        title="更新日誌配圖 What's new shots（樣式快照）"
        src="lib/changelog.ts ChangelogShot · MoreMenu.tsx Changelog"
        note="只給看得到的大改動配圖，每天最多 2 張（2 張時並排），放在日期下、條列上。1280 × 800 截圖存成 800 × 500 WebP、每張 100 KB 內，放 public/changelog/，檔名 日期-主題。優先拍場景、球場這種不靠文字的畫面；介面圖用繁中拍。每張附五種語言的一行圖說，就是 figcaption，圖本身 alt 留空。lazy 載入，離線快取不收。"
      >
        <figure className="flex max-w-sm flex-col gap-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- a still from public/, already sized */}
          <img
            src="/changelog/2026-12-08-scenes.webp"
            alt=""
            width={800}
            height={500}
            loading="lazy"
            className="aspect-[16/10] w-full rounded-xl bg-white/5 object-cover ring-1 ring-hairline"
          />
          <figcaption className="text-xs leading-snug text-ink-caption">五個真實地標場景之一：東京鐵塔下的芝公園</figcaption>
        </figure>
      </Sub>
    </Section>
  );
}

const SETUP: Setup = {
  teamNames: { ...DEFAULT_TEAM_NAMES },
  players: { A: [...DEFAULT_PLAYERS.A], B: [...DEFAULT_PLAYERS.B] },
  firstServing: "A",
  right: { A: 0, B: 0 },
  winAt: 11,
};

function ScoreSection() {
  const start = newGame();
  const mid = rallyWon(rallyWon(rallyWon(gameAt({ A: 4, B: 2 }, "A"), "A"), "B"), "B");
  const won = gameAt({ A: 11, B: 7 }, "A");
  const won2 = { ...won, winner: "A" as const };
  return (
    <Section id="score" kicker="Components" title="計分" intro="3D 課程、/score 計分器與分數橫幅共用同一套報分語言：發球方–接球方–發球員序號，序號用 lime 強調。">
      <Sub title="ScoreCall（真實元件）" src="components/ui/ScorePanel.tsx">
        <div className="grid gap-3 md:grid-cols-3">
          <Cell label="開局 0–0–2">
            <div className="w-full">
              <ScoreCall game={start} />
            </div>
          </Cell>
          <Cell label="比賽中">
            <div className="w-full">
              <ScoreCall game={mid} />
            </div>
          </Cell>
          <Cell label="結束（最後比數）">
            <div className="w-full">
              <ScoreCall game={won2} />
            </div>
          </Cell>
        </div>
      </Sub>
      <div className="grid gap-8 lg:grid-cols-2">
        <Sub title="CourtMini（真實元件）" src="components/score/CourtMini.tsx">
          <div className="grid gap-3">
            {[start, mid].map((g, i) => (
              <div key={i} className="w-full" style={{ aspectRatio: COURT_RATIO }}>
                <CourtMini game={g} setup={SETUP} leftTeam="A" />
              </div>
            ))}
          </div>
        </Sub>
        <Sub title="計分卡＋贏球按鈕（樣式快照）" src="components/score/PlayView.tsx">
          <div className="grid grid-cols-2 gap-2">
            {(["A", "B"] as const).map((team) => {
              const lit = team === "A";
              return (
                <div key={team} className={`rounded-2xl px-3 pt-2.5 pb-2 ring-1 ${lit ? "bg-fill-strong ring-accent/60" : "bg-fill ring-hairline"}`}>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: TEAM[team].color }} />
                    <span className="text-sm font-semibold">{SETUP.teamNames[team]}</span>
                    {lit && <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-3xs font-bold text-on-accent">發球</span>}
                  </div>
                  <div className="mt-1 text-center text-7xl leading-none font-extrabold tabular-nums">{team === "A" ? 4 : 2}</div>
                  <div className="mt-1 truncate text-center text-xs text-ink-caption">{SETUP.players[team].join(" · ")}</div>
                </div>
              );
            })}
            {(["A", "B"] as const).map((team) => (
              <span
                key={team}
                className="flex h-28 flex-col items-center justify-center rounded-2xl text-ink shadow-lg ring-2 shadow-black/20 ring-hairline-strong"
                style={{ background: TEAM[team].color }}
              >
                <span className="text-xl font-bold">{SETUP.teamNames[team]}贏</span>
                <span className="text-xs text-ink/85">{team === "A" ? "發球方" : "接球方"}</span>
              </span>
            ))}
            <span className={`${PRIMARY} col-span-2 flex h-14 items-center justify-center text-lg`}>下一場</span>
            <span className={`${SECONDARY} col-span-2 flex h-11 items-center justify-center gap-2 text-sm`}>
              <Icons.ArrowCounterClockwise className="h-5 w-5" />
              撤銷：橘隊贏球
            </span>
          </div>
        </Sub>
      </div>
      <Sub
        title="橫向隊伍色大按鈕 SidePads（樣式快照）"
        src="components/score/PlayView.tsx SidePads"
        note="只在手機打橫（side:，高度 ≤ 500px）而且比賽進行中出現，取代直向的計分卡、報分、球場和贏球按鈕。整塊隊伍色就是「這隊贏這一球」按鈕（蓋滿的透明 button，上面的字不吃點擊），分數盡量大。隊名在左、球員在右，色塊內距 p-4。發球方到了賽末點（下一球贏就結束），隊名旁跳出 lime 小膠囊「賽末點」（badge-pop）。發球方底部 lime 膠囊寫「發球・哪一區・誰」，不另加外框；接球方底部留空（同高，兩邊分數對齊）。開局前接球方底部放小按鈕「點這裡改先發」，跟大按鈕是兄弟元素，不巢狀。報分膠囊壓在兩塊中縫，換發球時膠囊先淡出報分、淡入「換邊發球」約 1 秒再換回新的報分（只在記一球時，復原不顯示），膠囊寬度跟著顯示中的內容緩動；數字間的連接線是畫出來的短橫、垂直置中；數字一變就像數位時鐘那樣捲到新值（RollingNumber：舊數字滑出、新數字滑入，得分往上、復原往下，260ms；減少動態時直接換）。底下一排三顆 SECONDARY 等寬、h-14：復原（開局前是直接輸入比分）、左右交換、語音開關（開時 lime）。左右交換時兩塊隊伍色整塊滑到對方位置（useGlide，380ms；減少動態時直接換）。比完或中止後回到一般版面。"
      >
        <div className="relative grid h-56 grid-cols-2 gap-3 rounded-2xl bg-page p-3">
          {(["A", "B"] as const).map((team) => (
            <div key={team} className="flex flex-col rounded-3xl p-3 text-ink" style={{ background: TEAM[team].color }}>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold">{SETUP.teamNames[team]}</span>
                <span className="ml-auto text-sm font-medium text-ink/85">{SETUP.players[team].join(" · ")}</span>
              </div>
              <div className="flex flex-1 items-center justify-center text-7xl leading-none font-extrabold tabular-nums">{team === "A" ? 4 : 2}</div>
              <div className="flex h-9 items-center justify-center">
                {team === "A" && <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-on-accent">發球・右區・{SETUP.players.A[0]}</span>}
              </div>
            </div>
          ))}
          <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-baseline gap-2 rounded-full bg-page px-5 py-2 text-4xl leading-none font-extrabold tabular-nums ring-4 ring-page">
            4<span className="text-2xl text-ink-hint">–</span>2<span className="text-2xl text-ink-hint">–</span>
            <span className="text-accent">1</span>
          </div>
        </div>
      </Sub>
      <Sub title="ScoreBanner（樣式快照）" src="components/ui/ScoreBanner.tsx" note="課程計分章收起 panel 時，浮在球場下方。">
        <div className={`flex justify-center rounded-2xl py-8 ${COURT_BACKDROP}`}>
          <div className="flex items-start gap-3 rounded-3xl bg-glass px-5 pt-4 pb-3 ring-1 ring-hairline backdrop-blur-md md:gap-4 md:px-7 md:pt-5 md:pb-4">
            {[
              [4, "發球方", TEAM.A.color, false],
              [2, "接球方", TEAM.B.color, false],
              [1, "發球員", null, true],
            ].map(([n, cap, color, accent], i) => (
              <div key={i} className="flex items-start gap-3 md:gap-4">
                {i > 0 && <span className="pt-1 text-4xl leading-none font-bold text-ink-hint md:pt-2 md:text-5xl">–</span>}
                <div className="flex min-w-14 flex-col items-center md:min-w-20">
                  <span className={`text-5xl leading-none font-extrabold tabular-nums md:text-7xl ${accent ? "text-accent" : "text-ink"}`}>{n as number}</span>
                  <span className="mt-1.5 flex items-center gap-1 text-2xs font-medium text-ink-secondary md:text-xs">
                    {color && <span className="h-2 w-2 rounded-full" style={{ background: color as string }} />}
                    {cap as string}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Sub>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile                                                              */

const PHONE_SKY = "bg-[linear-gradient(to_top,#cfe3f4_0%,#6fa9e6_35%,#2a68c0_100%)]";

/** A stand-in for the 3D court behind the HUD, so the phone frames read as the real thing. */
function FakeCourt() {
  return (
    <div className={`absolute inset-0 ${PHONE_SKY}`}>
      <div className="absolute inset-x-[-20%] top-[42%] bottom-0 bg-[#2f7d55] [transform:perspective(500px)_rotateX(55deg)]">
        <div className="absolute inset-x-[30%] inset-y-[8%] bg-[#2358c2] ring-2 ring-white/90">
          <div className="absolute inset-x-0 top-[38%] bottom-[38%] bg-[#56a9ea]" />
          <div className="absolute inset-x-0 top-1/2 h-1 bg-slate-900" />
        </div>
      </div>
    </div>
  );
}

/** The phone's top bar: the service switcher (mark, name, chevron) on the left, language and ⋯ on the right. */
function PhoneTop({ top = 48 }: { top?: number }) {
  return (
    <div className="absolute inset-x-0 top-0 flex justify-between px-3" style={{ paddingTop: top }}>
      <div className="flex h-11 items-center gap-2 rounded-2xl bg-glass pr-2.5 pl-2.5 text-ink ring-1 ring-hairline backdrop-blur-md">
        <Logo className="h-7 w-7" />
        <span className="text-sm font-semibold">匹克坊</span>
        <Icons.ChevronDown className="h-4 w-4 text-ink-secondary" />
      </div>
      <div className="flex gap-1.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-glass text-ink ring-2 ring-hairline backdrop-blur-md">
          <Icons.Translate className="h-5 w-5" />
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-glass text-ink ring-2 ring-hairline backdrop-blur-md">
          <Icons.DotsThree className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

/** The sheet handle floats 8px above its card, on whatever is behind. */
function Handle() {
  return (
    <div className="flex shrink-0 justify-center pb-2">
      <span className="h-1 w-10 rounded-full bg-white/60" />
    </div>
  );
}

function LessonSheet({ stop }: { stop: "peek" | "half" | "full" }) {
  const height = stop === "peek" ? "auto" : stop === "half" ? 406 : 812 - 12 - 34 - 104;
  return (
    <div className="relative h-full">
      <FakeCourt />
      <PhoneTop />
      <div className="absolute inset-x-3 bottom-[34px] flex flex-col text-ink" style={{ height }}>
        <Handle />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-glass-sheet ring-1 ring-hairline backdrop-blur-md">
        <div className="px-1.5 pt-2 pb-1">
          <div className="flex items-center gap-1">
            <span className="flex h-11 w-11 items-center justify-center text-ink-body">
              <Icons.ChevronLeft className="h-5 w-5" />
            </span>
            <span className="flex flex-1 items-center justify-center gap-2 text-lg font-bold">
              發球 <Icons.ChevronDown className="h-4 w-4 text-ink-caption" />
            </span>
            <span className="flex h-11 w-11 items-center justify-center text-ink-body">
              <Icons.ChevronRight className="h-5 w-5" />
            </span>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-4 pt-1 pb-4">
          <div className="flex items-center gap-2">
            <IconButton label="上一步" icon={Icons.SkipBack} onClick={() => {}} />
            <IconButton label="播放" icon={Icons.Play} onClick={() => {}} primary />
            <IconButton label="下一步" icon={Icons.SkipForward} onClick={() => {}} />
            <span className="ml-auto flex h-11 items-center rounded-full bg-fill-strong px-4 text-sm font-medium">慢動作</span>
          </div>
          <div className="rounded-xl bg-accent/15 px-3 py-2 ring-2 ring-accent/50">
            <p className="text-sm font-semibold">1 · 發球員站在右區</p>
            <p className="mt-1 text-sm text-ink-body">比分是偶數，從右邊發球。</p>
          </div>
          {stop !== "peek" && (
            <>
              <DemoPicker demos={DEMOS} value="in" onChange={() => {}} />
              <ToneCard tone="ok" title="好球！" sub={null}>
                發球落在對角的發球區。
              </ToneCard>
              <div className="rounded-xl bg-fill px-3 py-2 text-sm">2 · 接球員回擊</div>
              <div className="rounded-xl bg-fill px-3 py-2 text-sm">3 · 第三拍</div>
            </>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}

function MenuSheetFrame() {
  // The other services moved to the switcher in the corner, so the menu starts with the lesson's own things.
  const rows = ["比賽模擬", "場景"];
  return (
    <div className="relative h-full">
      <FakeCourt />
      <PhoneTop />
      {/* The dim covers the whole screen, the top bar too: only the sheet stands above it. */}
      <div className="absolute inset-0 bg-scrim-sheet" />
      {/* A BottomSheet: everything fits, so it has no handle. The lesson sheet has stepped down under it. */}
      <div className="absolute inset-x-3 bottom-[34px] overflow-hidden rounded-2xl bg-slate-900 text-ink ring-1 ring-hairline">
        <div className="px-1.5 pt-3 pb-1">
          <div className="flex items-center gap-1 pl-2.5">
            <span className="flex-1 text-lg font-bold">更多選項</span>
            <span className="flex h-11 w-11 items-center justify-center text-ink-body">
              <Icons.X className="h-4 w-4" />
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-0.5 px-3 pb-3">
          {rows.map((r) => (
            <span key={r} className="flex h-11 items-center gap-3 rounded-xl px-3 text-base font-medium text-ink-body">
              <Icons.Play className="h-4 w-4 text-ink-caption" />
              {r}
            </span>
          ))}
          <div className="mx-2 my-1 h-px bg-fill-strong" />
          <span className="flex h-11 items-center justify-between px-3 text-base text-ink-body">
            擊球音效 <Switch on />
          </span>
          <div className="mx-2 my-1 h-px bg-fill-strong" />
          <div className="grid grid-cols-2 gap-1.5">
            {["重設學習進度", "操作說明", "更新日誌", "關於這裡"].map((t) => (
              <span key={t} className="flex h-11 items-center justify-center rounded-xl bg-fill text-base font-medium text-ink-body">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SideColumn() {
  return (
    <div className="relative h-full">
      <FakeCourt />
      <PhoneTop top={12} />
      {/* pt-below-brand: 12 edge + 44 switcher + 8 gap = 64px from the top. */}
      <div className="absolute top-16 bottom-3 left-3 flex w-[20rem] flex-col text-ink">
        <Handle />
        <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-glass-sheet ring-1 ring-hairline backdrop-blur-md">
        <div className="px-1.5 pt-2">
          <p className="pb-2 text-center text-lg font-bold">發球</p>
        </div>
        <div className="flex flex-col gap-3 px-4">
          <div className="flex items-center gap-2">
            <IconButton label="上一步" icon={Icons.SkipBack} onClick={() => {}} />
            <IconButton label="播放" icon={Icons.Play} onClick={() => {}} primary />
            <IconButton label="下一步" icon={Icons.SkipForward} onClick={() => {}} />
          </div>
          <ToneCard tone="fault" title="犯規" sub={null}>
            球落在廚房裡。
          </ToneCard>
        </div>
        </div>
      </div>
    </div>
  );
}

function MobileSection() {
  const scale = 0.42;
  return (
    <Section
      id="mobile"
      kicker="Patterns"
      title="Mobile patterns"
      intro="三種版型由 layoutOf() 決定，CSS variant 與它同步：md（寬且高 > 500px）、max-md、side（橫拿手機，高 ≤ 500px）。另外 pointer-coarse: 把觸控目標撐到 44px。"
    >
      <Sub title="版型 Layout model" src="lib/sheet.ts · app/globals.css">
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["sheet", "直拿手機", "寬 < 768", "課程是底部 sheet，三段停點 peek / half / full；章節清單在同一個 sheet 內換頁。左上服務切換鈕、右上語言與 ⋯，點開都是 BottomSheet。"],
            ["side", "橫拿手機", "橫向且高 ≤ 500", "課程是左側欄位，兩段：跟控制項一樣高／滿高。左上是服務切換鈕、右上語言與 ⋯；欄位從切換鈕下方開始（pt-below-brand）。"],
            ["desk", "桌機・平板", "寬 ≥ 768 且高 > 500", "左側 340px 面板，可收成只剩標題；左上服務切換鈕（打開時面板自動收起），頂列右側 ScenePicker、語言、⋯ 下拉，右下 ? 說明。"],
          ].map(([id, name, rule, desc]) => (
            <div key={id} className={`${PANEL} p-4`}>
              <p className="font-mono text-xs text-accent">{id}</p>
              <p className="mt-1 text-base font-semibold">{name}</p>
              <p className="text-xs text-ink-caption">{rule}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{desc}</p>
            </div>
          ))}
        </div>
      </Sub>
      <Sub title="課程 Sheet 三段停點（樣式快照）" src="components/ui/Hud.tsx SHEET_SIZE" note="peek = 只有控制項與當前一行（max-h-45dvh），half = 50dvh，full = 滿高。拖 handle 或點 handle 切換；放開吸附最近停點。">
        <div className="flex gap-6 overflow-x-auto pb-2">
          <Device w={375} h={812} scale={scale} label="peek">
            <LessonSheet stop="peek" />
          </Device>
          <Device w={375} h={812} scale={scale} label="half">
            <LessonSheet stop="half" />
          </Device>
          <Device w={375} h={812} scale={scale} label="full">
            <LessonSheet stop="full" />
          </Device>
          <Device w={375} h={812} scale={scale} label="⋯ 選單（BottomSheet）">
            <MenuSheetFrame />
          </Device>
        </div>
      </Sub>
      <Sub title="橫拿手機 side" note="課程欄位寬 min(20rem, 46vw)，貼左下，頂端讓出左上角的服務切換鈕（pt-below-brand）。">
        <div className="overflow-x-auto pb-2">
          <Device w={812} h={375} scale={0.55} label="side · column">
            <SideColumn />
          </Device>
        </div>
      </Sub>
      <Sub title="手機守則">
        <ul className="grid gap-2 text-sm text-ink-secondary md:grid-cols-2">
          {[
            "觸控目標最小 44px（h-11），pointer-coarse: 自動放大桌機的 h-9 / h-10。",
            "常用動作放在下方拇指區：sheet、BottomSheet、計分器贏球按鈕。",
            "安全區：HUD 用 pt-edge / pb-edge / px-edge，/game 用 env(safe-area-inset-*)。",
            "sheet 拖曳超過 8px 才算拖，避免誤觸；放開後吞掉那一下 click。",
            "Sheet handle 浮在卡片上方 8px，不放在卡片裡。課程 sheet 一定有（用來拉 peek／half／full）；BottomSheet 只有內容放不下、需要捲動時才出現，標題列一樣可以往下拉關閉。",
            "左上角一律是服務切換鈕（標誌＋名稱＋chevron），手機點開是 BottomSheet；3D 教學、文章、計分器、手指匹克都在這裡切換，不再放進 ⋯ 選單。",
            "Sheet 換內容：舊內容淡出 110ms → 尺寸動畫 340ms → 新內容淡入 200ms。",
            "一次只有一張 sheet：新的 sheet 上來，底下那張（課程 sheet 也算）滑到畫面外等著、狀態不變；上面那張關掉，底下那張晚 100ms 再滑回來。選單裡會開另一張 sheet 的項目（opens）不關選單，關掉後回到選單。共用的 useStackedSheet 管這疊 sheet，Modal、BottomSheet 都已接上。",
            "浮層的遮罩一律蓋滿整個畫面，頂列、安全區都在遮罩底下，遮罩之上只有 sheet 或 dialog 本身。手機 sheet 用 bg-scrim-sheet：上半 scrim 50%，往下到底部漸深成 scrim-deep 88%；桌機置中的 dialog 用 scrim＋模糊。不做讓某些元素留在遮罩之上的例外。",
            "觸控時關掉文字選取與長按選單（select-none、-webkit-touch-callout:none）。",
            "浮層打開時不搶焦點：觸控或點擊打開的 dialog／sheet，焦點交還頁面（showDialog），只有用鍵盤打開才把焦點放進去。dialog 本身是容器，不畫焦點框、不閃點擊灰底（globals.css），Safari 和加到主畫面的 App 才不會整張 sheet 被框起來；焦點框只出現在裡面的按鈕和列上。",
          ].map((t) => (
            <li key={t} className="flex gap-2.5">
              <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {t}
            </li>
          ))}
        </ul>
      </Sub>
    </Section>
  );
}

function RoutesSection() {
  return (
    <Section id="routes" kicker="Patterns" title="實際頁面" intro="iframe 直接開真的路由（點一下才載入，避免同時跑多個 WebGL）。注意：首頁會寫入同一個 localStorage（語言、進度）。">
      <div className="flex gap-6 overflow-x-auto pb-2">
        <RoutePreview src="/?ch=serve" w={375} h={812} scale={0.5} label="課程 · 發球" />
        <RoutePreview src="/?ch=score" w={375} h={812} scale={0.5} label="課程 · 計分" />
        <RoutePreview src="/score" w={375} h={812} scale={0.5} label="/score 計分器" />
        <RoutePreview src="/game" w={375} h={812} scale={0.5} label="/game 手指匹克" />
        <RoutePreview src="/rules" w={375} h={812} scale={0.5} label="/rules 規則速查" />
      </div>
      <div className="flex gap-6 overflow-x-auto pb-2">
        <RoutePreview src="/?ch=kitchen" w={812} h={375} scale={0.6} label="橫拿 · 廚房" />
        <RoutePreview src="/?ch=tour" w={1280} h={800} scale={0.42} label="桌機 · 場地導覽" />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Scenes & characters                                                 */

function SceneSection() {
  return (
    <Section id="scenes" kicker="World" title="場景" intro="每個場景是一組資料：天空三段漸層、主光、霧、球場配色、圍欄、後製調色。以下全部直接讀 lib/scenes.ts。">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {SCENE_LIST.map((s) => {
          const sky = s.sky.kind === "gradient" ? s.sky : null;
          const night = (sky?.stars ?? 0) > 0 || !!s.post.bloom;
          return (
            <article key={s.id} className={`${PANEL} overflow-hidden`}>
              <div
                className="relative h-36"
                style={{
                  background: sky
                    ? `linear-gradient(to top, ${sky.horizon} 0%, ${sky.mid} ${sky.midAt * 100}%, ${sky.top} 100%)`
                    : "linear-gradient(to top,#cfe3f4,#2a68c0)",
                }}
              >
                {sky?.glow && <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 70% 85%, ${sky.glow.color}aa 0%, transparent 55%)` }} />}
                <CourtTop theme={s.court} className="absolute bottom-3 left-1/2 w-44 -translate-x-1/2 drop-shadow-lg" />
                <span className="absolute top-3 left-3 rounded-full bg-glass px-2.5 py-1 text-2xs font-semibold ring-1 ring-hairline backdrop-blur-md">{night ? "夜景" : "白天"}</span>
              </div>
              <div className="flex flex-col gap-3 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold">
                    {s.name.zh}
                    <span className="ml-2 text-xs font-normal text-ink-caption">{s.name.en}</span>
                  </h3>
                  <span className="font-mono text-2xs text-ink-hint">{s.id}</span>
                </div>
                <Chips
                  label="天空"
                  colors={sky ? [sky.top, sky.mid, sky.horizon, ...(sky.glow ? [sky.glow.color] : [])] : []}
                />
                <Chips label="光・霧" colors={[s.light.color, s.fog.color, ...(s.fill ? [s.fill.sky, s.fill.ground] : [])]} />
                <Chips label="球場" colors={[s.court.surround, s.court.court, s.court.kitchen, s.court.line, ...(s.court.fence !== "none" ? [s.court.fenceColor] : [])]} />
                <Chips label="調色" colors={[s.post.grade.shadows, s.post.grade.highlights]} />
                <dl className="grid grid-cols-3 gap-2 text-center">
                  {[
                    ["主光", s.light.intensity.toFixed(1)],
                    ["曝光", s.post.exposure.toFixed(2)],
                    ["bloom", s.post.bloom ? s.post.bloom.intensity.toFixed(2) : "—"],
                    ["圍欄", s.court.fence],
                    ["粗糙", s.court.roughness.toFixed(2)],
                    ["暗角", s.post.vignette.toFixed(2)],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-fill py-1.5">
                      <dt className="text-3xs text-ink-hint">{k}</dt>
                      <dd className="font-mono text-xs text-ink-body">{v}</dd>
                    </div>
                  ))}
                </dl>
                <a href={`/?scene=${s.id}&ch=tour`} target="_blank" rel="noreferrer" className={`${SECONDARY} flex h-10 items-center justify-center gap-2 text-sm`}>
                  <Icons.MapPin className="h-4 w-4" /> 在 3D 開啟
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <Sub title="起始畫質 Quality" src="lib/quality.ts">
        <p className="text-sm text-ink-body">
          每台裝置都從 <Code>medium</Code> 起跑（弱 GPU、記憶體 ≤2 GB 或 ≤2 核心從 <Code>low</Code>），影格率持續偏低再往下降一級，不會自動往上升。<Code>high</Code> 只留給 <Code>?quality=high</Code> 測試：桌機開 high 只有 35–40 fps，幾秒後被降級時每個 shader 重編，畫面會卡一下。
        </p>
      </Sub>
    </Section>
  );
}

function Chips({ label, colors }: { label: string; colors: string[] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-8 shrink-0 text-2xs text-ink-hint">{label}</span>
      <div className="flex flex-1 gap-1">
        {colors.map((c, i) => (
          <span key={i} title={c} className="h-6 flex-1 rounded-md ring-1 ring-hairline" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

const POSES: { value: PoseId; label: string }[] = [
  { value: "idle", label: "待機" },
  { value: "serve", label: "發球" },
  { value: "drive", label: "抽球" },
  { value: "dink", label: "小球" },
  { value: "volley", label: "截擊" },
  { value: "smash", label: "殺球" },
];

function CharacterSection() {
  const [pose, setPose] = useState<PoseId>("idle");
  const [wing, setWing] = useState<"fore" | "back">("fore");
  const ids = ["A", "B", "C", "D"] as const;
  return (
    <Section id="characters" kicker="World" title="人物" intro="四位球員共用一副積木身體（BlockRig），只換配色、背號和配件（帽子、頭帶、包頭）；球衣、短褲、拍面的花紋在 components/scene/rig/kit.ts 畫出來。動作由 lib/motion.ts 依擊球種類生成；下方是真的 3D rig，可拖曳轉動。">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ids.map((id) => {
          const l = LOOKS[id];
          const team = id === "A" || id === "B" ? "A" : "B";
          return (
            <div key={id} className={`${PANEL} flex gap-3 p-3`}>
              <svg viewBox="0 0 40 80" className="h-24 w-12 shrink-0" aria-hidden>
                <rect x="12" y="66" width="6" height="12" rx="2" fill="#f3f3f0" />
                <rect x="22" y="66" width="6" height="12" rx="2" fill="#f3f3f0" />
                <rect x="12" y="46" width="6" height="22" rx="3" fill={l.skin} />
                <rect x="22" y="46" width="6" height="22" rx="3" fill={l.skin} />
                <rect x="10" y="40" width="20" height="10" rx="3" fill={l.shorts} />
                <rect x="9" y="20" width="22" height="22" rx="6" fill={l.shirt} />
                <rect x="4" y="22" width="5" height="18" rx="2.5" fill={l.skin} />
                <rect x="31" y="22" width="5" height="18" rx="2.5" fill={l.skin} />
                <rect x="31" y="36" width="8" height="11" rx="3" fill={l.paddle} />
                <circle cx="20" cy="12" r="8" fill={l.skin} />
                <path d="M12 11a8 8 0 0 1 16 0z" fill={l.hair} />
                {l.cap && <path d="M11.5 10a8.5 8.5 0 0 1 17 0h3v1.5h-20z" fill={l.cap} />}
              </svg>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: TEAM[team].color }} />
                  {id} · {TEAM[team].name.zh}
                </p>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {(["shirt", "shorts", "skin", "hair", "cap", "paddle"] as const).map((k) => (
                    <span key={k} className="flex flex-col items-center gap-0.5">
                      <span className="h-5 w-full rounded ring-1 ring-hairline" style={{ background: l[k] ?? "transparent" }} />
                      <span className="text-[9px] text-ink-hint">{l[k] ? k : `${k}: —`}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xl">
          <Segmented value={pose} onChange={setPose} options={POSES} />
        </div>
        <div className="w-40">
          <Segmented
            value={wing}
            onChange={setWing}
            options={[
              { value: "fore", label: "正手" },
              { value: "back", label: "反手" },
            ]}
          />
        </div>
      </div>
      <div className="h-[420px] overflow-hidden rounded-2xl ring-1 ring-hairline">
        <Characters3D pose={pose} wing={wing} />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Audit                                                               */

type Finding = { title: string; where: string; fix: string; demo: ReactNode };

const FIXED = [
  "主按鈕統一用 primitives 的 PRIMARY（計分器、練習題、說明、發球、手指匹克）",
  "lime 上的字一律 text-on-accent",
  "光暈與 3D／成績卡的亮綠改用 lime-300（lib/tokens.ts COLOR.accent）",
  "品牌字一律 font-brand",
  "犯規色 rose → red-300",
  "浮在畫面上的圓鈕統一 GLASS_BUTTON",
  "所有 ✕ 改用 CloseButton（44px、無底色）",
  "全站 lime focus ring（globals.css :focus-visible）",
  "所有選單改用 Menu／MenuItem：桌機下拉、手機 BottomSheet，Esc 與點外面關閉一致",
  "所有 Modal 改用 size＋DialogHeader＋DialogActions；手機一律是 sheet、按鈕平均寬度",
  "浮層都有退場動畫；整頁浮層改用 FullScreenDialog（球友、成績卡）",
  "能按、能輸入的外框統一 2px（OUTLINE／OUTLINE_PICKED／FIELD），容器維持 1px",
];

const FINDINGS: Finding[] = [
  {
    title: "/rules 是唯一的淺色頁",
    where: "bg-slate-100、BUTTON h-10、深色主按鈕 slate-900（為了列印）",
    fix: "列印用途合理；螢幕版可考慮跟著深色主題，只在 print: 轉白。",
    demo: (
      <div className="flex gap-2 rounded-xl bg-slate-100 p-2">
        <span className="flex h-10 items-center rounded-full bg-slate-900 px-4 text-sm font-semibold text-ink">← 回到 3D 球場</span>
        <span className="flex h-10 items-center rounded-full bg-accent px-4 text-sm font-semibold text-on-accent">下載圖片</span>
      </div>
    ),
  },
  {
    title: "Hud 內部元件沒有匯出",
    where: "ChapterTabs、ProgressBar、ChapterNav、ScoreBanner Digit 都在檔案內部",
    fix: "抽到 components/ui/ 匯出，本頁就能改成真實元件、不會漂移。",
    demo: <Code>components/ui/Hud.tsx</Code>,
  },
  {
    title: "「失誤」和「犯規」兩種說法並存",
    where: "品牌用詞定「失誤」，但課程、詞彙表、練習題也用「犯規」（例如腳步犯規、截擊踩到廚房）",
    fix: "建議分開用：打壞了叫失誤，違反規則叫犯規，再改品牌用詞。",
    demo: <Code>lib/glossary.ts · Fault＝失誤（犯規）</Code>,
  },
];

function AuditSection() {
  return (
    <Section id="audit" kicker="Review" title="一致性檢查" intro={`已修正 ${FIXED.length} 處；剩 ${FINDINGS.length} 處待決定。「藍隊」維持現名（已決定）。`}>
      <ul className={`${PANEL} grid gap-2 p-4 md:grid-cols-2`}>
        {FIXED.map((t) => (
          <li key={t} className="flex gap-2 text-sm text-ink-body">
            <Icons.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            {t}
          </li>
        ))}
      </ul>
      <div className="grid gap-3 lg:grid-cols-2">
        {FINDINGS.map((f, i) => (
          <article key={f.title} className={`${PANEL} flex flex-col gap-3 p-4`}>
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fault/15 text-xs font-bold text-fault-soft ring-1 ring-fault/40 tabular-nums">{i + 1}</span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">{f.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-caption">{f.where}</p>
              </div>
            </div>
            <div className="rounded-xl bg-scrim p-3 ring-1 ring-fill">{f.demo}</div>
            <p className="flex gap-1.5 text-xs text-accent-soft">
              <Icons.Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {f.fix}
            </p>
          </article>
        ))}
      </div>
      <p className="text-xs text-ink-hint">Logo 孔洞資料：{LOGO_HOLES.length} 個孔（1 中心＋6 內圈＋6 外圈）。</p>
    </Section>
  );
}
