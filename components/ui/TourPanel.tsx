"use client";

import { useApp } from "@/lib/store";
import { ZONES, ZONE_BY_ID, type Bilingual } from "@/lib/zones";
import { altOf } from "./shared";

const COPY = {
  intro: {
    zh: "點場地上的任何區域，或從清單選一個，看它叫什麼、有什麼規則。",
    en: "Click any part of the court, or pick one from the list, to see what it is called and which rules apply.",
  },
  overview: { zh: "回到全景", en: "Back to overview" },
} satisfies Record<string, Bilingual>;

function ZoneDetail() {
  const selected = useApp((s) => s.selected);
  const lang = useApp((s) => s.lang);
  const select = useApp((s) => s.select);
  if (!selected) {
    return <p className="text-sm leading-relaxed text-slate-300">{COPY.intro[lang]}</p>;
  }
  const zone = ZONE_BY_ID[selected];
  return (
    <div>
      <h2 className="text-xl font-bold leading-snug text-white">{zone.name[lang]}</h2>
      {altOf(lang, zone.name) && <p className="text-sm text-lime-200">{altOf(lang, zone.name)}</p>}
      <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{zone.desc[lang]}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {zone.facts.map((f) => (
          <li key={f.en} className="rounded-md bg-white/10 px-2 py-1 text-xs tabular-nums text-slate-100">
            {f[lang]}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => select(null)}
        className="mt-3 text-sm font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
      >
        ← {COPY.overview[lang]}
      </button>
    </div>
  );
}

function ZoneList() {
  const selected = useApp((s) => s.selected);
  const lang = useApp((s) => s.lang);
  const select = useApp((s) => s.select);
  const hover = useApp((s) => s.hover);
  return (
    <ul className="flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
      {ZONES.map((z) => {
        const active = selected === z.id;
        return (
          <li key={z.id} className="shrink-0">
            <button
              type="button"
              onClick={() => select(z.id)}
              onMouseEnter={() => hover(z.id)}
              onMouseLeave={() => hover(null)}
              aria-pressed={active}
              className={`flex w-full items-baseline gap-2 rounded-xl px-3 py-2 text-left transition ${
                active ? "bg-lime-300 text-slate-950" : "bg-white/5 text-white hover:bg-white/15"
              }`}
            >
              <span className="whitespace-nowrap text-sm font-semibold">{z.name[lang]}</span>
              {altOf(lang, z.name) && (
                <span className={`hidden whitespace-nowrap text-xs md:inline ${active ? "text-slate-700" : "text-slate-400"}`}>
                  {altOf(lang, z.name)}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function TourPanel() {
  return (
    <>
      <ZoneList />
      <div className="border-t border-white/10 pt-3">
        <ZoneDetail />
      </div>
    </>
  );
}
