"use client";

import Link from "next/link";
import { SCENARIOS, SCENARIO_BY_ID } from "@/lib/matchScenarios";
import {
  callOf,
  otherTeam,
  playerName,
  receiverOf,
  serverOnRight,
  WIN_AT,
  WIN_BY,
  type Game,
} from "@/lib/scoring";
import { canContinue, useApp, type MatchLogEntry, type ScoreMode } from "@/lib/store";
import type { Bilingual, Lang } from "@/lib/zones";
import { TEAM } from "@/lib/teams";
import { MORE, More, Segmented } from "./shared";
import { ClipboardText, SkipForward } from "./icons";
import { ICON, IconButton } from "./Transport";
import { isChinese, tr, zhText } from "@/lib/i18n";
import { useLang } from "../useLang";

export { TEAM } from "@/lib/teams";

const COPY = {
  sim: { zh: "模擬比賽", en: "Watch a game" },
  manual: { zh: "自己決定", en: "You decide" },
  manualHint: {
    zh: "按下面的按鈕決定誰贏這一球，球員會把這一球打出來。",
    en: "Choose who wins each rally below, and the players will play it out.",
  },
  call: { zh: "發球前報分", en: "Score call before the serve" },
  final: { zh: "最後比數", en: "Final score" },
  servingScore: { zh: "發球方", en: "Serving" },
  receivingScore: { zh: "接球方", en: "Receiving" },
  serverNo: { zh: "發球員", en: "Server" },
  serving: { zh: "發球", en: "Serving" },
  who: { zh: "誰贏這一球？", en: "Who wins this rally?" },
  wins: { zh: "{team}贏", en: "{team} wins" },
  asServing: { zh: "發球方", en: "serving team" },
  asReceiving: { zh: "接球方", en: "receiving team" },
  play: { zh: "播放", en: "Play" },
  pause: { zh: "暫停", en: "Pause" },
  next: { zh: "下一球", en: "Next rally" },
  restart: { zh: "重新開始", en: "Start over" },
  slow: { zh: "慢動作", en: "Slow motion" },
  undo: { zh: "上一步", en: "Undo" },
  newGame: { zh: "新的一局", en: "New game" },
  done: { zh: "這個情境播完了。換一個情境，或按重新開始再看一次。", en: "That is the whole situation. Pick another, or start over to watch it again." },
  log: { zh: "比賽紀錄", en: "Rally by rally" },
  rules: { zh: "計分重點", en: "Scoring at a glance" },
  scoreboard: { zh: "去球場打球？用計分器記一場", en: "Playing for real? Keep score with the scoreboard" },
} satisfies Record<string, Bilingual>;

const RULES: Bilingual[] = [
  { zh: "只有發球方贏球才得分。接球方贏球，只是把發球權搶過來。", en: "Only the serving team scores. When the receiving team wins a rally, it only takes away a serve." },
  { zh: `先到 ${WIN_AT} 分而且領先 ${WIN_BY} 分的隊伍獲勝。`, en: `The first team to ${WIN_AT} points with a ${WIN_BY}-point lead wins.` },
  { zh: "報分順序：發球方得分、接球方得分、第幾發球員。", en: "Call the score in this order: serving team, receiving team, server number." },
  {
    zh: "每次拿到發球權，由站在右邊的人先發（1 號），輸了換隊友（2 號），再輸才換邊。",
    en: "Each time a team gets the serve, the player on the right serves first (server 1). When that server loses, the partner serves (server 2). When both have lost, the serve goes over.",
  },
  { zh: "發球方得分後，兩個人左右交換位置。接球方永遠不換位置。", en: "After scoring, the serving partners swap courts. The receiving team never swaps." },
  {
    zh: "例外：開局的隊伍只有一位發球員，所以從「0–0–2」開始。",
    en: "The exception: the team that serves first in a game gets only one server, so the game starts at 0–0–2.",
  },
  {
    zh: "自己隊的分數是偶數時，開局的發球員會站在右邊；奇數時在左邊。",
    en: "When your team's score is even, your starting server is in the right-hand court; when it is odd, the left.",
  },
];

export type Said = { title: string; desc: string; tone: "ok" | "fault" | "plain" };

const callText = (g: Game) => callOf(g).join("–");

/** What the last rally did to the score, in words. */
export function explain(g: Game, lang: Lang): Said {
  const said = explainIn(g, lang);
  return { ...said, title: zhText(lang, said.title), desc: zhText(lang, said.desc) };
}

/** The Chinese is written here in Traditional and converted for Simplified; other languages get the English. */
function explainIn(g: Game, lang: Lang): Said {
  const e = g.event;
  const zh = isChinese(lang);
  const server = playerName(g.serving, g.server);
  const serving = tr(TEAM[g.serving].name, lang);
  switch (e.kind) {
    case "start":
      return {
        tone: "plain",
        title: zh ? "開局：0–0–2" : "The game starts at 0–0–2",
        desc: zh
          ? `${serving}先發球，由站在右邊的 ${server} 發。開局的發球方只有一位發球員，所以從 2 號開始：輸掉這一球就直接換對方發球。`
          : `${serving} serves first, with ${server} in the right-hand court. The first serving team gets only one server, so it starts on server 2: lose this rally and the serve goes straight to the other team.`,
      };
    case "setup":
      return {
        tone: "plain",
        title: zh ? `比數 ${callText(g)}` : `The score is ${callText(g)}`,
        desc: zh
          ? `${serving}剛拿回發球權，由站在右邊的 ${server} 當 1 號發球員。`
          : `${serving} has just won the serve back, so ${server}, in the right-hand court, is server 1.`,
      };
    case "point": {
      const side = serverOnRight(g) ? (zh ? "右" : "right") : zh ? "左" : "left";
      const mine = g.score[e.team];
      const theirs = g.score[otherTeam(e.team)];
      const notYet =
        mine >= WIN_AT
          ? zh
            ? ` 已經 ${mine} 分，但只領先 ${mine - theirs} 分，還不算贏。`
            : ` That makes ${mine}, but the lead is only ${mine - theirs}, so the game goes on.`
          : "";
      return {
        tone: "ok",
        title: zh ? `${serving}得 1 分` : `${serving} scores a point`,
        desc:
          (zh
            ? `發球方贏球才有分。${server} 繼續發球，但要和隊友左右交換位置，這次從${side}邊發。`
            : `The serving team won the rally, so it scores. ${server} keeps serving but swaps courts with the partner, and now serves from the ${side}.`) + notYet,
      };
    }
    case "secondServer":
      return {
        tone: "fault",
        title: zh ? "沒有人得分，換 2 號發球" : "No point: second server",
        desc: zh
          ? `發球方輸了這一球，但${serving}還有一次機會。換隊友 ${server} 發球，兩個人都不換位置。`
          : `The serving team lost the rally, but ${serving} still has one server left. The partner, ${server}, serves next, and nobody changes courts.`,
      };
    case "sideOut":
      return {
        tone: "fault",
        title: zh ? `換發球：輪到${serving}` : `Side out: ${serving} serves`,
        desc: zh
          ? `${e.opening ? "開局只有一位發球員" : "2 號發球員也輸了"}，所以發球權換給${serving}，沒有人得分。站在右邊的 ${server} 是 1 號發球員。`
          : `${e.opening ? "The first serving team had only one server" : "The second server lost too"}, so the serve goes to ${serving} and nobody scores. ${server}, in the right-hand court, is server 1.`,
      };
    case "win":
      return {
        tone: "ok",
        title: zh ? `${TEAM[e.team].name.zh}獲勝` : `${TEAM[e.team].name.en} wins the game`,
        desc: zh
          ? `先到 ${WIN_AT} 分而且領先 ${WIN_BY} 分。最後比數 ${g.score[e.team]}–${g.score[otherTeam(e.team)]}。`
          : `First to ${WIN_AT} with a ${WIN_BY}-point lead. Final score ${g.score[e.team]}–${g.score[otherTeam(e.team)]}.`,
      };
  }
}

/** How a rally was won, in words. */
function rallyLine(entry: MatchLogEntry, lang: Lang): string {
  const { kind, by, serve, shots, smash } = entry.ending;
  const team = tr(TEAM[entry.winner].name, lang);
  if (isChinese(lang)) {
    const how =
      kind === "net"
        ? serve
          ? `${by} 發球掛網`
          : `${by} 把球打到網上`
        : kind === "out"
          ? serve
            ? `${by} 發球出界`
            : `${by} 的球打出界`
          : serve
            ? `${by} 發球直接得分，對手沒碰到`
            : smash
              ? `對手把球挑高，${by} 高壓殺球得分`
              : `${by} 打出致勝球，對手沒接到`;
    return zhText(lang, `${shots > 1 ? `來回 ${shots} 拍，` : ""}${how}，${team}贏這一球。`);
  }
  const how =
    kind === "net"
      ? serve
        ? `${by} serves into the net`
        : `${by} hits the ball into the net`
      : kind === "out"
        ? serve
          ? `${by}'s serve lands out`
          : `${by}'s shot lands out`
        : serve
          ? `${by} serves an ace`
          : smash
            ? `the ball pops up and ${by} smashes it away`
            : `${by} hits a winner`;
  return `${shots > 1 ? `After ${shots} shots, ` : ""}${how}. ${team} wins the rally.`;
}

/** Who is about to serve to whom, said while the rally plays. */
function serveLine(g: Game, n: number, lang: Lang): Said {
  const server = playerName(g.serving, g.server);
  const receiver = playerName(otherTeam(g.serving), receiverOf(g));
  const right = serverOnRight(g);
  return isChinese(lang)
    ? {
        tone: "plain",
        title: zhText(lang, `第 ${n} 球：${server} 發球`),
        desc: zhText(lang, `${server} 從${right ? "右" : "左"}邊發給對角的 ${receiver}。發球前先報分：${callText(g)}。`),
      }
    : {
        tone: "plain",
        title: `Rally ${n}: ${server} serves`,
        desc: `${server} serves from the ${right ? "right" : "left"} court to ${receiver}, diagonally across. First the score is called: ${callText(g)}.`,
      };
}

const TONE_CLASS = {
  ok: "bg-lime-300/15 ring-lime-300/40",
  fault: "bg-amber-300/15 ring-amber-300/40",
  plain: "bg-white/5 ring-white/10",
};

export function ScoreCall({ game }: { game: Game }) {
  const lang = useLang();
  const won = game.winner;
  const call = won ? [game.score[won], game.score[otherTeam(won)]] : callOf(game);
  const captions = won
    ? [TEAM[won].name, TEAM[otherTeam(won)].name]
    : [COPY.servingScore, COPY.receivingScore, COPY.serverNo];
  return (
    <div className="rounded-xl bg-white/5 p-2 ring-1 ring-white/10 md:p-3">
      <p className="text-xs font-medium text-slate-400">{tr(won ? COPY.final : COPY.call, lang)}</p>
      <div className="flex items-start justify-center gap-2 md:mt-1">
        {call.map((n, i) => (
          <div key={i} className="flex items-start gap-2">
            {i > 0 && <span className="text-3xl font-bold text-slate-500 md:pt-1">–</span>}
            <div className="flex w-16 flex-col items-center">
              <span className={`text-4xl font-bold leading-none tabular-nums md:text-5xl ${i === 2 ? "text-lime-300" : "text-white"}`}>{n}</span>
              <span className="mt-1 text-center text-[11px] leading-tight text-slate-400">{tr(captions[i], lang)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Scoreboard({ game }: { game: Game }) {
  const lang = useLang();
  return (
    <div className="hidden grid-cols-2 gap-2 md:grid">
      {(["A", "B"] as const).map((team) => {
        const serving = game.serving === team && !game.winner;
        return (
          <div key={team} className={`rounded-xl p-2.5 ring-1 ${serving ? "bg-white/10 ring-lime-300/60" : "bg-white/5 ring-white/10"}`}>
            <div className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: TEAM[team].color }} />
              <span className="text-sm font-semibold text-white">{tr(TEAM[team].name, lang)}</span>
              {serving && <span className="ml-auto rounded-full bg-lime-300 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">{tr(COPY.serving, lang)}</span>}
            </div>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="text-xs text-slate-400">
                {playerName(team, 0)} · {playerName(team, 1)}
              </span>
              <span className="text-2xl font-bold tabular-nums text-white">{game.score[team]}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The commentary: who serves while a rally plays, then how it was won and what that did to the score. */
function Commentary() {
  const lang = useLang();
  const game = useApp((s) => s.game);
  const phase = useApp((s) => s.matchPhase);
  const log = useApp((s) => s.matchLog);
  const mode = useApp((s) => s.scoreMode);
  const finished = useApp((s) => !canContinue(s));
  const last = log[log.length - 1];
  let said: Said;
  if (phase === "playing") said = serveLine(game, log.length + 1, lang);
  else if (last) {
    const effect = explain(last.after, lang);
    said = { ...effect, desc: `${rallyLine(last, lang)} ${effect.desc}` };
  } else said = explain(game, lang);
  return (
    <div className={`rounded-xl p-3 ring-1 ${TONE_CLASS[said.tone]}`} aria-live="polite">
      <p className="text-base font-bold leading-snug text-white">{said.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate-100">{said.desc}</p>
      {mode === "manual" && !last && phase !== "playing" && <p className="mt-1.5 text-sm text-slate-300">{tr(COPY.manualHint, lang)}</p>}
      {mode === "sim" && finished && !game.winner && <p className="mt-1.5 text-sm text-slate-300">{tr(COPY.done, lang)}</p>}
    </div>
  );
}

function SimControls() {
  const lang = useLang();
  // Once the scenario has nothing left to play, the button offers to play it again.
  const playing = useApp((s) => s.playing && (canContinue(s) || s.matchPhase === "playing"));
  const slow = useApp((s) => s.slow);
  const toggleMatchPlay = useApp((s) => s.toggleMatchPlay);
  const skipRally = useApp((s) => s.skipRally);
  const restartMatch = useApp((s) => s.restartMatch);
  const toggleSlow = useApp((s) => s.toggleSlow);
  return (
    <div className="flex items-center gap-2">
      <IconButton label={tr(COPY.restart, lang)} icon={ICON.restart} onClick={restartMatch} />
      <IconButton label={tr(playing ? COPY.pause : COPY.play, lang)} icon={playing ? ICON.pause : ICON.play} onClick={toggleMatchPlay} primary />
      <IconButton label={tr(COPY.next, lang)} icon={ICON.next} onClick={skipRally} />
      <button
        type="button"
        onClick={toggleSlow}
        aria-pressed={slow}
        className={`ml-auto h-11 rounded-full px-4 text-sm font-medium transition ${
          slow ? "bg-lime-300 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {tr(COPY.slow, lang)}
      </button>
    </div>
  );
}

function ScenarioPicker() {
  const lang = useLang();
  const scenarioId = useApp((s) => s.scenarioId);
  const setScenario = useApp((s) => s.setScenario);
  return (
    <>
      <ul className="flex shrink-0 flex-wrap gap-1.5">
        {SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          return (
            <li key={sc.id}>
              <button
                type="button"
                onClick={() => setScenario(sc.id)}
                aria-pressed={active}
                className={`h-9 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition pointer-coarse:h-11 pointer-coarse:px-3.5 ${
                  active ? "bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {tr(sc.label, lang)}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-sm leading-relaxed text-slate-300">{tr(SCENARIO_BY_ID[scenarioId].blurb, lang)}</p>
    </>
  );
}

function ManualControls({ game }: { game: Game }) {
  const lang = useLang();
  const busy = useApp((s) => s.matchPhase === "playing");
  const canUndo = useApp((s) => s.gameHistory.length > 0 && s.matchPhase !== "playing");
  const startRally = useApp((s) => s.startRally);
  const skipRally = useApp((s) => s.skipRally);
  const undoRally = useApp((s) => s.undoRally);
  const restartMatch = useApp((s) => s.restartMatch);
  const small = "h-10 flex-1 rounded-full px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:h-11";
  return (
    <>
      {!game.winner && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-400">{tr(COPY.who, lang)}</p>
          <div className="grid grid-cols-2 gap-2">
            {(["A", "B"] as const).map((team) => (
              <button
                key={team}
                type="button"
                onClick={() => startRally(team)}
                disabled={busy}
                className="flex min-h-12 flex-col items-center justify-center rounded-xl px-2 py-1.5 text-white ring-1 ring-white/20 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                style={{ background: TEAM[team].color }}
              >
                <span className="text-base font-bold leading-tight">{tr(COPY.wins, lang).replace("{team}", tr(TEAM[team].name, lang))}</span>
                <span className="text-xs text-white/85">{tr(game.serving === team ? COPY.asServing : COPY.asReceiving, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        {busy ? (
          <button type="button" onClick={skipRally} className={`${small} inline-flex items-center justify-center gap-1.5 bg-white/10 text-white hover:bg-white/20`}>
            {tr(COPY.next, lang)}
            <SkipForward className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" onClick={undoRally} disabled={!canUndo} className={`${small} bg-white/10 text-white hover:bg-white/20`}>
            {tr(COPY.undo, lang)}
          </button>
        )}
        <button
          type="button"
          onClick={restartMatch}
          className={`${small} ${game.winner ? "bg-lime-300 font-semibold text-slate-950 hover:bg-lime-200" : "bg-white/10 text-white hover:bg-white/20"}`}
        >
          {tr(COPY.newGame, lang)}
        </button>
      </div>
    </>
  );
}

/** Every rally so far, newest first, with the score it left. */
function MatchLog() {
  const lang = useLang();
  const log = useApp((s) => s.matchLog);
  if (log.length === 0) return null;
  return (
    <details className={`border-t border-white/10 pt-3 pointer-coarse:pt-0 ${MORE}`}>
      <summary className="cursor-pointer text-sm font-semibold text-white pointer-coarse:py-3">
        {tr(COPY.log, lang)} <span className="font-normal text-slate-400">({log.length})</span>
      </summary>
      <ol className="mt-2 flex flex-col gap-1">
        {log
          .map((entry, i) => ({ entry, n: i + 1 }))
          .reverse()
          .map(({ entry, n }) => (
            <li key={n} className="flex items-baseline gap-2 rounded-lg bg-white/5 px-2.5 py-1.5 text-sm">
              <span className="w-5 shrink-0 text-xs tabular-nums text-slate-500">{n}</span>
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: TEAM[entry.winner].color }} />
              <span className="min-w-0 flex-1 text-slate-200">{explain(entry.after, lang).title}</span>
              <span className="shrink-0 font-semibold tabular-nums text-white">
                {entry.after.winner
                  ? `${entry.after.score[entry.after.winner]}–${entry.after.score[otherTeam(entry.after.winner)]}`
                  : callText(entry.after)}
              </span>
            </li>
          ))}
      </ol>
    </details>
  );
}

export function ScorePanel() {
  const lang = useLang();
  const mode = useApp((s) => s.scoreMode);
  const game = useApp((s) => s.game);
  const setScoreMode = useApp((s) => s.setScoreMode);
  return (
    <>
      {/* On a phone the mode and the situation wait until the sheet is pulled up; the score and the controls lead. */}
      <More>
        <Segmented<ScoreMode>
          value={mode}
          onChange={setScoreMode}
          options={[
            { value: "sim", label: tr(COPY.sim, lang) },
            { value: "manual", label: tr(COPY.manual, lang) },
          ]}
        />
        {mode === "sim" && <ScenarioPicker />}
      </More>
      <ScoreCall game={game} />
      {mode === "sim" ? <SimControls /> : <ManualControls game={game} />}
      <Commentary />
      <Scoreboard game={game} />
      <MatchLog />
      <details className={`border-t border-white/10 pt-3 pointer-coarse:pt-0 ${MORE}`}>
        <summary className="cursor-pointer text-sm font-semibold text-white pointer-coarse:py-3">{tr(COPY.rules, lang)}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200">
          {RULES.map((r) => (
            <li key={r.en}>{tr(r, lang)}</li>
          ))}
        </ul>
      </details>
      {/* The lesson's call, on a real court: the scoreboard keeps it for you, rally by rally. */}
      <Link
        href="/score"
        className={`flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20 active:scale-[0.98] ${MORE}`}
      >
        <ClipboardText className="h-5 w-5 shrink-0 text-lime-300" />
        {tr(COPY.scoreboard, lang)}
      </Link>
    </>
  );
}
