"use client";

import { useState } from "react";
import { Trash } from "@/components/ui/icons";
import { replay, type Match } from "@/lib/scoreboard";
import type { Team } from "@/lib/scoring";
import { TEAM_COLOR } from "./CourtMini";
import { Confirm, SubPage } from "./ui";

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });

/** The matches kept on this phone, newest first, from the ⋯ menu. */
export function HistoryPage({ history, onForget, onClose }: { history: Match[]; onForget: (id: string) => void; onClose: () => void }) {
  const [deleting, setDeleting] = useState<Match | null>(null);
  const done = history.filter((m) => m.status === "completed").length;
  return (
    <SubPage
      title="最近的比賽"
      onClose={onClose}
      hint={history.length ? `${history.length} 場，${done} 場打完。存在這台手機，最多留最近 100 場。` : "存在這台手機，最多留最近 100 場。"}
    >
      <ul className="mt-4 flex flex-col gap-1.5 pb-edge">
        {history.map((m) => (
          <HistoryRow key={m.id} match={m} onDelete={() => setDeleting(m)} />
        ))}
        {history.length === 0 && <li className="py-10 text-center text-sm text-ink-caption">還沒有比賽紀錄。打完一場就會出現在這裡。</li>}
      </ul>

      <Confirm
        open={deleting !== null}
        title="刪掉這場紀錄？"
        confirmLabel="刪除"
        onConfirm={() => deleting && onForget(deleting.id)}
        onClose={() => setDeleting(null)}
      >
        {deleting && `${dateLabel(deleting.startedAt)}　${deleting.setup.teamNames.A} ${replay(deleting).score.A}–${replay(deleting).score.B} ${deleting.setup.teamNames.B}`}
        <br />
        刪掉之後就找不回來。
      </Confirm>
    </SubPage>
  );
}

function HistoryRow({ match, onDelete }: { match: Match; onDelete: () => void }) {
  const { setup } = match;
  const g = replay(match);
  const side = (team: Team) => (
    <span className={`flex min-w-0 flex-1 items-center gap-1.5 ${team === "B" ? "flex-row-reverse text-right" : ""}`}>
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
      <span className={`truncate ${g.winner === team ? "font-bold text-ink" : "text-ink-secondary"}`}>{setup.players[team].join("・")}</span>
    </span>
  );
  return (
    <li className="flex items-center gap-1 rounded-xl bg-fill py-2 pr-1 pl-3 text-sm">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-xs text-ink-hint">
          <span>
            {dateLabel(match.startedAt)}
            {setup.winAt !== 11 && `・${setup.winAt} 分`}
            {match.final && "・打完輸入"}
          </span>
          <span className={match.status === "completed" ? "text-accent" : undefined}>{match.status === "completed" ? "已完賽" : "未完賽"}</span>
        </div>
        <div className="mt-1 flex items-center gap-3">
          {side("A")}
          <span className="shrink-0 text-base font-bold tabular-nums">
            {g.score.A} – {g.score.B}
          </span>
          {side("B")}
        </div>
      </div>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`刪除 ${dateLabel(match.startedAt)} 這場紀錄`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
      >
        <Trash className="h-5 w-5" />
      </button>
    </li>
  );
}
