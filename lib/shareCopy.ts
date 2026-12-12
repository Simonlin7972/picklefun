import type { Text } from "./i18n";

/**
 * The words on each page's share picture (lib/shareCard.tsx): a short name, a line about what
 * the page does, and small print. Kept short, as they sit beside the court at a large size.
 * Simplified Chinese is made from the Traditional by tr().
 */
export type ShareText = { title: Text; line: Text; note: Text; alt: Text };

export const HOME_SHARE: ShareText = {
  title: { zh: "匹克球入門指南", en: "Pickleball in 3D", ja: "ピックルボール入門", vi: "Nhập môn pickleball", es: "Pickleball en 3D", ko: "3D 피클볼 입문" },
  line: {
    zh: "在 3D 球場上看懂規則",
    en: "See the rules on a real court",
    ja: "3Dコートでルールがわかる",
    vi: "Hiểu luật ngay trên sân 3D",
    es: "Entiende las reglas en una pista real",
    ko: "3D 코트에서 규칙을 한눈에",
  },
  note: {
    zh: "發球・雙彈跳・廚房・計分・模擬比賽",
    en: "Serve · Two-bounce · Kitchen · Scoring · Practice game",
    ja: "サーブ・キッチン・スコア・模擬試合",
    vi: "Giao bóng · Hai lần nảy · Bếp · Tính điểm · Trận thử",
    es: "Saque · Doble bote · Cocina · Puntos · Partido de práctica",
    ko: "서브 · 더블 바운스 · 키친 · 점수 · 모의 경기",
  },
  alt: {
    zh: "PickleFun 匹克坊：匹克球入門指南，背景是公園裡的 3D 雙打球場",
    en: "PickleFun: pickleball in 3D, a doubles game on a park court",
    ja: "PickleFun：ピックルボール入門、公園の3Dダブルスコート",
    vi: "PickleFun: nhập môn pickleball, sân đôi 3D trong công viên",
    es: "PickleFun: pickleball en 3D, un partido de dobles en una pista del parque",
    ko: "PickleFun: 피클볼 입문 가이드, 배경은 공원의 3D 복식 코트",
  },
};

export const RULES_SHARE: ShareText = {
  title: { zh: "規則速查", en: "Rules at a glance", ja: "ルール早見表", vi: "Tra cứu nhanh luật", es: "Reglas de un vistazo", ko: "규칙 한눈에 보기" },
  line: {
    zh: "一張看懂雙打規則",
    en: "Doubles rules on one page",
    ja: "ダブルスのルールを1枚で",
    vi: "Luật đánh đôi trong một trang",
    es: "Las reglas de dobles en una página",
    ko: "복식 규칙을 한 장으로",
  },
  note: {
    zh: "發球・雙彈跳・廚房・計分・界線・術語",
    en: "Serve · Two-bounce · Kitchen · Scoring · Lines, plus the terms",
    ja: "サーブ・キッチン・スコア・ライン・用語",
    vi: "Giao bóng · Hai lần nảy · Bếp · Tính điểm · Vạch sân, kèm thuật ngữ",
    es: "Saque · Doble bote · Cocina · Puntos · Líneas, con los términos",
    ko: "서브 · 더블 바운스 · 키친 · 점수 · 라인 · 용어",
  },
  alt: {
    zh: "匹克球規則速查：一張看懂雙打規則的卡片，背景是 3D 球場",
    en: "Pickleball rules at a glance: a one-page card of the doubles rules over a 3D court",
    ja: "ピックルボールのルール早見表：ダブルスのルールを1枚にまとめたカードと3Dコート",
    vi: "Tra cứu nhanh luật pickleball: thẻ luật đánh đôi trên nền sân 3D",
    es: "Reglas de pickleball de un vistazo: una tarjeta con las reglas de dobles sobre una pista 3D",
    ko: "피클볼 규칙 한눈에 보기: 복식 규칙을 한 장에 담은 카드, 배경은 3D 코트",
  },
};

export const LEARN_SHARE: ShareText = {
  title: { zh: "學匹克球", en: "Learn pickleball", ja: "ピックルボールを学ぶ", vi: "Học pickleball", es: "Aprende pickleball", ko: "피클볼 배우기" },
  line: {
    zh: "規則和打法，一篇講一件事",
    en: "Rules and play, one thing at a time",
    ja: "ルールと打ち方を1記事に1つずつ",
    vi: "Luật và cách chơi, mỗi bài một chuyện",
    es: "Reglas y juego, un tema por artículo",
    ko: "규칙과 플레이, 한 글에 하나씩",
  },
  note: {
    zh: "每篇都能開到 3D 球場自己轉角度看",
    en: "Every article opens on the 3D court",
    ja: "どの記事も3Dコートで確かめられる",
    vi: "Bài nào cũng mở được trên sân 3D",
    es: "Cada artículo se abre en la pista 3D",
    ko: "모든 글을 3D 코트로 확인",
  },
  alt: {
    zh: "學匹克球：規則和打法的文章，背景是 3D 球場",
    en: "Learn pickleball: articles on the rules and play, over a 3D court",
    ja: "ピックルボールを学ぶ：ルールと打ち方の記事と3Dコート",
    vi: "Học pickleball: các bài về luật và cách chơi trên nền sân 3D",
    es: "Aprende pickleball: artículos sobre las reglas y el juego sobre una pista 3D",
    ko: "피클볼 배우기: 규칙과 플레이 방법을 다룬 글, 배경은 3D 코트",
  },
};

/** The small print on every article's picture. */
export const ARTICLE_NOTE: Text = {
  zh: "匹克坊文章・附 3D 球場示範",
  en: "A PickleFun article, with a 3D court demo",
  ja: "PickleFun の記事・3Dコートのデモつき",
  vi: "Bài viết PickleFun, có minh họa sân 3D",
  es: "Un artículo de PickleFun, con demostración en pista 3D",
  ko: "PickleFun 글 · 3D 코트 데모 포함",
};

/**
 * Stills for articles whose cover another article already uses, so no two links look alike.
 * Any other article shows its cover.
 */
export const ARTICLE_SHARE_STILL: Record<string, string> = {
  "pickleball-rules": "serve-baseline",
  scoring: "serve-wrong-court",
};

/**
 * An article's title split for its picture: "匹克球雙彈跳規則：前兩球為什麼一定要等落地" gives
 * "雙彈跳規則" over "前兩球為什麼一定要等落地". The sport's name is already beside the logo.
 */
export function articleShareTitle(title: string): { title: string; line: string } {
  const [head, ...rest] = title.split(/[：:]/);
  const short = head.replace(/^(匹克球|Pickleball)\s*/i, "").trim() || head.trim();
  return { title: short, line: rest.join("：").trim() };
}
