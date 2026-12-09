import type { ChapterId } from "./store";
import type { Bilingual } from "./zones";

export type Chapter = { id: ChapterId; title: Bilingual; short: Bilingual };

export const CHAPTERS: Chapter[] = [
  { id: "tour", title: { zh: "場地導覽", en: "Court tour" }, short: { zh: "場地", en: "Court" } },
  { id: "serve", title: { zh: "發球", en: "Serve" }, short: { zh: "發球", en: "Serve" } },
  { id: "bounce", title: { zh: "雙彈跳規則", en: "Two-bounce rule" }, short: { zh: "雙彈跳", en: "Bounce" } },
  { id: "kitchen", title: { zh: "廚房規則", en: "Kitchen rules" }, short: { zh: "廚房", en: "Kitchen" } },
  { id: "strokes", title: { zh: "擊球", en: "Strokes" }, short: { zh: "擊球", en: "Strokes" } },
  { id: "position", title: { zh: "站位", en: "Positioning" }, short: { zh: "站位", en: "Position" } },
  { id: "score", title: { zh: "計分", en: "Scoring" }, short: { zh: "計分", en: "Score" } },
  { id: "cases", title: { zh: "常見狀況", en: "Common situations" }, short: { zh: "狀況", en: "Plays" } },
  { id: "quiz", title: { zh: "練習題", en: "Practice" }, short: { zh: "練習", en: "Quiz" } },
];

/** The chapters that teach, as opposed to the practice at the end: these count toward progress. */
export const LESSONS = CHAPTERS.filter((c) => c.id !== "quiz").map((c) => c.id);
