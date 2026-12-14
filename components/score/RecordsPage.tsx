"use client";

import { Fragment, useState } from "react";
import { track } from "@/lib/analytics";
import { isRanked, pairRecords, playerRecords, RANKED_FROM, resultsOf, type Night } from "@/lib/records";
import type { Match } from "@/lib/scoreboard";
import type { Friend } from "@/lib/friends";
import { sharePicture, tablePicture } from "@/lib/shareImage";
import { PANEL, SECONDARY, SubPage } from "./ui";
import { localeOf, type Lang } from "@/lib/i18n";
import { useLang } from "../useLang";
import { useText } from "./i18n";
import { byCount, PAGES } from "./copy/pages";

/** A day as month and day, the way the language writes it (12/3, 3/12…). */
const monthDay = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(localeOf(lang).html, { month: "numeric", day: "numeric" });

const pct = (won: number, played: number) => `${Math.round((won / played) * 100)}%`;

/** Each player's games and wins over everything this phone remembers, from the ⋯ menu. */
export function RecordsPage({ history, nights, regulars, onClose }: { history: Match[]; nights: Night[]; regulars: Friend[]; onClose: () => void }) {
  const results = resultsOf(history, nights);
  // Only people on the regulars list: someone typed once, or forgotten, is not shown.
  const known = new Set(regulars.map((f) => f.name));
  // Ranked players carry their place; the rest, still short of RANKED_FROM games, a dash.
  const players = playerRecords(results)
    .filter((p) => known.has(p.name))
    .map((p, i) => ({ ...p, rank: isRanked(p) ? i + 1 : null }));
  const firstUnranked = players.findIndex((p) => p.rank === null);
  const pairs = pairRecords(results)
    .filter((p) => p.won > 0 && p.names.every((n) => known.has(n)))
    .slice(0, 5);
  const [sharing, setSharing] = useState(false);
  const lang = useLang();
  const t = useText();
  const title = t(PAGES.records);

  const share = async () => {
    setSharing(true);
    const span = results.length ? t(PAGES.span, { from: monthDay(results.at(-1)!.at, lang), to: monthDay(results[0].at, lang) }) : "";
    const subtitle = t(byCount(results.length, PAGES.recordsSubtitle, PAGES.recordsSubtitleOne), { n: results.length, span });
    const outcome = await sharePicture(await tablePicture(title, subtitle, players, lang), t(PAGES.recordsFile), title).finally(() => setSharing(false));
    track("score_share", { what: "records", outcome });
  };

  return (
    <SubPage
      title={title}
      onClose={onClose}
      hint={results.length ? t(byCount(results.length, PAGES.recordsHint, PAGES.recordsHintOne), { n: results.length }) : t(PAGES.recordsHintEmpty)}
    >
      {players.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-caption">{t(results.length ? PAGES.recordsNoRegulars : PAGES.recordsEmpty)}</p>
      ) : (
        <>
          <ul className="mt-4 flex flex-col gap-1.5" aria-label={t(PAGES.everyone)}>
            {players.map((p, i) => (
              <Fragment key={p.name}>
              {i === firstUnranked && (
                <li className={`px-1 text-xs font-medium text-ink-caption ${i > 0 ? "mt-3" : ""}`}>{t(PAGES.unranked, { n: RANKED_FROM })}</li>
              )}
              <li className="flex items-center gap-3 rounded-xl bg-fill px-3 py-2">
                <span className={`w-5 shrink-0 text-xs font-bold tabular-nums ${p.rank !== null && p.rank <= 3 ? "text-accent" : "text-ink-hint"}`}>{p.rank ?? "–"}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-fill-strong" aria-hidden>
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(p.won / p.played) * 100}%` }} />
                  </div>
                </div>
                <span className="shrink-0 text-right text-xs text-ink-caption tabular-nums">
                  {t(byCount(p.played, PAGES.played, PAGES.playedOne), { n: p.played })}
                  <br />
                  {t(PAGES.wonLost, { w: p.won, l: p.played - p.won })}
                </span>
                <span className="w-12 shrink-0 text-right text-lg font-bold tabular-nums">{pct(p.won, p.played)}</span>
              </li>
              </Fragment>
            ))}
          </ul>

          {pairs.length > 0 && (
            <section className={`${PANEL} mt-6 p-3`}>
              <h2 className="text-xs font-medium text-ink-caption">{t(PAGES.bestPairs)}</h2>
              <ul className="mt-2 flex flex-col">
                {pairs.map((p) => (
                  <li key={p.names.join("+")} className="flex items-center gap-2 border-t border-hairline py-2 text-sm first:border-t-0">
                    <span className="min-w-0 flex-1 truncate font-semibold">{p.names.join(t(PAGES.sep))}</span>
                    <span className="shrink-0 text-xs text-ink-caption tabular-nums">
                      {t(PAGES.pairWon, { w: p.won, p: p.played })}
                    </span>
                    <span className="w-12 shrink-0 text-right font-bold tabular-nums">{pct(p.won, p.played)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <button type="button" disabled={sharing} onClick={share} className={`${SECONDARY} mt-6 mb-edge h-12 text-sm disabled:opacity-50`}>
            {t(PAGES.shareRecords)}
          </button>
        </>
      )}
    </SubPage>
  );
}
