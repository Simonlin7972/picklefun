"use client";

import { useApp } from "@/lib/store";
import { ZONES, ZONE_BY_ID, type Bilingual } from "@/lib/zones";
import { ChevronLeft } from "./icons";
import { altOf, MORE } from "./shared";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const COPY = {
  intro: {
    zh: "點場地上的任何區域，或從清單選一個，看它叫什麼、有什麼規則。",
    en: "Click any part of the court, or pick one from the list, to see what it is called and which rules apply.",
    ja: "コートのどこかをクリックするか、リストから選ぶと、その名前とルールがわかります。",
    vi: "Nhấp vào bất kỳ vùng nào trên sân, hoặc chọn từ danh sách, để xem tên gọi và luật liên quan.",
    es: "Haz clic en cualquier zona de la pista, o elige una de la lista, para ver cómo se llama y qué reglas tiene.",
    ko: "코트의 아무 곳이나 클릭하거나 목록에서 하나를 고르면, 이름과 적용되는 규칙을 볼 수 있어요.",
  },
  overview: { zh: "回到全景", en: "Back to overview", ja: "全体表示に戻る", vi: "Về toàn cảnh", es: "Volver a la vista general", ko: "전체 보기로 돌아가기" },
} satisfies Record<string, Bilingual>;

function ZoneDetail() {
  const selected = useApp((s) => s.selected);
  const lang = useLang();
  const select = useApp((s) => s.select);
  if (!selected) {
    return <p className="text-sm leading-relaxed text-ink-secondary">{tr(COPY.intro, lang)}</p>;
  }
  const zone = ZONE_BY_ID[selected];
  return (
    <div>
      <h2 className="text-xl font-bold leading-snug text-ink">{tr(zone.name, lang)}</h2>
      {altOf(lang, zone.name) && <p className="text-sm text-accent-soft">{altOf(lang, zone.name)}</p>}
      <p className="mt-2.5 text-sm leading-relaxed text-ink-body">{tr(zone.desc, lang)}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {zone.facts.map((f) => (
          <li key={f.en} className="rounded-md bg-fill-strong px-2 py-1 text-xs tabular-nums text-ink-strong">
            {tr(f, lang)}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => select(null)}
        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline pointer-coarse:mt-1 pointer-coarse:min-h-11"
      >
        <ChevronLeft className="h-4 w-4" />
        {tr(COPY.overview, lang)}
      </button>
    </div>
  );
}

function ZoneList() {
  const selected = useApp((s) => s.selected);
  const lang = useLang();
  const select = useApp((s) => s.select);
  const hover = useApp((s) => s.hover);
  return (
    // On a phone the court itself is the list; these wait until the sheet is pulled up.
    <ul className={`flex flex-wrap gap-1.5 md:flex-col md:flex-nowrap ${MORE}`}>
      {ZONES.map((z) => {
        const active = selected === z.id;
        return (
          <li key={z.id}>
            <button
              type="button"
              onClick={() => select(z.id)}
              onMouseEnter={() => hover(z.id)}
              onMouseLeave={() => hover(null)}
              aria-pressed={active}
              className={`group/zone flex w-full items-baseline gap-2 rounded-xl px-3 py-2 text-left transition pointer-coarse:py-3 ${
                active ? "bg-accent text-on-accent" : "bg-fill text-ink hover:bg-white/15"
              }`}
            >
              <span className="whitespace-nowrap text-sm font-semibold">{tr(z.name, lang)}</span>
              {/* The English term waits for the pointer (or the keyboard), as in the lesson steps, so the list reads clean. On one line, cut short if need be, so the row never changes height. */}
              {altOf(lang, z.name) && (
                <span
                  title={altOf(lang, z.name) ?? undefined}
                  className={`hidden min-w-0 flex-1 truncate text-xs opacity-0 transition-opacity group-hover/zone:opacity-100 group-focus-visible/zone:opacity-100 md:pointer-fine:inline ${
                    active ? "text-slate-700" : "text-ink-caption"
                  }`}
                >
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
      {/* A phone leads with what the tapped part of the court is. */}
      <div className="max-md:order-first md:border-t md:border-hairline md:pt-3">
        <ZoneDetail />
      </div>
    </>
  );
}
