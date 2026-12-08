"use client";

import { callOf, otherTeam, playerName, serverOnRight, WIN_AT, WIN_BY, type Game, type Team } from "@/lib/scoring";
import { useApp } from "@/lib/store";
import type { Bilingual, Lang } from "@/lib/zones";

export const TEAM: Record<Team, { name: Bilingual; color: string }> = {
  A: { name: { zh: "橘隊", en: "Orange" }, color: "#f0673a" },
  B: { name: { zh: "藍隊", en: "Blue" }, color: "#1f9aa6" },
};

const COPY = {
  intro: {
    zh: "雙打用「發球得分制」：只有發球方贏球才得分。按下面的按鈕決定誰贏這一球，看比分、發球員和站位怎麼變。",
    en: "Doubles uses side-out scoring: only the serving team can score. Choose who wins each rally below and watch the score, the server and the positions change.",
  },
  call: { zh: "發球前報分", en: "Call before serving" },
  servingScore: { zh: "發球方", en: "Serving" },
  receivingScore: { zh: "接球方", en: "Receiving" },
  serverNo: { zh: "發球員", en: "Server" },
  serving: { zh: "發球", en: "Serving" },
  who: { zh: "誰贏了這一球？", en: "Who wins this rally?" },
  wins: { zh: "{team}贏", en: "{team} wins" },
  asServing: { zh: "發球方", en: "serving team" },
  asReceiving: { zh: "接球方", en: "receiving team" },
  undo: { zh: "上一步", en: "Undo" },
  reset: { zh: "重新開始", en: "New game" },
  rules: { zh: "計分重點", en: "Scoring at a glance" },
} satisfies Record<string, Bilingual>;

const RULES: Bilingual[] = [
  { zh: "只有發球方贏球才得分。接球方贏球，只是把發球權搶過來。", en: "Only the serving team scores. When the receiving team wins a rally, it only takes away a serve." },
  {
    zh: `先到 ${WIN_AT} 分而且領先 ${WIN_BY} 分的隊伍獲勝。`,
    en: `The first team to ${WIN_AT} points with a ${WIN_BY}-point lead wins.`,
  },
  { zh: "報分順序：發球方得分、接球方得分、第幾發球員。", en: "Call the score in this order: serving team, receiving team, server number." },
  {
    zh: "每次拿到發球權，由站在右邊的人先發（1 號），輸了換隊友（2 號），再輸才換邊。",
    en: "Each time a team gets the serve, the player on the right serves first (server 1). When that server loses, the partner serves (server 2). When both have lost, the serve goes over.",
  },
  {
    zh: "發球方得分後，兩個人左右交換位置。接球方永遠不換位置。",
    en: "After scoring, the serving partners swap courts. The receiving team never swaps.",
  },
  {
    zh: "例外：開局的隊伍只有一位發球員，所以從「0–0–2」開始。",
    en: "The exception: the team that serves first in a game gets only one server, so the game starts at 0–0–2.",
  },
  {
    zh: "自己隊的分數是偶數時，開局的發球員會站在右邊；奇數時在左邊。",
    en: "When your team's score is even, your starting server is in the right-hand court; when it is odd, the left.",
  },
];

/** What the last rally changed, in words. */
function explain(g: Game, lang: Lang): { title: string; desc: string; tone: "ok" | "fault" | "plain" } {
  const e = g.event;
  const zh = lang === "zh";
  const server = playerName(g.serving, g.server);
  const serving = TEAM[g.serving].name[lang];
  switch (e.kind) {
    case "start":
      return {
        tone: "plain",
        title: zh ? "開局：0–0–2" : "The game starts at 0–0–2",
        desc: zh
          ? `${serving}先發球，由站在右邊的 ${server} 發。開局的發球方只有一位發球員，所以從 2 號開始：輸掉這一球就直接換對方發球。`
          : `${serving} serves first, with ${server} in the right-hand court. The first serving team gets only one server, so it starts on server 2: lose this rally and the serve goes straight to the other team.`,
      };
    case "point": {
      const side = serverOnRight(g) ? (zh ? "右" : "right") : zh ? "左" : "left";
      return {
        tone: "ok",
        title: zh ? `${serving}得 1 分` : `${serving} scores a point`,
        desc: zh
          ? `發球方贏球才有分。${server} 繼續發球，但要和隊友左右交換位置，這次從${side}邊發。`
          : `The serving team won the rally, so it scores. ${server} keeps serving but swaps courts with the partner, and now serves from the ${side}.`,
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

const TONE_CLASS = {
  ok: "bg-lime-300/15 ring-lime-300/40",
  fault: "bg-amber-300/15 ring-amber-300/40",
  plain: "bg-white/5 ring-white/10",
};

function ScoreCall({ game }: { game: Game }) {
  const lang = useApp((s) => s.lang);
  const call = callOf(game);
  const captions = [COPY.servingScore, COPY.receivingScore, COPY.serverNo];
  return (
    <div className="rounded-xl bg-white/5 p-2 ring-1 ring-white/10 md:p-3">
      <p className="text-xs font-medium text-slate-400">{COPY.call[lang]}</p>
      <div className="flex items-start justify-center gap-2 md:mt-1">
        {call.map((n, i) => (
          <div key={i} className="flex items-start gap-2">
            {i > 0 && <span className="text-3xl font-bold text-slate-500 md:pt-1">–</span>}
            <div className="flex w-16 flex-col items-center">
              <span className={`text-4xl font-bold leading-none tabular-nums md:text-5xl ${i === 2 ? "text-lime-300" : "text-white"}`}>{n}</span>
              <span className="mt-1 text-center text-[11px] leading-tight text-slate-400">{captions[i][lang]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Scoreboard({ game }: { game: Game }) {
  const lang = useApp((s) => s.lang);
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["A", "B"] as const).map((team) => {
        const serving = game.serving === team && !game.winner;
        return (
          <div key={team} className={`rounded-xl p-2.5 ring-1 ${serving ? "bg-white/10 ring-lime-300/60" : "bg-white/5 ring-white/10"}`}>
            <div className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: TEAM[team].color }} />
              <span className="text-sm font-semibold text-white">{TEAM[team].name[lang]}</span>
              {serving && <span className="ml-auto rounded-full bg-lime-300 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">{COPY.serving[lang]}</span>}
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

export function ScorePanel() {
  const lang = useApp((s) => s.lang);
  const game = useApp((s) => s.game);
  const canUndo = useApp((s) => s.gameHistory.length > 0);
  const scoreRally = useApp((s) => s.scoreRally);
  const undoRally = useApp((s) => s.undoRally);
  const resetGame = useApp((s) => s.resetGame);
  const said = explain(game, lang);
  return (
    <>
      {/* A phone has no room for the introduction: the controls have to stay in reach. */}
      <p className="hidden text-sm leading-relaxed text-slate-300 md:block">{COPY.intro[lang]}</p>
      <ScoreCall game={game} />
      {!game.winner && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-400">{COPY.who[lang]}</p>
          <div className="grid grid-cols-2 gap-2">
            {(["A", "B"] as const).map((team) => (
              <button
                key={team}
                type="button"
                onClick={() => scoreRally(team)}
                className="flex min-h-12 flex-col items-center justify-center rounded-xl px-2 py-1.5 text-white ring-1 ring-white/20 transition hover:brightness-110 active:scale-[0.98]"
                style={{ background: TEAM[team].color }}
              >
                <span className="text-base font-bold leading-tight">{COPY.wins[lang].replace("{team}", TEAM[team].name[lang])}</span>
                <span className="text-xs text-white/85">{(game.serving === team ? COPY.asServing : COPY.asReceiving)[lang]}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={`rounded-xl p-3 ring-1 ${TONE_CLASS[said.tone]}`} aria-live="polite">
        <p className="text-base font-bold leading-snug text-white">{said.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-100">{said.desc}</p>
      </div>
      <Scoreboard game={game} />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={undoRally}
          disabled={!canUndo}
          className="h-10 flex-1 rounded-full bg-white/10 px-4 text-sm font-medium text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {COPY.undo[lang]}
        </button>
        <button
          type="button"
          onClick={resetGame}
          className={`h-10 flex-1 rounded-full px-4 text-sm font-medium transition ${
            game.winner ? "bg-lime-300 font-semibold text-slate-950 hover:bg-lime-200" : "bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          {COPY.reset[lang]}
        </button>
      </div>
      <details className="border-t border-white/10 pt-3">
        <summary className="cursor-pointer text-sm font-semibold text-white">{COPY.rules[lang]}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200">
          {RULES.map((r) => (
            <li key={r.en}>{r[lang]}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
