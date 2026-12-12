import type { Text } from "./i18n";

/** The site's name, on its own: the brand in titles and structured data. */
export const SITE_NAME = "PickleFun";

/**
 * The home page's title in each language. It leads with what people search for
 * (the rules, in 3D) and ends with the brand, which the tab and search results cut last.
 */
export const SITE_TITLE: Text = {
  zh: "匹克球規則 3D 互動教學｜匹克坊 PickleFun",
  en: "Pickleball Rules in 3D, Made Easy | PickleFun",
  ja: "ピックルボールのルールを3Dでわかりやすく | PickleFun",
  vi: "Luật pickleball dễ hiểu trên sân 3D | PickleFun",
  es: "Reglas del pickleball en 3D, fáciles de entender | PickleFun",
  ko: "피클볼 규칙을 3D로 쉽게 | PickleFun",
};

export const SITE_DESCRIPTION: Text = {
  zh: "在 3D 球場上看懂匹克球規則：發球、雙彈跳、廚房區、計分怎麼念，再打一場模擬比賽。免費，打開就能學。",
  en: "Learn pickleball rules on an interactive 3D court: the serve, the two-bounce rule, the kitchen and how to keep score, then play a practice game. Free, right in your browser.",
  ja: "3Dコートでピックルボールのルールをわかりやすく。サーブ、ツーバウンドルール、キッチン、点数の数え方を見て学び、模擬試合もできます。ブラウザで無料。",
  vi: "Học luật pickleball dễ hiểu trên sân 3D: giao bóng, luật hai lần nảy, vùng bếp và cách tính điểm, rồi chơi thử một trận mô phỏng. Miễn phí, ngay trên trình duyệt.",
  es: "Aprende las reglas del pickleball en una pista 3D interactiva: el saque, la regla del doble bote, la cocina y cómo se cuentan los puntos, y juega un partido de práctica. Gratis, en tu navegador.",
  ko: "인터랙티브 3D 코트에서 피클볼 규칙을 배워요. 서브, 더블 바운스 룰, 키친, 점수 세는 법을 익히고 모의 경기도 해 보세요. 브라우저에서 무료로.",
};

/**
 * The home page's one heading. The course shows chapter names, not a page title, so this
 * is for screen readers and search engines, and says what the whole page is.
 */
export const SITE_HEADING: Text = {
  zh: "看 3D 球場學匹克球規則",
  en: "Learn pickleball rules on a 3D court",
  ja: "3Dコートで学ぶピックルボールのルール",
  vi: "Học luật pickleball trên sân 3D",
  es: "Aprende las reglas del pickleball en una pista 3D",
  ko: "3D 코트로 배우는 피클볼 규칙",
};
