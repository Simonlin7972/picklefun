"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { pairRecords, playerRecords, resultsOf, type Night } from "@/lib/records";
import type { Match } from "@/lib/scoreboard";
import { sharePicture, tablePicture } from "@/lib/shareImage";
import { PANEL, SECONDARY, SubPage } from "./ui";

const pct = (won: number, played: number) => `${Math.round((won / played) * 100)}%`;

/** Each player's games and wins over everything this phone remembers, from the ⋯ menu. */
export function RecordsPage({ history, nights, onClose }: { history: Match[]; nights: Night[]; onClose: () => void }) {
  const results = resultsOf(history, nights);
  const players = playerRecords(results);
  const pairs = pairRecords(results).filter((p) => p.won > 0).slice(0, 5);
  const [sharing, setSharing] = useState(false);

  const share = async () => {
    setSharing(true);
    const span = results.length ? `${results.at(-1)!.at.slice(5, 10).replace("-", "/")} 到 ${results[0].at.slice(5, 10).replace("-", "/")}` : "";
    const outcome = await sharePicture(tablePicture("球友戰績", `${results.length} 場・${span}`, players), "匹克坊戰績", "球友戰績").finally(() => setSharing(false));
    track("score_share", { what: "records", outcome });
  };

  return (
    <SubPage
      title="球友戰績"
      onClose={onClose}
      hint={
        results.length
          ? `從這台手機記下的 ${results.length} 場算出來：記了分的比賽，加上輪流打每一場的輸贏。沒填名字的人不算。`
          : "打完有分出輸贏的比賽、輪流打結束的那晚，都會算進來。"
      }
    >
      {players.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-caption">還沒有填了名字、分出輸贏的比賽。</p>
      ) : (
        <>
          <ul className="mt-4 flex flex-col gap-1.5" aria-label="每個人">
            {players.map((p, i) => (
              <li key={p.name} className="flex items-center gap-3 rounded-xl bg-fill px-3 py-2">
                <span className={`w-5 shrink-0 text-xs font-bold tabular-nums ${i < 3 ? "text-accent" : "text-ink-hint"}`}>{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-fill-strong" aria-hidden>
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(p.won / p.played) * 100}%` }} />
                  </div>
                </div>
                <span className="shrink-0 text-right text-xs text-ink-caption tabular-nums">
                  {p.played} 場
                  <br />
                  {p.won} 勝 {p.played - p.won} 敗
                </span>
                <span className="w-12 shrink-0 text-right text-lg font-bold tabular-nums">{pct(p.won, p.played)}</span>
              </li>
            ))}
          </ul>

          {pairs.length > 0 && (
            <section className={`${PANEL} mt-6 p-3`}>
              <h2 className="text-xs font-medium text-ink-caption">最常贏的搭檔・一起打過 2 場以上</h2>
              <ul className="mt-2 flex flex-col">
                {pairs.map((p) => (
                  <li key={p.names.join("+")} className="flex items-center gap-2 border-t border-hairline py-2 text-sm first:border-t-0">
                    <span className="min-w-0 flex-1 truncate font-semibold">{p.names.join("・")}</span>
                    <span className="shrink-0 text-xs text-ink-caption tabular-nums">
                      {p.won}/{p.played} 場
                    </span>
                    <span className="w-12 shrink-0 text-right font-bold tabular-nums">{pct(p.won, p.played)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <button type="button" disabled={sharing} onClick={share} className={`${SECONDARY} mt-6 mb-edge h-12 text-sm disabled:opacity-50`}>
            分享戰績圖
          </button>
        </>
      )}
    </SubPage>
  );
}
