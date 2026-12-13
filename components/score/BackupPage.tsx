"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { backupText, mergeRecords, readBackup, type Records } from "@/lib/records";
import { shareFile } from "@/lib/shareImage";
import { PANEL, PRIMARY, SECONDARY, SubPage } from "./ui";
import { useText } from "./i18n";
import { byCount, PAGES } from "./copy/pages";

/**
 * Everything the scoreboard keeps lives on this phone only. This page saves it as a file, and adds
 * a file back, on a new phone or after the browser was cleared. Adding never removes anything.
 */
export function BackupPage({ records, onRestore, onClose }: { records: Records; onRestore: (next: Records) => boolean; onClose: () => void }) {
  const t = useText();
  const input = useRef<HTMLInputElement>(null);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const { history, friends, nights } = records;
  const empty = !history.length && !friends.length && !nights.length;

  const save = async () => {
    const now = new Date();
    const day = now.toLocaleDateString("sv-SE"); // 2026-12-11
    const file = new File([backupText(records, now.toISOString())], `${t(PAGES.backupFile, { day })}.json`, { type: "application/json" });
    const outcome = await shareFile(file, t(PAGES.backupShareTitle));
    track("score_backup", { action: "export", outcome, matches: history.length });
    if (outcome !== "cancelled") setSaid({ ok: true, text: t(outcome === "saved" ? PAGES.backupDownloaded : PAGES.backupSent) });
  };

  const restore = async (file: File | undefined) => {
    if (!file) return;
    const more = readBackup(await file.text());
    if (!more) {
      setSaid({ ok: false, text: t(PAGES.notBackup) });
      return;
    }
    const { records: next, added } = mergeRecords(records, more);
    if (!onRestore(next)) {
      setSaid({ ok: false, text: t(PAGES.noRoom) });
      return;
    }
    track("score_backup", { action: "import", matches: added.matches });
    const parts = [
      added.matches && t(byCount(added.matches, PAGES.nMatches, PAGES.nMatchesOne), { n: added.matches }),
      added.friends && t(byCount(added.friends, PAGES.nRegulars, PAGES.nRegularsOne), { n: added.friends }),
      added.nights && t(byCount(added.nights, PAGES.nNights, PAGES.nNightsOne), { n: added.nights }),
    ].filter(Boolean);
    setSaid({ ok: true, text: parts.length ? t(PAGES.addedBack, { parts: parts.join(t(PAGES.listSep)) }) : t(PAGES.nothingNew) });
  };

  return (
    <SubPage title={t(PAGES.backup)} onClose={onClose} hint={t(PAGES.backupHint)}>
      <div className={`${PANEL} mt-4 grid grid-cols-3 divide-x divide-hairline py-3 text-center`}>
        {(
          [
            [history.length, PAGES.statMatches, PAGES.statMatchesOne],
            [friends.length, PAGES.statRegulars, PAGES.statRegularsOne],
            [nights.length, PAGES.statNights, PAGES.statNightsOne],
          ] as const
        ).map(([n, many, one]) => (
          <div key={many.zh}>
            <p className="text-2xl font-bold tabular-nums">{n}</p>
            <p className="text-xs text-ink-caption">{t(byCount(n, many, one))}</p>
          </div>
        ))}
      </div>

      <button type="button" disabled={empty} onClick={save} className={`${PRIMARY} mt-4 h-14 text-lg disabled:opacity-40`}>
        {t(PAGES.saveBackup)}
      </button>
      <button type="button" onClick={() => input.current?.click()} className={`${SECONDARY} mt-2 h-12 text-sm`}>
        {t(PAGES.restoreBackup)}
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void restore(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {said && (
        <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm ring-1 ${said.ok ? "bg-accent/10 text-accent-soft ring-accent/30" : "bg-fault/15 text-fault-soft ring-fault/40"}`}>
          {said.text}
        </p>
      )}
      <p className="mt-4 mb-edge text-xs leading-relaxed text-ink-caption">{t(PAGES.backupNote)}</p>
    </SubPage>
  );
}
