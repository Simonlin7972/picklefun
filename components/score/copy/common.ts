import type { Text } from "@/lib/i18n";

/**
 * Words the whole scoreboard shares. Each part of it keeps its own words in a file beside this
 * one (setup.ts, rotation.ts, play.ts…). Every text is written in Traditional Chinese, English,
 * Japanese, Vietnamese, Spanish and Korean; Simplified Chinese is made from the Traditional.
 *
 * Terms, kept the same everywhere:
 *   計分器 Scoreboard · 打一場 One match · 輪流打 Rotation (open play) · 交流 Mixer · 贏的留下 Winners stay
 *   常打的球友 Regulars · 程度 Level · 新手／中等／強 Beginner／Intermediate／Strong
 *   發球 serve · 發球員 server · 報分 score call · 局 game · 場 match/game on a court · 面（場地）court
 */
/** The page's title. It leads with what people search for, as the home page's does (lib/site.ts). */
export const PAGE_TITLE: Text = {
  zh: "匹克球計分器｜免費線上計分板，自動報分 | PickleFun",
  en: "Pickleball Score Keeper: Free Online Scoreboard | PickleFun",
  ja: "ピックルボールの点数アプリ｜無料スコアボード | PickleFun",
  vi: "App tính điểm pickleball miễn phí, bảng điểm online | PickleFun",
  es: "Marcador de pickleball online gratis | PickleFun",
  ko: "피클볼 점수 앱: 무료 온라인 점수판 | PickleFun",
};

export const COMMON = {
  scoreboard: { zh: "計分器", en: "Scoreboard", ja: "スコアボード", vi: "Bảng điểm", es: "Marcador", ko: "점수판" },
  loading: { zh: "載入計分器…", en: "Loading the scoreboard…", ja: "スコアボードを読み込み中…", vi: "Đang tải bảng điểm…", es: "Cargando el marcador…", ko: "점수판 불러오는 중…" },
  back: { zh: "返回", en: "Back", ja: "戻る", vi: "Quay lại", es: "Atrás", ko: "뒤로" },
  cancel: { zh: "取消", en: "Cancel", ja: "キャンセル", vi: "Hủy", es: "Cancelar", ko: "취소" },
  save: { zh: "儲存", en: "Save", ja: "保存", vi: "Lưu", es: "Guardar", ko: "저장" },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" },
  more: { zh: "更多", en: "More", ja: "その他", vi: "Thêm", es: "Más", ko: "더 보기" },
  level: { zh: "程度", en: "Level", ja: "レベル", vi: "Trình độ", es: "Nivel", ko: "실력" },
  // Short, as they sit on a small chip beside a name.
  level1: { zh: "新手", en: "New", ja: "初級", vi: "Mới", es: "Inicio", ko: "초보" },
  level2: { zh: "中等", en: "Mid", ja: "中級", vi: "Khá", es: "Medio", ko: "중급" },
  level3: { zh: "強", en: "Strong", ja: "上級", vi: "Giỏi", es: "Alto", ko: "상급" },
  levelOf: { zh: "{name}的程度：{level}，點一下換", en: "{name}'s level: {level}. Tap to change", ja: "{name}のレベル：{level}。タップで変更", vi: "Trình độ của {name}: {level}. Chạm để đổi", es: "Nivel de {name}: {level}. Toca para cambiar", ko: "{name}의 실력: {level}. 탭해서 바꾸기" },
  notSet: { zh: "沒填", en: "not set", ja: "未設定", vi: "chưa chọn", es: "sin indicar", ko: "미설정" },
  toLessons: { zh: "回到 PickleFun 3D 教學", en: "Back to the PickleFun 3D lessons", ja: "PickleFun 3D レッスンへ戻る", vi: "Về bài học 3D PickleFun", es: "Volver a las lecciones 3D de PickleFun", ko: "PickleFun 3D 레슨으로 돌아가기" },
  points: { zh: "{n} 分", en: "{n} points", ja: "{n}点", vi: "{n} điểm", es: "{n} puntos", ko: "{n}점" },
} satisfies Record<string, Text>;
