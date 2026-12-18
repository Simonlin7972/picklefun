"use client";

import { Fragment, useState } from "react";
import { Export, Trash } from "@/components/ui/icons";
import { track } from "@/lib/analytics";
import { playerRecords, resultsOf, type Night, type Result } from "@/lib/records";
import { sharePicture, tablePicture } from "@/lib/shareImage";
import { lineup, replay, type Match } from "@/lib/scoreboard";
import type { Team } from "@/lib/scoring";
import { TEAM_COLOR } from "./CourtMini";
import { Confirm, SubPage } from "./ui";
import { localeOf, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";
import { teamName, useText } from "./i18n";
import { COMMON } from "./copy/common";
import { byCount, PAGES } from "./copy/pages";
import { SETUP } from "./copy/setup";

const dateLabel = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(localeOf(lang).html, { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });

const timeLabel = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleTimeString(localeOf(lang).html, { hour: "2-digit", minute: "2-digit", hour12: false });

/** The phone's own calendar day, as YYYY-MM-DD: a match at 00:30 belongs to the day it was played. */
const dayOf = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** A day's heading, with the year only when it is not this year. */
function dayLabel(day: string, lang: Lang) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const year = y === new Date().getFullYear() ? undefined : "numeric";
  return date.toLocaleDateString(localeOf(lang).html, { year, month: "long", day: "numeric", weekday: "short" });
}

type Day = { day: string; matches: Match[]; results: Result[] };

/** The days with a match or a decided rotation game, newest first. */
function daysOf(history: Match[], nights: Night[]): Day[] {
  const by = new Map<string, Day>();
  const at = (day: string) => by.get(day) ?? (by.set(day, { day, matches: [], results: [] }).get(day) as Day);
  for (const m of history) at(dayOf(m.startedAt)).matches.push(m);
  for (const r of resultsOf(history, nights)) at(dayOf(r.at)).results.push(r);
  return [...by.values()].sort((a, b) => b.day.localeCompare(a.day));
}

/** One day's table as a picture: everyone named who played that day, most wins first, as tonight's table. */
async function shareDay({ day, results }: Day, lang: Lang, t: ReturnType<typeof useText>) {
  const rate = (p: { played: number; won: number }) => p.won / p.played;
  const rows = playerRecords(results).sort((a, b) => b.won - a.won || rate(b) - rate(a) || a.name.localeCompare(b.name));
  const [y, m, d] = day.split("-").map(Number);
  const weekday = new Date(y, m - 1, d).toLocaleDateString(localeOf(lang).html, { weekday: "long" });
  const date = new Date(y, m - 1, d).toLocaleDateString(localeOf(lang).html, { month: "long", day: "numeric" });
  const title = t(PAGES.dayResults, { date });
  const subtitle = t(byCount(results.length, PAGES.recordsSubtitle, PAGES.recordsSubtitleOne), { n: results.length, span: weekday });
  const outcome = await sharePicture(await tablePicture(title, subtitle, rows, lang), `${t(PAGES.recordsFile)}-${day}`, title);
  track("score_share", { what: "day", outcome });
}

/**
 * The matches kept on this phone, from the ⋯ menu: one section a day, newest first, each with its
 * day's table to share. Rotation games kept only as a winner count toward the day, under a note.
 */
export function HistoryPage({ history, nights, onForget, onClose }: { history: Match[]; nights: Night[]; onForget: (id: string) => void; onClose: () => void }) {
  const lang = useLang();
  const t = useText();
  const [deleting, setDeleting] = useState<Match | null>(null);
  const [sharing, setSharing] = useState<string | null>(null);
  const done = history.filter((m) => m.status === "completed").length;
  const days = daysOf(history, nights);
  const kept = new Set(history.map((m) => m.id));
  const share = (d: Day) => {
    setSharing(d.day);
    void shareDay(d, lang, t).finally(() => setSharing(null));
  };
  return (
    <SubPage
      title={t(PAGES.history)}
      onClose={onClose}
      hint={history.length ? t(PAGES.historyHint, { n: history.length, done }) : t(PAGES.historyHintEmpty)}
    >
      <div className="mt-2 flex flex-col pb-edge">
        {days.map((d) => {
          const label = dayLabel(d.day, lang);
          const scoreless = d.results.filter((r) => !kept.has(r.id)).length;
          const named = playerRecords(d.results).length > 0;
          return (
            <Fragment key={d.day}>
              <div className="mt-4 mb-2 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{label}</h2>
                {named && (
                  <button
                    type="button"
                    disabled={sharing !== null}
                    onClick={() => share(d)}
                    aria-label={t(PAGES.shareDayOf, { date: label })}
                    className="flex h-11 shrink-0 items-center gap-1.5 px-2 text-sm font-medium text-ink-caption hover:text-ink disabled:opacity-50"
                  >
                    <Export className="h-4 w-4" />
                    {t(PAGES.shareDay)}
                  </button>
                )}
              </div>
              <ul className="flex flex-col gap-1.5">
                {d.matches.map((m) => (
                  <HistoryRow key={m.id} match={m} onDelete={() => setDeleting(m)} />
                ))}
                {scoreless > 0 && (
                  <li className="px-1 py-1 text-xs text-ink-caption">{t(byCount(scoreless, PAGES.winnerOnly, PAGES.winnerOnlyOne), { n: scoreless })}</li>
                )}
              </ul>
            </Fragment>
          );
        })}
        {days.length === 0 && <p className="py-10 text-center text-sm text-ink-caption">{t(PAGES.historyEmpty)}</p>}
      </div>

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
      <span className={`truncate ${g.winner === team ? "font-bold text-ink" : "text-ink-secondary"}`}>{lineup(setup, team).join(t(PAGES.sep))}</span>
    </span>
  );
  return (
    <li className="flex items-center gap-1 rounded-xl bg-fill py-2 pr-1 pl-3 text-sm">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-xs text-ink-hint">
          <span>
            {timeLabel(match.startedAt, lang)}
            {setup.singles && t(PAGES.sep) + t(SETUP.singles)}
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
