"use client";

import { CHAPTERS } from "@/lib/chapters";
import { SCENE_LIST, type SceneId } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { BouncePanel } from "./BouncePanel";
import { ServePanel } from "./ServePanel";
import { altOf } from "./shared";
import { TourPanel } from "./TourPanel";

const COPY = {
  brandSub: { zh: "匹克球規則 3D", en: "Pickleball rules in 3D" },
  chapter: { zh: "第 {n} 章", en: "Chapter {n}" },
  dims: { zh: "尺寸", en: "Sizes" },
  scene: { zh: "場景", en: "Location" },
  drag: { zh: "拖曳旋轉，滾輪縮放", en: "Drag to rotate, scroll to zoom" },
} satisfies Record<string, Bilingual>;

function TopBar() {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const showDims = useApp((s) => s.showDims);
  const toggleDims = useApp((s) => s.toggleDims);
  const scene = useApp((s) => s.scene);
  const setScene = useApp((s) => s.setScene);
  return (
    <header className="flex items-start justify-between gap-3 p-3 md:p-4">
      <div className="pointer-events-auto rounded-2xl bg-slate-950/70 px-4 py-2.5 ring-1 ring-white/10 backdrop-blur-md">
        <p className="text-lg font-bold leading-tight tracking-tight text-white">
          Pickle<span className="text-lime-300">Fun</span>
        </p>
        <p className="text-xs text-slate-300">{COPY.brandSub[lang]}</p>
      </div>
      <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
        <select
          value={scene}
          onChange={(e) => setScene(e.target.value as SceneId)}
          aria-label={COPY.scene[lang]}
          className="h-10 cursor-pointer rounded-full bg-slate-950/70 px-3 text-sm font-medium text-white ring-1 ring-white/10 backdrop-blur-md hover:bg-slate-900/80"
        >
          {SCENE_LIST.map((s) => (
            <option key={s.id} value={s.id} className="bg-slate-900 text-white">
              {s.name[lang]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={toggleDims}
          aria-pressed={showDims}
          className={`h-10 rounded-full px-4 text-sm font-medium ring-1 backdrop-blur-md transition ${
            showDims
              ? "bg-lime-300 text-slate-950 ring-lime-200"
              : "bg-slate-950/70 text-white ring-white/10 hover:bg-slate-900/80"
          }`}
        >
          {COPY.dims[lang]}
        </button>
        <div className="flex h-10 items-center rounded-full bg-slate-950/70 p-1 ring-1 ring-white/10 backdrop-blur-md">
          {(["zh", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`h-8 rounded-full px-3 text-sm font-medium transition ${
                lang === l ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              {l === "zh" ? "中文" : "EN"}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

function ChapterTabs() {
  const lang = useApp((s) => s.lang);
  const chapter = useApp((s) => s.chapter);
  const setChapter = useApp((s) => s.setChapter);
  return (
    <nav className="flex gap-1 rounded-xl bg-white/5 p-1">
      {CHAPTERS.map((c, i) => {
        const active = c.id === chapter;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setChapter(c.id)}
            aria-current={active ? "page" : undefined}
            className={`flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-sm font-medium transition ${
              active ? "bg-lime-300 text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="text-xs tabular-nums opacity-70">{i + 1}</span>
            {c.short[lang]}
          </button>
        );
      })}
    </nav>
  );
}

export function Hud() {
  const lang = useApp((s) => s.lang);
  const chapter = useApp((s) => s.chapter);
  const index = CHAPTERS.findIndex((c) => c.id === chapter);
  const meta = CHAPTERS[index];
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col">
      <TopBar />
      <div className="mt-auto p-3 md:mt-0 md:min-h-0 md:flex-1 md:p-4 md:pt-0">
        <section className="pointer-events-auto flex max-h-[46dvh] flex-col gap-3 overflow-y-auto rounded-2xl bg-slate-950/75 p-4 ring-1 ring-white/10 backdrop-blur-md md:max-h-full md:w-[340px]">
          <ChapterTabs />
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-lime-300">
              {COPY.chapter[lang].replace("{n}", String(index + 1))}
            </p>
            <h1 className="text-2xl font-bold leading-tight text-white">
              {meta.title[lang]}
              {altOf(lang, meta.title) && <span className="ml-2 text-sm font-normal text-slate-400">{altOf(lang, meta.title)}</span>}
            </h1>
          </div>
          {chapter === "tour" && <TourPanel />}
          {chapter === "serve" && <ServePanel />}
          {chapter === "bounce" && <BouncePanel />}
        </section>
      </div>
      <p className="pointer-events-none absolute bottom-4 right-4 hidden rounded-full bg-slate-950/60 px-3 py-1.5 text-xs text-slate-200 backdrop-blur md:block">
        {COPY.drag[lang]}
      </p>
    </div>
  );
}
