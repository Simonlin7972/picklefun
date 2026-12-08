import type { ChapterId } from "./store";
import type { Bilingual } from "./zones";

export type Chapter = { id: ChapterId; title: Bilingual; short: Bilingual };

export const CHAPTERS: Chapter[] = [
  { id: "tour", title: { zh: "場地導覽", en: "Court tour" }, short: { zh: "場地", en: "Court" } },
  { id: "serve", title: { zh: "發球", en: "Serve" }, short: { zh: "發球", en: "Serve" } },
  { id: "bounce", title: { zh: "雙彈跳規則", en: "Two-bounce rule" }, short: { zh: "雙彈跳", en: "Two-bounce" } },
];
