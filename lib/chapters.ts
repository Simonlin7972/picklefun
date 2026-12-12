import type { ChapterId } from "./store";
import type { Bilingual } from "./zones";

export type Chapter = { id: ChapterId; title: Bilingual; short: Bilingual };

export const CHAPTERS: Chapter[] = [
  { id: "tour", title: { zh: "場地導覽", en: "Court tour", ja: "コート案内", vi: "Tham quan sân", es: "Recorrido por la pista", ko: "코트 둘러보기" }, short: { zh: "場地", en: "Court", ja: "コート", vi: "Sân", es: "Pista", ko: "코트" } },
  { id: "serve", title: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" }, short: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" } },
  { id: "bounce", title: {
    zh: "雙彈跳規則",
    en: "Two-bounce rule",
    ja: "ツーバウンドルール",
    vi: "Luật hai lần nảy",
    es: "Regla del doble bote",
    ko: "더블 바운스 룰",
  }, short: { zh: "雙彈跳", en: "Bounce", ja: "バウンド", vi: "Nảy", es: "Bote", ko: "바운스" } },
  { id: "kitchen", title: { zh: "廚房規則", en: "Kitchen rules", ja: "キッチンのルール", vi: "Luật bếp", es: "Reglas de la cocina", ko: "키친 규칙" }, short: { zh: "廚房", en: "Kitchen", ja: "キッチン", vi: "Bếp", es: "Cocina", ko: "키친" } },
  { id: "strokes", title: { zh: "擊球", en: "Strokes", ja: "ショット", vi: "Cú đánh", es: "Golpes", ko: "샷" }, short: { zh: "擊球", en: "Strokes", ja: "ショット", vi: "Cú đánh", es: "Golpes", ko: "샷" } },
  { id: "position", title: { zh: "站位", en: "Positioning", ja: "ポジショニング", vi: "Vị trí đứng", es: "Posicionamiento", ko: "포지셔닝" }, short: { zh: "站位", en: "Position", ja: "位置", vi: "Vị trí", es: "Posición", ko: "위치" } },
  { id: "score", title: { zh: "計分", en: "Scoring", ja: "スコアの数え方", vi: "Tính điểm", es: "Puntuación", ko: "점수 계산" }, short: { zh: "計分", en: "Score", ja: "スコア", vi: "Điểm", es: "Puntos", ko: "점수" } },
  { id: "cases", title: {
    zh: "常見狀況",
    en: "Common situations",
    ja: "よくある場面",
    vi: "Tình huống thường gặp",
    es: "Situaciones comunes",
    ko: "자주 있는 상황",
  }, short: { zh: "狀況", en: "Plays", ja: "場面", vi: "Tình huống", es: "Jugadas", ko: "상황" } },
  { id: "quiz", title: { zh: "練習題", en: "Practice", ja: "練習問題", vi: "Luyện tập", es: "Práctica", ko: "연습 문제" }, short: { zh: "練習", en: "Quiz", ja: "練習", vi: "Luyện tập", es: "Práctica", ko: "퀴즈" } },
];

/** The chapters that teach, as opposed to the practice at the end: these count toward progress. */
export const LESSONS = CHAPTERS.filter((c) => c.id !== "quiz").map((c) => c.id);
