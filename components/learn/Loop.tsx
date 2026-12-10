"use client";

import { useEffect, useRef, useState } from "react";
import { CLIP_SIZE, clipSrc } from "./clips";

export type Verdict = "ok" | "fault";


type Props = {
  clip: string;
  caption?: string;
  verdict?: Verdict;
  /** The verdict in the page's language, as the article's components fill it in. */
  verdictLabel?: string;
  playLabel: string;
  pauseLabel: string;
};

/**
 * A short silent clip that plays on a loop while it is on screen, like a GIF a tenth the
 * size. It loads only once it is scrolled to, pauses when it leaves, and waits for a tap
 * when the reader has asked for less motion.
 */
export function Loop({ clip, caption, verdict, verdictLabel, playLabel, pauseLabel }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  // Held still until tapped when the reader has asked for less motion. Nothing drawn depends
  // on it before the clip is on screen, so the server's guess does no harm.
  const [held, setHeld] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.4 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (seen && !held) el.play().catch(() => setHeld(true));
    else el.pause();
  }, [seen, held]);

  const ring = verdict === "ok" ? "ring-lime-500" : verdict === "fault" ? "ring-rose-500" : "ring-slate-200";
  return (
    <figure className="my-6">
      <div className={`relative overflow-hidden rounded-2xl bg-slate-200 ring-2 ${ring}`}>
        <video
          ref={video}
          src={clipSrc(clip, "mp4")}
          poster={clipSrc(clip, "jpg")}
          width={CLIP_SIZE.width}
          height={CLIP_SIZE.height}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="block aspect-video h-auto w-full"
        />
        {verdict && verdictLabel && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-sm font-bold ${verdict === "ok" ? "bg-lime-300 text-slate-950" : "bg-rose-600 text-white"}`}
          >
            {verdict === "ok" ? "✓" : "✕"} {verdictLabel}
          </span>
        )}
        <button
          type="button"
          onClick={() => setHeld(playing)}
          aria-label={playing ? pauseLabel : playLabel}
          className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-slate-950/70 text-white backdrop-blur transition hover:bg-slate-950/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
        >
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4 fill-current">
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4 fill-current">
              <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />
            </svg>
          )}
        </button>
      </div>
      {caption && <figcaption className="mt-2 text-[15px] leading-relaxed text-slate-600">{caption}</figcaption>}
    </figure>
  );
}
