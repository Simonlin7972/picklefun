"use client";

import { track } from "@vercel/analytics";
import { CLIP_SIZE, clipSrc } from "./clips";

type Props = {
  href: string;
  clip: string;
  title: string;
  text?: string;
  button: string;
  newTab: string;
  /** Where the reader came from and what they open, for the article → 3D count. */
  from: string;
  chapter: string;
  demo?: string;
};

/** A card that opens the 3D course at a chapter's demonstration, in a new tab so the article stays put. */
export function Open3D({ href, clip, title, text, button, newTab, from, chapter, demo }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => track("open_3d", { from, chapter, demo: demo ?? "" })}
      className="group my-6 flex flex-col overflow-hidden rounded-2xl bg-slate-950 text-white no-underline ring-1 ring-slate-800 transition hover:ring-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 sm:flex-row"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a still from public/, already sized */}
      <img src={clipSrc(clip, "jpg")} alt="" width={CLIP_SIZE.width} height={CLIP_SIZE.height} loading="lazy" className="aspect-video w-full object-cover sm:w-64 sm:shrink-0" />
      <span className="flex flex-1 flex-col justify-center gap-2 p-5">
        <span className="text-lg font-bold leading-snug">{title}</span>
        {text && <span className="text-[15px] leading-relaxed text-slate-300">{text}</span>}
        <span className="mt-1 inline-flex items-center gap-2 self-start rounded-full bg-lime-300 px-4 py-2 text-sm font-semibold text-slate-950 transition group-hover:bg-lime-200">
          {button}
          <span aria-hidden>↗</span>
          <span className="sr-only"> {newTab}</span>
        </span>
      </span>
    </a>
  );
}
