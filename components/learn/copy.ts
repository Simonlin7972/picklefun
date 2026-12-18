import type { Text } from "@/lib/i18n";

/** The words around an article, in every language: the article itself is in content/learn. */
export const LEARN_COPY = {
  learn: { zh: "學匹克球", en: "Learn pickleball", ja: "ピックルボールを学ぶ", vi: "Học pickleball", es: "Aprende pickleball", ko: "피클볼 배우기" },
  learnDescription: {
    zh: "匹克球規則、計分和打法，一篇講清楚一件事，每篇都能開到 3D 球場自己轉角度看。",
    en: "Pickleball rules, scoring and play, one thing per article, each one opening on the 3D court so you can see it from any angle.",
    ja: "ピックルボールのルール、スコア、プレーを1記事1テーマで解説。どの記事も3Dコートで好きな角度から確認できます。",
    vi: "Luật, cách tính điểm và lối chơi pickleball, mỗi bài nói rõ một điều, và bài nào cũng mở được trên sân 3D để bạn xem từ mọi góc.",
    es: "Reglas, puntuación y juego del pickleball, un tema por artículo, y cada uno se abre en la pista 3D para verlo desde cualquier ángulo.",
    ko: "피클볼 규칙, 점수, 플레이를 한 글에 한 가지씩 설명해요. 모든 글은 3D 코트에서 원하는 각도로 돌려 볼 수 있어요.",
  },
  allArticles: { zh: "全部文章", en: "All articles", ja: "記事一覧", vi: "Tất cả bài viết", es: "Todos los artículos", ko: "전체 글" },
  updated: { zh: "最後更新", en: "Last updated", ja: "最終更新", vi: "Cập nhật lần cuối", es: "Última actualización", ko: "최종 업데이트" },
  rules: {
    zh: "依 {rules} 規則",
    en: "Checked against the {rules} rules",
    ja: "{rules} のルールに準拠",
    vi: "Theo luật {rules}",
    es: "Según el reglamento de {rules}",
    ko: "{rules} 규칙 기준",
  },
  related: { zh: "延伸閱讀", en: "Keep reading", ja: "あわせて読みたい", vi: "Đọc tiếp", es: "Sigue leyendo", ko: "이어서 읽기" },
  faq: { zh: "常見問題", en: "Questions", ja: "よくある質問", vi: "Câu hỏi thường gặp", es: "Preguntas frecuentes", ko: "자주 묻는 질문" },
  open3d: {
    zh: "在 3D 球場自己轉角度看",
    en: "Watch it on the 3D court",
    ja: "3Dコートで好きな角度から見る",
    vi: "Xem trên sân 3D",
    es: "Verlo en la pista 3D",
    ko: "3D 코트에서 원하는 각도로 보기",
  },
  newTab: { zh: "開新分頁", en: "Opens in a new tab", ja: "新しいタブで開きます", vi: "Mở trong tab mới", es: "Se abre en una pestaña nueva", ko: "새 탭에서 열림" },
  ok: { zh: "合法", en: "Legal", ja: "正しい", vi: "Hợp lệ", es: "Legal", ko: "정상" },
  fault: { zh: "犯規", en: "Fault", ja: "フォルト", vi: "Lỗi", es: "Falta", ko: "폴트" },
  play: { zh: "播放", en: "Play", ja: "再生", vi: "Phát", es: "Reproducir", ko: "재생" },
  pause: { zh: "暫停", en: "Pause", ja: "一時停止", vi: "Tạm dừng", es: "Pausar", ko: "일시정지" },
  guide: { zh: "看圖文說明", en: "Read the guide", ja: "解説記事を読む", vi: "Đọc bài hướng dẫn", es: "Leer la guía", ko: "설명 글 읽기" },
  rulesCard: { zh: "規則術語速查", en: "Rules and terms", ja: "ルールと用語", vi: "Luật và thuật ngữ", es: "Reglas y términos", ko: "규칙과 용어" },
  rulesCardSub: {
    zh: "一頁看完所有規則和術語，可以印出來帶去球場",
    en: "Every rule and term on one page, ready to print for the court",
    ja: "ルールと用語を1ページに。印刷してコートへ",
    vi: "Mọi luật và thuật ngữ trên một trang, in ra mang theo ra sân",
    es: "Todas las reglas y términos en una página, para imprimir y llevar a la pista",
    ko: "모든 규칙과 용어를 한 페이지에. 인쇄해서 코트에 가져가세요",
  },
} satisfies Record<string, Text>;
