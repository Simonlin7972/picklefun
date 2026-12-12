"use client";

import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ArrowCounterClockwise, Pause, Play, SkipBack, SkipForward, type Icon } from "./icons";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  prev: { zh: "上一步", en: "Previous step", ja: "前のステップ", vi: "Bước trước", es: "Paso anterior", ko: "이전 단계" },
  next: { zh: "下一步", en: "Next step", ja: "次のステップ", vi: "Bước tiếp", es: "Paso siguiente", ko: "다음 단계" },
  play: { zh: "播放", en: "Play", ja: "再生", vi: "Phát", es: "Reproducir", ko: "재생" },
  pause: { zh: "暫停", en: "Pause", ja: "一時停止", vi: "Tạm dừng", es: "Pausa", ko: "일시정지" },
  slow: { zh: "慢動作", en: "Slow motion", ja: "スロー再生", vi: "Quay chậm", es: "Cámara lenta", ko: "슬로 모션" },
} satisfies Record<string, Bilingual>;

export const ICON = {
  prev: SkipBack,
  next: SkipForward,
  play: Play,
  pause: Pause,
  restart: ArrowCounterClockwise,
} satisfies Record<string, Icon>;

export function IconButton({ label, icon: Glyph, onClick, primary }: { label: string; icon: Icon; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
        primary ? "bg-accent text-on-accent hover:bg-accent-soft" : "bg-fill-strong text-ink hover:bg-fill-hover"
      }`}
    >
      <Glyph className="h-5 w-5" />
    </button>
  );
}

/** Play, pause, step and slow-motion controls for the current rally. */
export function Transport() {
  const lang = useLang();
  const playing = useApp((s) => s.playing);
  const slow = useApp((s) => s.slow);
  const step = useApp((s) => s.step);
  const play = useApp((s) => s.play);
  const pause = useApp((s) => s.pause);
  const playStep = useApp((s) => s.playStep);
  const toggleSlow = useApp((s) => s.toggleSlow);
  return (
    <div className="flex items-center gap-2">
      <IconButton label={tr(COPY.prev, lang)} icon={ICON.prev} onClick={() => playStep(step - 1)} />
      {playing ? (
        <IconButton label={tr(COPY.pause, lang)} icon={ICON.pause} onClick={pause} primary />
      ) : (
        <IconButton label={tr(COPY.play, lang)} icon={ICON.play} onClick={play} primary />
      )}
      <IconButton label={tr(COPY.next, lang)} icon={ICON.next} onClick={() => playStep(step + 1)} />
      <button
        type="button"
        onClick={toggleSlow}
        aria-pressed={slow}
        className={`ml-auto h-11 rounded-full px-4 text-sm font-medium transition ${
          slow ? "bg-accent text-on-accent" : "bg-fill-strong text-ink hover:bg-fill-hover"
        }`}
      >
        {tr(COPY.slow, lang)}
      </button>
    </div>
  );
}
