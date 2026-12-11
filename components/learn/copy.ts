import type { Text } from "@/lib/i18n";

/** The words around an article, in every language: the article itself is in content/learn. */
export const LEARN_COPY = {
  learn: { zh: "學匹克球", en: "Learn pickleball", ja: "ピックルボールを学ぶ", vi: "Học pickleball", es: "Aprende pickleball" },
  learnDescription: {
    zh: "匹克球規則、計分和打法，一篇講清楚一件事，每篇都能開到 3D 球場自己轉角度看。",
    en: "Pickleball rules, scoring and play, one thing per article, each one opening on the 3D court so you can see it from any angle.",
    ja: "ピックルボールのルール、スコア、プレーを1記事1テーマで解説。どの記事も3Dコートで好きな角度から確認できます。",
    vi: "Luật, cách tính điểm và lối chơi pickleball, mỗi bài nói rõ một điều, và bài nào cũng mở được trên sân 3D để bạn xem từ mọi góc.",
    es: "Reglas, puntuación y juego del pickleball, un tema por artículo, y cada uno se abre en la pista 3D para verlo desde cualquier ángulo.",
  },
  updated: { zh: "最後更新", en: "Last updated", ja: "最終更新", vi: "Cập nhật lần cuối", es: "Última actualización" },
  rules: {
    zh: "依 {rules} 規則",
    en: "Checked against the {rules} rules",
    ja: "{rules} のルールに準拠",
    vi: "Theo luật {rules}",
    es: "Según el reglamento de {rules}",
  },
  related: { zh: "延伸閱讀", en: "Keep reading", ja: "あわせて読みたい", vi: "Đọc tiếp", es: "Sigue leyendo" },
  faq: { zh: "常見問題", en: "Questions", ja: "よくある質問", vi: "Câu hỏi thường gặp", es: "Preguntas frecuentes" },
  open3d: {
    zh: "在 3D 球場自己轉角度看",
    en: "Watch it on the 3D court",
    ja: "3Dコートで好きな角度から見る",
    vi: "Xem trên sân 3D",
    es: "Verlo en la pista 3D",
  },
  newTab: { zh: "開新分頁", en: "Opens in a new tab", ja: "新しいタブで開きます", vi: "Mở trong tab mới", es: "Se abre en una pestaña nueva" },
  ok: { zh: "合法", en: "Legal", ja: "正しい", vi: "Hợp lệ", es: "Legal" },
  fault: { zh: "犯規", en: "Fault", ja: "フォルト", vi: "Lỗi", es: "Falta" },
  play: { zh: "播放", en: "Play", ja: "再生", vi: "Phát", es: "Reproducir" },
  pause: { zh: "暫停", en: "Pause", ja: "一時停止", vi: "Tạm dừng", es: "Pausar" },
  guide: { zh: "看圖文說明", en: "Read the guide", ja: "解説記事を読む", vi: "Đọc bài hướng dẫn", es: "Leer la guía" },
  court: { zh: "3D 球場", en: "3D court", ja: "3Dコート", vi: "Sân 3D", es: "Pista 3D" },
  rulesCard: { zh: "規則術語速查", en: "Rules and terms", ja: "ルールと用語", vi: "Luật và thuật ngữ", es: "Reglas y términos" },
  rulesCardSub: {
    zh: "一頁看完所有規則和術語，可以印出來帶去球場",
    en: "Every rule and term on one page, ready to print for the court",
    ja: "ルールと用語を1ページに。印刷してコートへ",
    vi: "Mọi luật và thuật ngữ trên một trang, in ra mang theo ra sân",
    es: "Todas las reglas y términos en una página, para imprimir y llevar a la pista",
  },
} satisfies Record<string, Text>;
