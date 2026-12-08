import type { ChapterId } from "./store";
import type { Bilingual } from "./zones";

export type Chapter = { id: ChapterId; title: Bilingual; short: Bilingual };

export const CHAPTERS: Chapter[] = [
  { id: "tour", title: { zh: "場地導覽", en: "Court tour" }, short: { zh: "場地", en: "Court" } },
  { id: "serve", title: { zh: "發球", en: "Serve" }, short: { zh: "發球", en: "Serve" } },
  { id: "bounce", title: { zh: "雙彈跳規則", en: "Two-bounce rule" }, short: { zh: "雙彈跳", en: "Bounce" } },
  { id: "kitchen", title: { zh: "廚房規則", en: "Kitchen rules" }, short: { zh: "廚房", en: "Kitchen" } },
  { id: "score", title: { zh: "計分", en: "Scoring" }, short: { zh: "計分", en: "Score" } },
  { id: "cases", title: { zh: "常見狀況", en: "Common situations" }, short: { zh: "狀況", en: "Plays" } },
  { id: "glossary", title: { zh: "術語表", en: "Glossary" }, short: { zh: "術語", en: "Terms" } },
];
