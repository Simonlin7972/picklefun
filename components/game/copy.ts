import type { CallCode, DrillId } from "@/lib/game/drills";
import type { Feedback, Level, Mode } from "@/lib/game/practice";
import type { ShotKind } from "@/lib/game/shot";
import { isChinese, type Lang, type Text } from "@/lib/i18n";

/**
 * Every word Finger Pickle shows, in each language the site speaks. Simplified Chinese is made
 * from the Traditional. In a tip, **…** is picked out in the accent colour and ^^…^^ in the
 * power meter's gold; {…} is filled in where it is used.
 */
export const COPY = {
  game: { zh: "手指匹克", en: "Finger Pickle", ja: "フィンガーピックル", vi: "Finger Pickle", es: "Finger Pickle", ko: "핑거 피클" },
  pageTitle: { zh: "手指匹克遊戲 | PickleFun", en: "Finger Pickle | PickleFun", ja: "フィンガーピックル | PickleFun", vi: "Finger Pickle | PickleFun", es: "Finger Pickle | PickleFun", ko: "핑거 피클 | PickleFun" },
  loading: { zh: "{venue}球場準備中…", en: "Getting {venue} ready…", ja: "{venue}のコートを準備中…", vi: "Đang chuẩn bị sân {venue}…", es: "Preparando {venue}…", ko: "{venue} 코트 준비 중…" },

  score: { zh: "分數", en: "Score", ja: "スコア", vi: "Điểm", es: "Puntos", ko: "점수" },
  streak: { zh: "連續回擊 {n}", en: "{n} in a row", ja: "連続リターン {n}", vi: "Đỡ liên tiếp {n}", es: "{n} seguidas", ko: "연속 리턴 {n}" },
  ready: { zh: "大招就緒", en: "Power shot ready", ja: "必殺ショット準備OK", vi: "Sẵn sàng cú đặc biệt", es: "Golpe especial listo", ko: "필살 샷 준비 완료" },
  power: { zh: "大招能量 {n} / {max}", en: "Power {n} of {max}", ja: "必殺ゲージ {n} / {max}", vi: "Năng lượng {n} / {max}", es: "Energía {n} de {max}", ko: "필살 게이지 {n} / {max}" },
  best: { zh: "最佳", en: "Best", ja: "ベスト", vi: "Cao nhất", es: "Récord", ko: "최고" },
  bestN: { zh: "最佳 {n}", en: "Best {n}", ja: "ベスト {n}", vi: "Cao nhất {n}", es: "Récord {n}", ko: "최고 {n}" },
  balls: { zh: "剩 {n} 顆球", en: "{n} balls left", ja: "残り {n} 球", vi: "Còn {n} bóng", es: "Quedan {n} pelotas", ko: "남은 공 {n}개" },
  powerPoint: { zh: "大招得分", en: "Power point!", ja: "必殺ショットで得点！", vi: "Ghi điểm đặc biệt!", es: "¡Punto especial!", ko: "필살 샷으로 득점!" },
  replay: { zh: "重播", en: "Replay", ja: "リプレイ", vi: "Phát lại", es: "Repetición", ko: "리플레이" },
  skipReplay: { zh: "點一下跳過", en: "Tap to skip", ja: "タップでスキップ", vi: "Chạm để bỏ qua", es: "Toca para saltar", ko: "탭해서 건너뛰기" },
  savedYour: {
    zh: "對手救起你的{shot}，快補一拍",
    en: "They got your {shot} back: finish it!",
    ja: "{shot}を返された、もう一打！",
    vi: "Đối thủ đỡ được {shot}, đánh tiếp ngay!",
    es: "Te devolvieron el {shot}: ¡remata!",
    ko: "상대가 {shot}도 받아냈어요, 마무리해요!",
  },

  pause: { zh: "暫停", en: "Pause", ja: "一時停止", vi: "Tạm dừng", es: "Pausa", ko: "일시정지" },
  paused: { zh: "暫停練習", en: "Paused", ja: "一時停止中", vi: "Đang tạm dừng", es: "En pausa", ko: "일시정지됨" },
  resume: { zh: "繼續", en: "Resume", ja: "再開", vi: "Tiếp tục", es: "Seguir", ko: "계속하기" },
  endGame: { zh: "結束這局", en: "End this game", ja: "このゲームを終える", vi: "Kết thúc ván này", es: "Terminar la partida", ko: "이 게임 끝내기" },
  toMenu: { zh: "回遊戲首頁", en: "Back to the start", ja: "スタート画面へ", vi: "Về màn hình đầu", es: "Volver al inicio", ko: "처음 화면으로" },

  gameOver: { zh: "這局結束・{board}", en: "Game over · {board}", ja: "ゲーム終了・{board}", vi: "Hết ván · {board}", es: "Fin de la partida · {board}", ko: "게임 종료 · {board}" },
  newBest: { zh: "新紀錄！", en: "New best!", ja: "新記録！", vi: "Kỷ lục mới!", es: "¡Nuevo récord!", ko: "신기록!" },
  winners: { zh: "致勝球", en: "Winners", ja: "ウィナー", vi: "Điểm thắng", es: "Ganadores", ko: "위너" },
  perfects: { zh: "完美擊球", en: "Perfects", ja: "パーフェクト", vi: "Hoàn hảo", es: "Perfectos", ko: "퍼펙트" },
  combo: { zh: "最長連擊", en: "Best combo", ja: "最長コンボ", vi: "Combo dài nhất", es: "Mejor combo", ko: "최장 콤보" },
  rally: { zh: "最長回合", en: "Longest rally", ja: "最長ラリー", vi: "Loạt dài nhất", es: "Mejor peloteo", ko: "최장 랠리" },
  shareCard: { zh: "分享成績卡", en: "Share your score card", ja: "スコアカードをシェア", vi: "Chia sẻ thẻ điểm", es: "Compartir tu tarjeta", ko: "점수 카드 공유하기" },
  makingCard: { zh: "成績卡製作中…", en: "Making your card…", ja: "カードを作成中…", vi: "Đang tạo thẻ…", es: "Creando tu tarjeta…", ko: "카드 만드는 중…" },
  again: { zh: "再玩一次", en: "Play again", ja: "もう一回", vi: "Chơi lại", es: "Jugar otra vez", ko: "다시 하기" },
  toMenuCourt: { zh: "回遊戲首頁・換場地", en: "Back to the start · change court", ja: "スタート画面へ・コートを変える", vi: "Về màn hình đầu · đổi sân", es: "Volver al inicio · cambiar de pista", ko: "처음 화면으로 · 코트 바꾸기" },

  card: { zh: "成績卡", en: "Score card", ja: "スコアカード", vi: "Thẻ điểm", es: "Tarjeta de puntos", ko: "점수 카드" },
  cardAlt: { zh: "成績卡：{n} 分", en: "Score card: {n} points", ja: "スコアカード：{n}点", vi: "Thẻ điểm: {n} điểm", es: "Tarjeta: {n} puntos", ko: "점수 카드: {n}점" },
  share: { zh: "分享", en: "Share", ja: "シェア", vi: "Chia sẻ", es: "Compartir", ko: "공유하기" },
  saveImage: { zh: "存圖", en: "Save image", ja: "画像を保存", vi: "Lưu ảnh", es: "Guardar", ko: "이미지 저장" },
  holdToSave: {
    zh: "也可以長按圖片儲存",
    en: "Or press and hold the picture to save it",
    ja: "画像を長押ししても保存できます",
    vi: "Hoặc nhấn giữ ảnh để lưu",
    es: "También puedes mantener pulsada la imagen para guardarla",
    ko: "이미지를 길게 눌러도 저장할 수 있어요",
  },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" },
  shareText: {
    zh: "我在手指匹克拿了 {n} 分（{board}），來挑戰我！ {link}",
    en: "I scored {n} in Finger Pickle ({board}). Beat that! {link}",
    ja: "フィンガーピックルで{n}点取ったよ（{board}）。挑戦してみて！ {link}",
    vi: "Mình được {n} điểm trong Finger Pickle ({board}). Thử vượt mình đi! {link}",
    es: "He hecho {n} puntos en Finger Pickle ({board}). ¡Supéralo! {link}",
    ko: "핑거 피클에서 {n}점 냈어요 ({board}). 이길 수 있으면 도전해 봐요! {link}",
  },
  dare: { zh: "來挑戰我！", en: "Beat that!", ja: "挑戦してみて！", vi: "Thử vượt mình đi!", es: "¡Supéralo!", ko: "도전해 봐요!" },

  change: { zh: "更改", en: "Change", ja: "変更", vi: "Đổi", es: "Cambiar", ko: "변경" },
  start: { zh: "開始練習", en: "Start", ja: "スタート", vi: "Bắt đầu", es: "Empezar", ko: "시작" },
  settings: { zh: "設定", en: "Settings", ja: "設定", vi: "Cài đặt", es: "Ajustes", ko: "설정" },
  /** The menu's one button, and the sheet it opens to pick a way to play. */
  play: { zh: "開始遊戲", en: "Play", ja: "プレイ", vi: "Chơi", es: "Jugar", ko: "게임 시작" },
  way: { zh: "玩法", en: "Game mode", ja: "遊び方", vi: "Kiểu chơi", es: "Tipo de juego", ko: "플레이 방식" },
  /** The three ways to play, short enough to sit side by side in the sheet. */
  practice: { zh: "練習模式", en: "Practice", ja: "練習モード", vi: "Luyện tập", es: "Práctica", ko: "연습 모드" },
  practiceAbout: {
    zh: "輕鬆對打，集氣放大招",
    en: "Easy rallies. Fill the meter for a power shot",
    ja: "気軽にラリー。ゲージをためて必殺ショット",
    vi: "Đánh qua lại thoải mái, tích năng lượng để tung cú đặc biệt",
    es: "Peloteo sin presión. Llena la barra y lanza un golpe especial",
    ko: "가볍게 랠리하고, 게이지를 모아 필살기를 쓰세요",
  },
  muted: { zh: "靜音", en: "Muted", ja: "ミュート", vi: "Tắt tiếng", es: "Silencio", ko: "음소거" },
  done: { zh: "完成", en: "Done", ja: "完了", vi: "Xong", es: "Listo", ko: "완료" },
  court: { zh: "場地", en: "Court", ja: "コート", vi: "Sân", es: "Pista", ko: "코트" },
  mode: { zh: "模式", en: "Mode", ja: "モード", vi: "Chế độ", es: "Modo", ko: "모드" },
  difficulty: { zh: "難度", en: "Difficulty", ja: "難易度", vi: "Độ khó", es: "Dificultad", ko: "난이도" },
  sound: { zh: "聲音", en: "Sound", ja: "サウンド", vi: "Âm thanh", es: "Sonido", ko: "사운드" },
  music: { zh: "音樂", en: "Music", ja: "音楽", vi: "Nhạc", es: "Música", ko: "음악" },
  effects: { zh: "音效", en: "Effects", ja: "効果音", vi: "Hiệu ứng", es: "Efectos", ko: "효과음" },
  doublesNote: {
    zh: "你一人打兩個：球往誰去，誰腳下亮圈，就換他揮拍",
    en: "You play both players: whoever the ball heads for lights up, and swings",
    ja: "2人ともあなたが操作。ボールが向かう方の足元が光り、その選手が打ちます",
    vi: "Bạn điều khiển cả hai: bóng đến ai thì người đó sáng vòng dưới chân và vung vợt",
    es: "Controlas a los dos: a quien vaya la pelota se le ilumina el suelo y golpea",
    ko: "두 선수 모두 직접 조작해요. 공이 가는 쪽 선수 발밑이 빛나면 그 선수가 쳐요",
  },
  upright: { zh: "請把手機轉成直向", en: "Turn your phone upright", ja: "スマホを縦向きにしてください", vi: "Hãy xoay dọc điện thoại", es: "Pon el móvil en vertical", ko: "휴대폰을 세로로 돌려 주세요" },
  uprightWhy: {
    zh: "手指匹克要直著拿、單手玩",
    en: "Finger Pickle is played upright, with one hand",
    ja: "フィンガーピックルは縦持ち・片手で遊びます",
    vi: "Finger Pickle được chơi khi cầm dọc, bằng một tay",
    es: "Finger Pickle se juega en vertical y con una mano",
    ko: "핑거 피클은 세로 화면, 한 손으로 즐겨요",
  },
  tip: { zh: "第 {n} 則提示", en: "Tip {n}", ja: "ヒント {n}", vi: "Mẹo {n}", es: "Consejo {n}", ko: "팁 {n}" },

  phoneTitle: { zh: "用手機玩更順手", en: "Better on a phone", ja: "スマホのほうが遊びやすい", vi: "Chơi trên điện thoại sướng hơn", es: "Mejor en el móvil", ko: "휴대폰에서 더 재밌어요" },
  phoneWhy: {
    zh: "掃描直接開始，手指滑比滑鼠拖好打",
    en: "Scan to start: a finger swipes better than a mouse drags",
    ja: "読み取ってすぐスタート。マウスより指のほうが打ちやすい",
    vi: "Quét để chơi ngay, vuốt tay dễ hơn kéo chuột",
    es: "Escanea y juega: el dedo va mejor que el ratón",
    ko: "스캔하고 바로 시작! 마우스보다 손가락이 훨씬 잘 쳐져요",
  },
  phoneCode: { zh: "手指匹克的 QR code", en: "QR code for Finger Pickle", ja: "フィンガーピックルのQRコード", vi: "Mã QR của Finger Pickle", es: "Código QR de Finger Pickle", ko: "핑거 피클 QR 코드" },
} satisfies Record<string, Text>;

/** How to play, one line at a time: on a phone with a finger; on a computer with the keys, or dragging the mouse as a finger swipes. */
export const TIPS: { touch: Text; mouse: Text; keys: Text }[] = [
  {
    touch: {
      zh: "**白圈縮到球上**時，手指往上滑回擊",
      en: "When **the white ring meets the ball**, swipe up to hit",
      ja: "**白い輪がボールに重なったら**、上にスワイプ",
      vi: "Khi **vòng trắng thu vào bóng**, vuốt lên để đánh",
      es: "Cuando **el aro blanco toque la pelota**, desliza hacia arriba",
      ko: "**흰 원이 공과 겹치면** 위로 스와이프해서 치세요",
    },
    mouse: {
      zh: "**白圈縮到球上**時，按住滑鼠往上拖回擊",
      en: "When **the white ring meets the ball**, drag the mouse up to hit",
      ja: "**白い輪がボールに重なったら**、マウスで上にドラッグ",
      vi: "Khi **vòng trắng thu vào bóng**, kéo chuột lên để đánh",
      es: "Cuando **el aro blanco toque la pelota**, arrastra hacia arriba",
      ko: "**흰 원이 공과 겹치면** 마우스를 위로 드래그해서 치세요",
    },
    keys: {
      zh: "按住**空白鍵**，**白圈縮到球上**時放開回擊",
      en: "Hold **Space**, and let go when **the white ring meets the ball**",
      ja: "**スペースキー**を押したまま、**白い輪がボールに重なったら**離す",
      vi: "Giữ **phím cách**, thả ra khi **vòng trắng thu vào bóng**",
      es: "Mantén **Espacio** y suelta cuando **el aro blanco toque la pelota**",
      ko: "**스페이스 바**를 누르고 있다가 **흰 원이 공과 겹치면** 떼세요",
    },
  },
  {
    touch: {
      zh: "**滑越長**打越深，輕輕一撥是吊小球",
      en: "**Longer swipes** go deeper; a little flick is a dink",
      ja: "**長くスワイプ**するほど深く、軽くはじくとディンク",
      vi: "**Vuốt càng dài** bóng càng sâu, vuốt nhẹ là dink",
      es: "**Cuanto más largo**, más profundo; un toque corto es un dink",
      ko: "**길게 스와이프**할수록 깊게, 살짝 튕기면 딩크",
    },
    mouse: {
      zh: "**拖越長**打越深，輕輕一撥是吊小球",
      en: "**Longer drags** go deeper; a little flick is a dink",
      ja: "**長くドラッグ**するほど深く、軽くはじくとディンク",
      vi: "**Kéo càng dài** bóng càng sâu, kéo nhẹ là dink",
      es: "**Cuanto más largo**, más profundo; un toque corto es un dink",
      ko: "**길게 드래그**할수록 깊게, 살짝 튕기면 딩크",
    },
    keys: {
      zh: "**按越久**打越深，稍微按一下是吊小球",
      en: "**Hold longer** to hit deeper; a short hold is a dink",
      ja: "**長く押す**ほど深く、短く押すとディンク",
      vi: "**Giữ càng lâu** bóng càng sâu, giữ ngắn là dink",
      es: "**Cuanto más mantengas**, más profundo; si lo mantienes poco, sale un dink",
      ko: "**길게 누를수록** 깊게, 짧게 누르면 딩크",
    },
  },
  {
    touch: {
      zh: "**滑越快**打越平，慢慢滑變高吊球",
      en: "**Faster swipes** fly flatter; a slow one is a lob",
      ja: "**速くスワイプ**するほど低く速く、ゆっくりだとロブ",
      vi: "**Vuốt càng nhanh** bóng càng căng, vuốt chậm thành lob",
      es: "**Más rápido**, más plano; despacio sale un globo",
      ko: "**빠르게 스와이프**할수록 낮고 빠르게, 천천히 하면 로브",
    },
    mouse: {
      zh: "**拖越快**打越平，慢慢拖變高吊球",
      en: "**Faster drags** fly flatter; a slow one is a lob",
      ja: "**速くドラッグ**するほど低く速く、ゆっくりだとロブ",
      vi: "**Kéo càng nhanh** bóng càng căng, kéo chậm thành lob",
      es: "**Más rápido**, más plano; despacio sale un globo",
      ko: "**빠르게 드래그**할수록 낮고 빠르게, 천천히 하면 로브",
    },
    keys: {
      zh: "**← →** 瞄左右，加按 **↑** 打高吊球",
      en: "**← →** to aim; hold **↑** as well for a lob",
      ja: "**← →** で左右をねらい、**↑** も押すとロブ",
      vi: "**← →** để nhắm hướng, giữ thêm **↑** để lob",
      es: "**← →** para apuntar; con **↑**, un globo",
      ko: "**← →**로 좌우 조준, **↑**를 함께 누르면 로브",
    },
  },
  {
    touch: {
      zh: "**往下甩**殺高球，**點一下**擋回去",
      en: "**Flick down** to smash a high ball, **tap** to block",
      ja: "**下にはじいて**スマッシュ、**タップ**でブロック",
      vi: "**Vuốt xuống** để đập bóng cao, **chạm** để chặn",
      es: "**Desliza hacia abajo** para rematar, **toca** para bloquear",
      ko: "높은 공은 **아래로 튕겨** 스매시, **탭**하면 블록",
    },
    mouse: {
      zh: "**往下甩**殺高球，**點一下**擋回去",
      en: "**Drag down** to smash a high ball, **click** to block",
      ja: "**下にドラッグ**でスマッシュ、**クリック**でブロック",
      vi: "**Kéo xuống** để đập bóng cao, **nhấp** để chặn",
      es: "**Arrastra hacia abajo** para rematar, **haz clic** para bloquear",
      ko: "높은 공은 **아래로 드래그**해 스매시, **클릭**하면 블록",
    },
    keys: {
      zh: "按著 **↓** 殺高球，**輕點空白鍵**擋回去",
      en: "Hold **↓** to smash a high ball, **tap Space** to block",
      ja: "**↓** を押しながらスマッシュ、**スペースを軽く押す**とブロック",
      vi: "Giữ **↓** để đập bóng cao, **nhấn nhanh phím cách** để chặn",
      es: "Con **↓** rematas una pelota alta; **un toque a Espacio** la bloquea",
      ko: "높은 공은 **↓**를 누른 채 스매시, **스페이스 바를 톡** 누르면 블록",
    },
  },
  {
    touch: {
      zh: "連續回擊集滿^^大招能量^^，下一球自動放大招",
      en: "Fill the ^^power meter^^ and your next hit is a power shot",
      ja: "連続で返して^^必殺ゲージ^^をためると、次は必殺ショット",
      vi: "Nạp đầy ^^năng lượng^^, cú tiếp theo là cú đặc biệt",
      es: "Llena la ^^barra de energía^^ y tu próximo golpe será especial",
      ko: "연속으로 받아내 ^^필살 게이지^^를 채우면 다음 샷은 필살 샷",
    },
    mouse: {
      zh: "連續回擊集滿^^大招能量^^，下一球自動放大招",
      en: "Fill the ^^power meter^^ and your next hit is a power shot",
      ja: "連続で返して^^必殺ゲージ^^をためると、次は必殺ショット",
      vi: "Nạp đầy ^^năng lượng^^, cú tiếp theo là cú đặc biệt",
      es: "Llena la ^^barra de energía^^ y tu próximo golpe será especial",
      ko: "연속으로 받아내 ^^필살 게이지^^를 채우면 다음 샷은 필살 샷",
    },
    keys: {
      zh: "連續回擊集滿^^大招能量^^，下一球自動放大招",
      en: "Fill the ^^power meter^^ and your next hit is a power shot",
      ja: "連続で返して^^必殺ゲージ^^をためると、次は必殺ショット",
      vi: "Nạp đầy ^^năng lượng^^, cú tiếp theo là cú đặc biệt",
      es: "Llena la ^^barra de energía^^ y tu próximo golpe será especial",
      ko: "연속으로 받아내 ^^필살 게이지^^를 채우면 다음 샷은 필살 샷",
    },
  },
  {
    touch: {
      zh: "大招時**往旁邊滑**，打出繞柱球",
      en: "With a power shot ready, **swipe sideways** to go round the post",
      ja: "必殺ショットの時は**横にスワイプ**でポスト回し",
      vi: "Khi có cú đặc biệt, **vuốt ngang** để đánh vòng cột",
      es: "Con el golpe especial, **desliza de lado** para rodear el poste",
      ko: "필살 샷 때 **옆으로 스와이프**하면 ATP(어라운드 더 포스트)",
    },
    mouse: {
      zh: "大招時**往旁邊拖**，打出繞柱球",
      en: "With a power shot ready, **drag sideways** to go round the post",
      ja: "必殺ショットの時は**横にドラッグ**でポスト回し",
      vi: "Khi có cú đặc biệt, **kéo ngang** để đánh vòng cột",
      es: "Con el golpe especial, **arrastra de lado** para rodear el poste",
      ko: "필살 샷 때 **옆으로 드래그**하면 ATP(어라운드 더 포스트)",
    },
    keys: {
      zh: "大招時**按住 ← 或 →**，打出繞柱球",
      en: "With a power shot ready, **hold ← or →** to go round the post",
      ja: "必殺ショットの時は **← か →** を押し続けてポスト回し",
      vi: "Khi có cú đặc biệt, **giữ ← hoặc →** để đánh vòng cột",
      es: "Con el golpe especial, **mantén ← o →** para rodear el poste",
      ko: "필살 샷 때 **← 또는 →**를 길게 누르면 ATP(어라운드 더 포스트)",
    },
  },
];

/** The shot each hit made. */
export const KIND: Record<ShotKind, Text> = {
  dink: { zh: "吊小球", en: "Dink", ja: "ディンク", vi: "Dink", es: "Dink", ko: "딩크" },
  drop: { zh: "放小球", en: "Drop", ja: "ドロップ", vi: "Drop", es: "Dejada", ko: "드롭샷" },
  drive: { zh: "抽球", en: "Drive", ja: "ドライブ", vi: "Drive", es: "Drive", ko: "드라이브" },
  lob: { zh: "高吊球", en: "Lob", ja: "ロブ", vi: "Lob", es: "Globo", ko: "로브" },
  smash: { zh: "殺球", en: "Smash", ja: "スマッシュ", vi: "Đập bóng", es: "Remate", ko: "스매시" },
  block: { zh: "擋球", en: "Block", ja: "ブロック", vi: "Chặn bóng", es: "Bloqueo", ko: "블록" },
};

/** How a hit was timed, or how the rally ended. */
export const GRADE: Record<Feedback["grade"], { text: Text; tone: string }> = {
  perfect: { text: { zh: "完美", en: "Perfect", ja: "パーフェクト", vi: "Hoàn hảo", es: "Perfecto", ko: "퍼펙트" }, tone: "text-accent" },
  good: { text: { zh: "不錯", en: "Nice", ja: "ナイス", vi: "Tốt", es: "Bien", ko: "나이스" }, tone: "text-ink" },
  early: { text: { zh: "太早", en: "Too early", ja: "早い", vi: "Sớm quá", es: "Muy pronto", ko: "빨라요" }, tone: "text-warning" },
  late: { text: { zh: "太晚", en: "Too late", ja: "遅い", vi: "Muộn quá", es: "Muy tarde", ko: "늦어요" }, tone: "text-warning" },
  miss: { text: { zh: "沒接到", en: "Missed", ja: "届かず", vi: "Hụt bóng", es: "Fallaste", ko: "놓쳤어요" }, tone: "text-error" },
  whiff: { text: { zh: "揮空了", en: "Whiffed", ja: "空振り", vi: "Đánh hụt", es: "Al aire", ko: "헛스윙" }, tone: "text-error" },
  winner: { text: { zh: "得分", en: "Point!", ja: "得点！", vi: "Ghi điểm!", es: "¡Punto!", ko: "득점!" }, tone: "text-accent" },
  saved: { text: { zh: "被救回了", en: "Saved", ja: "返された", vi: "Bị cứu", es: "Devuelta", ko: "받아냈어요" }, tone: "text-warning" },
};

/** Your shot that went wrong, and the opponent's that won you the point. */
export const OUTCOME = {
  net: { zh: "掛網", en: "Into the net", ja: "ネット", vi: "Vào lưới", es: "A la red", ko: "네트" },
  out: { zh: "出界", en: "Out", ja: "アウト", vi: "Ra ngoài", es: "Fuera", ko: "아웃" },
} satisfies Record<string, Text>;
export const THEIR_OUTCOME = {
  net: { zh: "對手掛網", en: "They hit the net", ja: "相手のネット", vi: "Đối thủ đánh vào lưới", es: "El rival la echó a la red", ko: "상대 네트" },
  out: { zh: "對手出界", en: "They hit it out", ja: "相手のアウト", vi: "Đối thủ đánh ra ngoài", es: "El rival la mandó fuera", ko: "상대 아웃" },
} satisfies Record<string, Text>;

/** The difficulties, with what to expect from each. */
export const LEVEL_COPY: Record<Level, { name: Text; about: Text }> = {
  easy: {
    name: { zh: "簡單", en: "Easy", ja: "かんたん", vi: "Dễ", es: "Fácil", ko: "쉬움" },
    about: {
      zh: "對手常失誤，球速慢，適合熟悉手感",
      en: "The opponent misses often and hits slowly: good for getting the feel",
      ja: "相手はミスが多く球も遅め。感覚をつかむのにぴったり",
      vi: "Đối thủ hay đánh hỏng, bóng chậm, hợp để làm quen",
      es: "El rival falla a menudo y juega lento: ideal para coger el tacto",
      ko: "상대가 실수가 잦고 공도 느려요. 감 잡기에 딱 좋아요",
    },
  },
  normal: {
    name: { zh: "普通", en: "Normal", ja: "ふつう", vi: "Thường", es: "Normal", ko: "보통" },
    about: {
      zh: "對手會抓你飄高的球殺下來",
      en: "The opponent smashes any ball you leave too high",
      ja: "浮いた球は相手にスマッシュされる",
      vi: "Đối thủ sẽ đập những quả bạn đánh bổng",
      es: "El rival remata cualquier bola que dejes alta",
      ko: "높이 뜬 공은 상대가 스매시해요",
    },
  },
  hard: {
    name: { zh: "困難", en: "Hard", ja: "むずかしい", vi: "Khó", es: "Difícil", ko: "어려움" },
    about: {
      zh: "對手少失誤，專打你的反拍和腳邊",
      en: "The opponent rarely misses and aims at your backhand and feet",
      ja: "相手はミスが少なく、バックハンドと足元を狙ってくる",
      vi: "Đối thủ ít lỗi, nhắm vào trái tay và dưới chân bạn",
      es: "El rival casi no falla y apunta a tu revés y a tus pies",
      ko: "상대가 실수가 적고 백핸드와 발밑을 노려요",
    },
  },
};

export const MODE_COPY: Record<Mode, Text> = {
  singles: { zh: "單打", en: "Singles", ja: "シングルス", vi: "Đơn", es: "Individual", ko: "단식" },
  doubles: { zh: "雙打", en: "Doubles", ja: "ダブルス", vi: "Đôi", es: "Dobles", ko: "복식" },
};

/** Between the parts of a label: Chinese and Japanese run them together with a middle dot. */
export const sep = (lang: Lang) => (isChinese(lang) || lang === "ja" ? "・" : " · ");

/** The levels: each one's name and what to do. */
export const DRILL_COPY: Record<DrillId, { name: Text; goal: Text }> = {
  serve: {
    name: { zh: "發球 10 球", en: "Serve 10", ja: "サーブ10本", vi: "Giao 10 quả", es: "10 saques", ko: "서브 10개" },
    goal: {
      zh: "下手發到對角發球區，越深、越靠邊線分數越高",
      en: "Serve underhand into the diagonal court: deeper and closer to the sideline scores more",
      ja: "対角のサービスコートへアンダーサーブ。深く、サイドライン寄りほど高得点",
      vi: "Giao bóng thấp tay vào ô chéo góc: càng sâu, càng sát biên càng nhiều điểm",
      es: "Saca por abajo al cuadro en diagonal: cuanto más profundo y más cerca de la línea, más puntos",
      ko: "대각선 서비스 코트로 언더핸드 서브해요. 깊고 사이드라인에 가까울수록 점수가 높아요",
    },
  },
  bounce: {
    name: { zh: "雙彈跳", en: "Double bounce", ja: "ツーバウンドルール", vi: "Luật hai lần nảy", es: "Doble bote", ko: "더블 바운스" },
    goal: {
      zh: "發完球往前幾步，接發球會從空中飛過來：先讓它彈一次再打",
      en: "After your serve you step in and the return flies at you: let it bounce once before you hit it",
      ja: "サーブ後に少し前へ。返球はノーバウンドで来るので、一度バウンドさせてから打つ",
      vi: "Giao xong bạn tiến lên vài bước, bóng trả giao bay tới: để nó nảy một lần rồi mới đánh",
      es: "Tras sacar das unos pasos y el resto te llega por el aire: déjalo botar una vez antes de golpear",
      ko: "서브하고 몇 걸음 들어가면 리턴이 날아와요. 한 번 바운드시킨 다음에 치세요",
    },
  },
  third: {
    name: { zh: "第三球吊小球", en: "Third-shot drop", ja: "サードショットドロップ", vi: "Cú thứ ba thả bóng", es: "Dejada de tercer golpe", ko: "서드 샷 드롭" },
    goal: {
      zh: "發球後，把第三球輕輕吊進對方廚房：手指只劃一小段",
      en: "After your serve, drop the third ball softly into their kitchen: just a short swipe",
      ja: "サーブ後、3球目を相手のキッチンにそっと落とす。指は短くひと振り",
      vi: "Sau khi giao, thả cú thứ ba thật nhẹ vào bếp đối thủ: chỉ vuốt một đoạn ngắn",
      es: "Tras sacar, deja caer suave el tercer golpe en su cocina: solo un deslizamiento corto",
      ko: "서브 후 세 번째 공을 상대 키친에 살짝 떨어뜨리세요. 손가락은 짧게 한 번만",
    },
  },
  dink: {
    name: { zh: "Dink 對決", en: "Dink duel", ja: "ディンク対決", vi: "Đấu dink", es: "Duelo de dinks", ko: "딩크 대결" },
    goal: {
      zh: "站在廚房線前，只能把球輕輕吊進對方廚房，連續 15 拍。手指只劃一小段",
      en: "At the kitchen line, nothing but soft dinks into their kitchen, 15 in a row. Just short swipes",
      ja: "キッチンラインからディンクだけ。相手のキッチンへ15本連続。指は短くひと振り",
      vi: "Đứng ở vạch bếp, chỉ dink nhẹ vào bếp đối thủ, 15 cú liên tiếp. Chỉ vuốt một đoạn ngắn",
      es: "En la línea de cocina, solo dinks suaves a su cocina, 15 seguidos. Solo deslizamientos cortos",
      ko: "키친 라인에서 상대 키친으로 딩크만 15번 연속 넣으세요. 손가락은 짧게 한 번만",
    },
  },
  wall: {
    name: { zh: "廚房線守備", en: "Kitchen-line wall", ja: "キッチンライン守備", vi: "Giữ vạch bếp", es: "Muro en la cocina", ko: "키친 라인 수비" },
    goal: {
      zh: "站在廚房線前擋 10 球：快球直接擋回去，掉進廚房的球要等它彈地",
      en: "Block 10 at the kitchen line: volley the fast ones, let balls dropping into the kitchen bounce first",
      ja: "キッチンラインで10球ブロック。速い球はボレー、キッチンに落ちる球はバウンドを待つ",
      vi: "Chặn 10 quả ở vạch bếp: bóng nhanh thì vô lê, bóng rơi vào bếp thì chờ nảy",
      es: "Bloquea 10 en la línea de cocina: volea las rápidas y deja botar las que caen en la cocina",
      ko: "키친 라인에서 10개를 막아요. 빠른 공은 발리로, 키친에 떨어지는 공은 바운드를 기다리세요",
    },
  },
};

/** A ruling in a level: its headline, and why. A serve's own verdict comes from lib/serve.ts. */
export const CALL_COPY: Record<Exclude<CallCode, "serve">, { title: Text; why?: Text }> = {
  made: { title: { zh: "成功", en: "Made it", ja: "成功", vi: "Thành công", es: "¡Bien!", ko: "성공" } },
  bounce: {
    title: { zh: "犯規：雙彈跳", en: "Fault: double bounce", ja: "フォルト：ツーバウンド", vi: "Lỗi: hai lần nảy", es: "Falta: doble bote", ko: "폴트: 더블 바운스" },
    why: {
      zh: "發球後，接發球和第三球都要先彈一次才能打",
      en: "After the serve, the return and the third ball must each bounce before they are hit",
      ja: "サーブ後、リターンと3球目はバウンドしてから打つ",
      vi: "Sau giao bóng, cú trả giao và cú thứ ba đều phải nảy một lần mới được đánh",
      es: "Tras el saque, el resto y el tercer golpe deben botar antes de golpearlos",
      ko: "서브 후 리턴과 세 번째 공은 한 번 바운드된 뒤에 쳐야 해요",
    },
  },
  kitchen: {
    title: { zh: "犯規：在廚房裡截擊", en: "Fault: volley in the kitchen", ja: "フォルト：キッチン内でボレー", vi: "Lỗi: vô lê trong bếp", es: "Falta: volea en la cocina", ko: "폴트: 키친 안에서 발리" },
    why: {
      zh: "球還沒落地就打，腳不能在廚房裡。等它彈地再打就沒事",
      en: "To hit it before it lands, your feet can't be in the kitchen. Let it bounce and it's fine",
      ja: "ノーバウンドで打つなら足はキッチンの外に。バウンド後なら大丈夫",
      vi: "Đánh khi bóng chưa chạm đất thì chân không được ở trong bếp. Đợi bóng nảy thì không sao",
      es: "Para golpearla sin bote no puedes pisar la cocina. Si la dejas botar, vale",
      ko: "바운드 전에 치려면 발이 키친 밖에 있어야 해요. 바운드된 뒤에 치면 괜찮아요",
    },
  },
  notKitchen: {
    title: { zh: "沒進廚房", en: "Not in the kitchen", ja: "キッチンに入らず", vi: "Không vào bếp", es: "No entró en la cocina", ko: "키친에 안 들어감" },
    why: {
      zh: "要輕輕落進對方廚房，他們才沒辦法殺球",
      en: "Land it softly in their kitchen, so they can't attack it",
      ja: "相手のキッチンにそっと落とせば、強打されない",
      vi: "Thả nhẹ vào bếp đối thủ thì họ không thể tấn công",
      es: "Déjala suave en su cocina y no podrán atacarla",
      ko: "상대 키친에 살짝 떨어뜨려야 공격당하지 않아요",
    },
  },
};

/** The words around the levels. */
export const LEVEL_UI = {
  levels: { zh: "關卡挑戰", en: "Challenges", ja: "チャレンジ", vi: "Thử thách", es: "Desafíos", ko: "챌린지" },
  levelsAbout: {
    zh: "每關練一個技巧或一條規則，拿星星過關",
    en: "Each level is one skill or one rule. Earn stars to clear it",
    ja: "1ステージに1つの技かルール。星を集めてクリア",
    vi: "Mỗi màn là một kỹ năng hoặc một luật. Kiếm sao để qua màn",
    es: "Cada nivel es una técnica o una regla. Gana estrellas para superarlo",
    ko: "스테이지마다 기술 하나, 규칙 하나. 별을 모아 클리어하세요",
  },
  levelN: { zh: "第 {n} 關", en: "Level {n}", ja: "ステージ{n}", vi: "Màn {n}", es: "Nivel {n}", ko: "스테이지 {n}" },
  ballOf: { zh: "第 {n} / {total} 球", en: "Ball {n} of {total}", ja: "{n} / {total}球目", vi: "Quả {n}/{total}", es: "Pelota {n} de {total}", ko: "{n} / {total}번째 공" },
  made: { zh: "成功", en: "Made", ja: "成功", vi: "Thành công", es: "Logradas", ko: "성공" },
  inARow: { zh: "連續", en: "In a row", ja: "連続", vi: "Liên tiếp", es: "Seguidos", ko: "연속" },
  longestRun: { zh: "最長連續", en: "Longest run", ja: "最長連続", vi: "Chuỗi dài nhất", es: "Mejor racha", ko: "최장 연속" },
  stars: { zh: "{n} 顆星", en: "{n} of 3 stars", ja: "星{n}つ", vi: "{n} sao", es: "{n} de 3 estrellas", ko: "별 {n}개" },
  starGoals: { zh: "過關門檻", en: "Stars at", ja: "星の目標", vi: "Mốc sao", es: "Estrellas con", ko: "별 기준" },
  nextLevel: { zh: "下一關", en: "Next level", ja: "次のステージ", vi: "Màn tiếp theo", es: "Siguiente nivel", ko: "다음 스테이지" },
  learnRule: { zh: "到 3D 教學看這條規則", en: "See this rule in 3D", ja: "3Dでこのルールを見る", vi: "Xem luật này bằng 3D", es: "Ver esta regla en 3D", ko: "3D로 이 규칙 보기" },
  levelOver: { zh: "關卡結束・{name}", en: "Level over · {name}", ja: "ステージ終了・{name}", vi: "Hết màn · {name}", es: "Fin del nivel · {name}", ko: "스테이지 종료 · {name}" },
} satisfies Record<string, Text>;

/** The match: a whole game by the real rules. */
export const MATCH_UI = {
  match: { zh: "比賽模式", en: "Match", ja: "試合モード", vi: "Thi đấu", es: "Partido", ko: "매치 모드" },
  about: {
    zh: "照真的規則打完一局：只有發球方得分、發球要斜對角、雙彈跳、廚房不能截擊。沒有大招。",
    en: "A whole game by the real rules: only the serving side scores, serves go diagonal, two bounces, no volleys in the kitchen. No power shots.",
    ja: "本物のルールで1ゲーム：得点はサーブ側だけ、サーブは対角、ツーバウンド、キッチンでボレー禁止。必殺ショットなし。",
    vi: "Một ván đúng luật thật: chỉ bên giao bóng ghi điểm, giao chéo sân, hai lần nảy, không vô lê trong bếp. Không có cú đặc biệt.",
    es: "Una partida con las reglas de verdad: solo puntúa quien saca, saque en diagonal, doble bote, sin voleas en la cocina. Sin golpes especiales.",
    ko: "실제 규칙대로 한 게임: 서브 팀만 득점, 서브는 대각선으로, 더블 바운스, 키친 안 발리 금지. 필살기는 없어요.",
  },
  length: { zh: "分數制", en: "Game to", ja: "点数", vi: "Chơi đến", es: "Partida a", ko: "목표 점수" },
  toN: { zh: "{n} 分", en: "{n} points", ja: "{n}点", vi: "{n} điểm", es: "{n} puntos", ko: "{n}점" },
  winBy2: { zh: "要領先 2 分才算贏", en: "Win by 2", ja: "2点差で勝利", vi: "Thắng cách 2 điểm", es: "Gana con 2 de ventaja", ko: "2점 차로 이겨야 승리" },
  start: { zh: "開始比賽", en: "Start match", ja: "試合開始", vi: "Bắt đầu trận", es: "Empezar partido", ko: "매치 시작" },
  record: { zh: "{w} 勝 {l} 敗", en: "{w} W · {l} L", ja: "{w}勝{l}敗", vi: "{w} thắng · {l} thua", es: "{w} G · {l} P", ko: "{w}승 {l}패" },
  runN: { zh: "連勝 {n}", en: "{n} in a row", ja: "{n}連勝", vi: "Thắng liền {n}", es: "{n} seguidas", ko: "{n}연승" },
  biggestN: { zh: "最大勝差 {n}", en: "Biggest win +{n}", ja: "最大{n}点差", vi: "Thắng đậm nhất +{n}", es: "Mayor victoria +{n}", ko: "최다 점수 차 +{n}" },
  noRecord: { zh: "還沒比過", en: "No matches yet", ja: "まだ試合なし", vi: "Chưa có trận nào", es: "Aún sin partidos", ko: "아직 매치 기록 없음" },
  coinYou: { zh: "擲硬幣：你先發球", en: "Coin toss: you serve first", ja: "コイントス：あなたのサーブから", vi: "Tung đồng xu: bạn giao trước", es: "Sorteo: sacas tú primero", ko: "코인 토스: 내가 먼저 서브" },
  coinThem: { zh: "擲硬幣：對手先發球", en: "Coin toss: they serve first", ja: "コイントス：相手のサーブから", vi: "Tung đồng xu: đối thủ giao trước", es: "Sorteo: saca el rival primero", ko: "코인 토스: 상대가 먼저 서브" },
  youServe: { zh: "你發球", en: "Your serve", ja: "あなたのサーブ", vi: "Bạn giao", es: "Sacas tú", ko: "내 서브" },
  mateServe: { zh: "隊友發球・你來滑", en: "Partner's serve · you swipe", ja: "パートナーのサーブ・スワイプはあなた", vi: "Đồng đội giao · bạn vuốt", es: "Saca tu pareja · desliza tú", ko: "파트너 서브 · 스와이프는 내가" },
  theyServe: { zh: "對手發球", en: "Their serve", ja: "相手のサーブ", vi: "Đối thủ giao", es: "Saca el rival", ko: "상대 서브" },
  fromRight: { zh: "右區", en: "right", ja: "右", vi: "phải", es: "derecha", ko: "오른쪽" },
  fromLeft: { zh: "左區", en: "left", ja: "左", vi: "trái", es: "izquierda", ko: "왼쪽" },
  gamePoint: { zh: "賽末點", en: "Game point", ja: "ゲームポイント", vi: "Điểm kết thúc", es: "Bola de partido", ko: "게임 포인트" },
  you: { zh: "你", en: "You", ja: "あなた", vi: "Bạn", es: "Tú", ko: "나" },
  them: { zh: "對手", en: "Them", ja: "相手", vi: "Đối thủ", es: "Rival", ko: "상대" },
  won: { zh: "你贏了！", en: "You won!", ja: "勝利！", vi: "Bạn thắng!", es: "¡Ganaste!", ko: "이겼어요!" },
  lost: { zh: "你輸了", en: "You lost", ja: "敗北", vi: "Bạn thua", es: "Perdiste", ko: "졌어요" },
  over: { zh: "比賽結束・{board}", en: "Match over · {board}", ja: "試合終了・{board}", vi: "Hết trận · {board}", es: "Fin del partido · {board}", ko: "매치 종료 · {board}" },
  minutes: { zh: "{n} 分鐘", en: "{n} min", ja: "{n}分", vi: "{n} phút", es: "{n} min", ko: "{n}분" },
  points: { zh: "回合數", en: "Rallies", ja: "ラリー数", vi: "Số pha", es: "Puntos jugados", ko: "랠리 수" },
  serves: { zh: "發球成功", en: "Serves in", ja: "サーブ成功", vi: "Giao thành công", es: "Saques dentro", ko: "서브 성공" },
  errors: { zh: "你的失誤", en: "Your errors", ja: "あなたのミス", vi: "Lỗi của bạn", es: "Tus errores", ko: "내 실수" },
  faults: { zh: "你的犯規", en: "Your faults", ja: "あなたのフォルト", vi: "Lỗi luật của bạn", es: "Tus faltas", ko: "내 폴트" },
  theirs: { zh: "對手失誤", en: "Their errors", ja: "相手のミス", vi: "Lỗi đối thủ", es: "Errores rivales", ko: "상대 실수" },
  suggest: { zh: "建議練習", en: "Try next", ja: "おすすめ", vi: "Nên thử", es: "Prueba ahora", ko: "추천 연습" },
  faultedN: { zh: "「{fault}」犯了 {n} 次", en: "{fault}: {n} times", ja: "「{fault}」{n}回", vi: "{fault}: {n} lần", es: "{fault}: {n} veces", ko: "‘{fault}’ {n}회" },
  goLevel: { zh: "去練「{level}」", en: "Play “{level}”", ja: "「{level}」で練習", vi: "Luyện “{level}”", es: "Jugar «{level}»", ko: "‘{level}’ 연습하기" },
  easyWin: { zh: "贏得輕鬆，換「{level}」試試", en: "That was easy: try {level}", ja: "楽勝！「{level}」に挑戦", vi: "Dễ quá: thử mức {level}", es: "Demasiado fácil: prueba {level}", ko: "쉽게 이겼네요! ‘{level}’ 난이도에 도전해 보세요" },
  bigLoss: { zh: "先在「{level}」把節奏打穩", en: "Find your rhythm on {level} first", ja: "まず「{level}」でリズムをつかもう", vi: "Tìm nhịp ở mức {level} trước", es: "Coge el ritmo en {level} primero", ko: "먼저 ‘{level}’ 난이도에서 리듬을 잡아 보세요" },
  again: { zh: "再比一場", en: "Play again", ja: "もう一試合", vi: "Đấu trận nữa", es: "Otro partido", ko: "한 판 더" },
  paused: { zh: "比賽暫停", en: "Match paused", ja: "試合を一時停止中", vi: "Tạm dừng trận", es: "Partido en pausa", ko: "매치 일시정지" },
  forfeit: { zh: "放棄這場", en: "Leave this match", ja: "この試合をやめる", vi: "Rời trận này", es: "Abandonar el partido", ko: "이 매치 그만두기" },
  forfeitNote: { zh: "中途離開不會記錄戰績", en: "A match left unfinished isn't recorded", ja: "途中でやめた試合は記録されません", vi: "Trận bỏ dở sẽ không được ghi lại", es: "Un partido sin terminar no se guarda", ko: "중간에 그만둔 매치는 기록되지 않아요" },
  them_: { zh: "對手・{title}", en: "Them · {title}", ja: "相手・{title}", vi: "Đối thủ · {title}", es: "Rival · {title}", ko: "상대 · {title}" },
  pointYou: { zh: "你得分", en: "Your point", ja: "あなたの得点", vi: "Điểm của bạn", es: "Punto tuyo", ko: "내 득점" },
  sideOut: { zh: "換發球", en: "Side out", ja: "サイドアウト", vi: "Đổi giao bóng", es: "Cambio de saque", ko: "사이드 아웃" },
  secondServer: { zh: "換第二發球員", en: "Second server", ja: "セカンドサーバー", vi: "Người giao thứ hai", es: "Segundo sacador", ko: "두 번째 서버" },
  pointThem: { zh: "對手得分", en: "Their point", ja: "相手の得点", vi: "Điểm của đối thủ", es: "Punto rival", ko: "상대 득점" },
  shareText: {
    zh: "我在手指匹克比賽模式{result} {score}（{board}），來挑戰我！ {link}",
    en: "{result} {score} in a Finger Pickle match ({board}). Beat that! {link}",
    ja: "フィンガーピックルの試合で{score}の{result}（{board}）。挑戦してみて！ {link}",
    vi: "{result} {score} trong trận Finger Pickle ({board}). Thử vượt mình đi! {link}",
    es: "{result} {score} en un partido de Finger Pickle ({board}). ¡Supéralo! {link}",
    ko: "핑거 피클 매치 {score} {result}! ({board}) 나를 이겨 보세요! {link}",
  },
  shareWon: { zh: "贏了", en: "I won", ja: "勝利", vi: "Mình thắng", es: "Gané", ko: "승리" },
  shareLost: { zh: "輸了", en: "I lost", ja: "敗北", vi: "Mình thua", es: "Perdí", ko: "패배" },
  cardAlt: { zh: "比賽成績卡：{score}", en: "Match card: {score}", ja: "試合カード：{score}", vi: "Thẻ trận đấu: {score}", es: "Tarjeta del partido: {score}", ko: "매치 카드: {score}" },
} satisfies Record<string, Text>;

/** The faults a match calls, by a short name for the results. */
export const FAULT_NAME: Record<"serve" | "bounce" | "kitchen", Text> = {
  serve: { zh: "發球失誤", en: "Bad serves", ja: "サーブミス", vi: "Giao hỏng", es: "Saques fallidos", ko: "서브 실수" },
  bounce: { zh: "雙彈跳", en: "Two-bounce rule", ja: "ツーバウンド", vi: "Luật hai lần nảy", es: "Doble bote", ko: "더블 바운스 룰" },
  kitchen: { zh: "廚房截擊", en: "Kitchen volleys", ja: "キッチンでボレー", vi: "Vô lê trong bếp", es: "Voleas en la cocina", ko: "키친 발리" },
};
