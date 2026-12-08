"use client";

import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";

const COPY = {
  prev: { zh: "上一步", en: "Previous step" },
  next: { zh: "下一步", en: "Next step" },
  play: { zh: "播放", en: "Play" },
  pause: { zh: "暫停", en: "Pause" },
  slow: { zh: "慢動作", en: "Slow motion" },
} satisfies Record<string, Bilingual>;

export const ICON = {
  prev: "M6 5h2v14H6zM20 5v14L9 12z",
  next: "M16 5h2v14h-2zM4 5l11 7L4 19z",
  play: "M7 4l13 8L7 20z",
  pause: "M6 5h4v14H6zM14 5h4v14h-4z",
  restart: "M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z",
};

export function IconButton({ label, path, onClick, primary }: { label: string; path: string; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
        primary ? "bg-lime-300 text-slate-950 hover:bg-lime-200" : "bg-white/10 text-white hover:bg-white/20"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
        <path d={path} />
      </svg>
    </button>
  );
}

/** Play, pause, step and slow-motion controls for the current rally. */
export function Transport() {
  const lang = useApp((s) => s.lang);
  const playing = useApp((s) => s.playing);
  const slow = useApp((s) => s.slow);
  const step = useApp((s) => s.step);
  const play = useApp((s) => s.play);
  const pause = useApp((s) => s.pause);
  const playStep = useApp((s) => s.playStep);
  const toggleSlow = useApp((s) => s.toggleSlow);
  return (
    <div className="flex items-center gap-2">
      <IconButton label={COPY.prev[lang]} path={ICON.prev} onClick={() => playStep(step - 1)} />
      {playing ? (
        <IconButton label={COPY.pause[lang]} path={ICON.pause} onClick={pause} primary />
      ) : (
        <IconButton label={COPY.play[lang]} path={ICON.play} onClick={play} primary />
      )}
      <IconButton label={COPY.next[lang]} path={ICON.next} onClick={() => playStep(step + 1)} />
      <button
        type="button"
        onClick={toggleSlow}
        aria-pressed={slow}
        className={`ml-auto h-11 rounded-full px-4 text-sm font-medium transition ${
          slow ? "bg-lime-300 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {COPY.slow[lang]}
      </button>
    </div>
  );
}
