"use client";

import { callOf, otherTeam, type Team } from "@/lib/scoring";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { TEAM } from "./ScorePanel";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  serving: { zh: "發球方", en: "Serving", ja: "サーブ側", vi: "Đội giao", es: "Saque", ko: "서브 팀" },
  receiving: { zh: "接球方", en: "Receiving", ja: "レシーブ側", vi: "Đội đỡ", es: "Resto", ko: "리시브 팀" },
  server: { zh: "發球員", en: "Server", ja: "サーバー", vi: "Người giao", es: "Sacador", ko: "서버" },
  final: { zh: "最後比數", en: "Final score", ja: "最終スコア", vi: "Tỉ số cuối", es: "Resultado final", ko: "최종 점수" },
} satisfies Record<string, Bilingual>;

function Digit({ n, caption, team, accent }: { n: number; caption: string; team?: Team; accent?: boolean }) {
  return (
    <div className="flex min-w-14 flex-col items-center md:min-w-20">
      <span className={`text-5xl font-extrabold leading-none tabular-nums md:text-7xl ${accent ? "text-accent" : "text-ink"}`}>{n}</span>
      <span className="mt-1.5 flex items-center gap-1 whitespace-nowrap text-2xs font-medium text-ink-secondary md:text-xs">
        {team && <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: TEAM[team].color }} />}
        {caption}
      </span>
    </div>
  );
}

const Dash = () => (
  <span className="pt-1 text-4xl font-bold leading-none text-ink-hint md:pt-2 md:text-5xl" aria-hidden>
    –
  </span>
);

/**
 * The score call in big type at the bottom of the court, while the scoring panel is folded away:
 * serving team's score, receiving team's score, server number. Once the game is won, the final score.
 */
export function ScoreBanner() {
  const lang = useLang();
  const show = useApp((s) => s.chapter === "score" && !s.panelOpen);
  const game = useApp((s) => s.game);
  if (!show) return null;

  const won = game.winner;
  const serving = game.serving;
  const receiving = otherTeam(serving);
  const [a, b, server] = callOf(game);
  const spoken = won
    ? `${tr(COPY.final, lang)} ${game.score[won]}–${game.score[otherTeam(won)]}`
    : `${a}–${b}–${server}`;

  return (
    <div
      role="status"
      aria-label={spoken}
      className="hint-in pointer-events-none absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-3xl bg-glass px-5 pb-3 pt-4 ring-1 ring-hairline backdrop-blur-md md:bottom-6 md:px-7 md:pb-4 md:pt-5"
    >
      {won ? (
        <div className="flex items-start gap-3 md:gap-4" aria-hidden>
          <Digit n={game.score[won]} caption={tr(TEAM[won].name, lang)} team={won} />
          <Dash />
          <Digit n={game.score[otherTeam(won)]} caption={tr(TEAM[otherTeam(won)].name, lang)} team={otherTeam(won)} />
        </div>
      ) : (
        <div className="flex items-start gap-3 md:gap-4" aria-hidden>
          <Digit n={a} caption={tr(COPY.serving, lang)} team={serving} />
          <Dash />
          <Digit n={b} caption={tr(COPY.receiving, lang)} team={receiving} />
          <Dash />
          <Digit n={server} caption={tr(COPY.server, lang)} accent />
        </div>
      )}
    </div>
  );
}
