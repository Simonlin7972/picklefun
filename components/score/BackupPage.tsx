"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { backupText, mergeRecords, readBackup, type Records } from "@/lib/records";
import { shareFile } from "@/lib/shareImage";
import { PANEL, PRIMARY, SECONDARY, SubPage } from "./ui";

/**
 * Everything the scoreboard keeps lives on this phone only. This page saves it as a file, and adds
 * a file back, on a new phone or after the browser was cleared. Adding never removes anything.
 */
export function BackupPage({ records, onRestore, onClose }: { records: Records; onRestore: (next: Records) => boolean; onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const { history, friends, nights } = records;
  const empty = !history.length && !friends.length && !nights.length;

  const save = async () => {
    const now = new Date();
    const day = now.toLocaleDateString("sv-SE"); // 2026-12-11
    const file = new File([backupText(records, now.toISOString())], `匹克坊計分器備份-${day}.json`, { type: "application/json" });
    const outcome = await shareFile(file, "匹克坊計分器備份");
    track("score_backup", { action: "export", outcome, matches: history.length });
    if (outcome !== "cancelled") setSaid({ ok: true, text: outcome === "saved" ? "備份檔已下載。存到雲端硬碟或傳給自己，換手機時用得到。" : "備份檔已送出。" });
  };

  const restore = async (file: File | undefined) => {
    if (!file) return;
    const more = readBackup(await file.text());
    if (!more) {
      setSaid({ ok: false, text: "這不是匹克坊計分器的備份檔。" });
      return;
    }
    const { records: next, added } = mergeRecords(records, more);
    if (!onRestore(next)) {
      setSaid({ ok: false, text: "存不進這台手機，可能是瀏覽器空間滿了。" });
      return;
    }
    track("score_backup", { action: "import", matches: added.matches });
    const parts = [added.matches && `${added.matches} 場比賽`, added.friends && `${added.friends} 位球友`, added.nights && `${added.nights} 晚輪流`].filter(Boolean);
    setSaid({ ok: true, text: parts.length ? `加回 ${parts.join("、")}。原本的紀錄都還在。` : "這個檔案裡的紀錄，這台手機都已經有了。" });
  };

  return (
    <SubPage title="備份紀錄" onClose={onClose} hint="比賽、球友和輪流打的紀錄只存在這台手機。換手機或清掉瀏覽器資料前，先存一份備份檔。">
      <div className={`${PANEL} mt-4 grid grid-cols-3 divide-x divide-hairline py-3 text-center`}>
        {[
          [history.length, "場比賽"],
          [friends.length, "位球友"],
          [nights.length, "晚輪流"],
        ].map(([n, label]) => (
          <div key={label}>
            <p className="text-2xl font-bold tabular-nums">{n}</p>
            <p className="text-xs text-ink-caption">{label}</p>
          </div>
        ))}
      </div>

      <button type="button" disabled={empty} onClick={save} className={`${PRIMARY} mt-4 h-14 text-lg disabled:opacity-40`}>
        存成備份檔
      </button>
      <button type="button" onClick={() => input.current?.click()} className={`${SECONDARY} mt-2 h-12 text-sm`}>
        從備份檔加回來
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
      <p className="mt-4 mb-edge text-xs leading-relaxed text-ink-caption">加回來只會補上這台手機沒有的，同一場不會重複，現有的紀錄不會被蓋掉。最多留最近 100 場比賽、50 晚輪流。</p>
    </SubPage>
  );
}
