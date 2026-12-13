"use client";

import { useState } from "react";
import { Trash } from "@/components/ui/icons";
import { replay, type Match } from "@/lib/scoreboard";
import type { Team } from "@/lib/scoring";
import { TEAM_COLOR } from "./CourtMini";
import { Confirm, SubPage } from "./ui";
import { localeOf, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";
import { teamName, useText } from "./i18n";
import { COMMON } from "./copy/common";
import { PAGES } from "./copy/pages";

const dateLabel = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(localeOf(lang).html, { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });

/** The matches kept on this phone, newest first, from the ⋯ menu. */
export function HistoryPage({ history, onForget, onClose }: { history: Match[]; onForget: (id: string) => void; onClose: () => void }) {
  const lang = useLang();
  const t = useText();
  const [deleting, setDeleting] = useState<Match | null>(null);
  const done = history.filter((m) => m.status === "completed").length;
  return (
    <SubPage
      title={t(PAGES.history)}
      onClose={onClose}
      hint={history.length ? t(PAGES.historyHint, { n: history.length, done }) : t(PAGES.historyHintEmpty)}
    >
      <ul className="mt-4 flex flex-col gap-1.5 pb-edge">
        {history.map((m) => (
          <HistoryRow key={m.id} match={m} onDelete={() => setDeleting(m)} />
        ))}
        {history.length === 0 && <li className="py-10 text-center text-sm text-ink-caption">{t(PAGES.historyEmpty)}</li>}
      </ul>

      <Confirm
        open={deleting !== null}
        title={t(PAGES.deleteTitle)}
        confirmLabel={t(PAGES.delete)}
        onConfirm={() => deleting && onForget(deleting.id)}
        onClose={() => setDeleting(null)}
      >
        {deleting &&
          t(PAGES.matchLine, {
            date: dateLabel(deleting.startedAt, lang),
            a: teamName(deleting.setup.teamNames.A, "A", lang),
            score: `${replay(deleting).score.A}–${replay(deleting).score.B}`,
            b: teamName(deleting.setup.teamNames.B, "B", lang),
          })}
        <br />
        {t(PAGES.deleteBody)}
      </Confirm>
    </SubPage>
  );
}

function HistoryRow({ match, onDelete }: { match: Match; onDelete: () => void }) {
  const lang = useLang();
  const t = useText();
  const { setup } = match;
  const g = replay(match);
  const side = (team: Team) => (
    <span className={`flex min-w-0 flex-1 items-center gap-1.5 ${team === "B" ? "flex-row-reverse text-right" : ""}`}>
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: TEAM_COLOR[team] }} />
      <span className={`truncate ${g.winner === team ? "font-bold text-ink" : "text-ink-secondary"}`}>{setup.players[team].join(t(PAGES.sep))}</span>
    </span>
  );
  return (
    <li className="flex items-center gap-1 rounded-xl bg-fill py-2 pr-1 pl-3 text-sm">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-xs text-ink-hint">
          <span>
            {dateLabel(match.startedAt, lang)}
            {setup.winAt !== 11 && t(PAGES.sep) + t(COMMON.points, { n: setup.winAt })}
            {match.final && t(PAGES.sep) + t(PAGES.enteredAfter)}
          </span>
          <span className={match.status === "completed" ? "text-accent" : undefined}>{t(match.status === "completed" ? PAGES.finished : PAGES.unfinished)}</span>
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
        aria-label={t(PAGES.deleteMatch, { date: dateLabel(match.startedAt, lang) })}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-caption transition hover:bg-fill-strong hover:text-error"
      >
        <Trash className="h-5 w-5" />
      </button>
    </li>
  );
}
