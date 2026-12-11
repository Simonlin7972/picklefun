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
  game: { zh: "手指匹克", en: "Finger Pickle", ja: "フィンガーピックル", vi: "Finger Pickle", es: "Finger Pickle" },
  pageTitle: { zh: "手指匹克遊戲 | PickleFun", en: "Finger Pickle | PickleFun", ja: "フィンガーピックル | PickleFun", vi: "Finger Pickle | PickleFun", es: "Finger Pickle | PickleFun" },
  loading: { zh: "{venue}球場準備中…", en: "Getting {venue} ready…", ja: "{venue}のコートを準備中…", vi: "Đang chuẩn bị sân {venue}…", es: "Preparando {venue}…" },

  score: { zh: "分數", en: "Score", ja: "スコア", vi: "Điểm", es: "Puntos" },
  streak: { zh: "連續回擊 {n}", en: "{n} in a row", ja: "連続リターン {n}", vi: "Đỡ liên tiếp {n}", es: "{n} seguidas" },
  ready: { zh: "大招就緒", en: "Power shot ready", ja: "必殺ショット準備OK", vi: "Sẵn sàng cú đặc biệt", es: "Golpe especial listo" },
  power: { zh: "大招能量 {n} / {max}", en: "Power {n} of {max}", ja: "必殺ゲージ {n} / {max}", vi: "Năng lượng {n} / {max}", es: "Energía {n} de {max}" },
  best: { zh: "最佳", en: "Best", ja: "ベスト", vi: "Cao nhất", es: "Récord" },
  bestN: { zh: "最佳 {n}", en: "Best {n}", ja: "ベスト {n}", vi: "Cao nhất {n}", es: "Récord {n}" },
  balls: { zh: "剩 {n} 顆球", en: "{n} balls left", ja: "残り {n} 球", vi: "Còn {n} bóng", es: "Quedan {n} pelotas" },
  powerPoint: { zh: "大招得分", en: "Power point!", ja: "必殺ショットで得点！", vi: "Ghi điểm đặc biệt!", es: "¡Punto especial!" },
  savedYour: {
    zh: "對手救起你的{shot}，快補一拍",
    en: "They got your {shot} back: finish it!",
    ja: "{shot}を返された、もう一打！",
    vi: "Đối thủ đỡ được {shot}, đánh tiếp ngay!",
    es: "Te devolvieron el {shot}: ¡remata!",
  },

  pause: { zh: "暫停", en: "Pause", ja: "一時停止", vi: "Tạm dừng", es: "Pausa" },
  paused: { zh: "暫停練習", en: "Paused", ja: "一時停止中", vi: "Đang tạm dừng", es: "En pausa" },
  resume: { zh: "繼續", en: "Resume", ja: "再開", vi: "Tiếp tục", es: "Seguir" },
  endGame: { zh: "結束這局", en: "End this game", ja: "このゲームを終える", vi: "Kết thúc ván này", es: "Terminar la partida" },
  toMenu: { zh: "回遊戲首頁", en: "Back to the start", ja: "スタート画面へ", vi: "Về màn hình đầu", es: "Volver al inicio" },

  gameOver: { zh: "這局結束・{board}", en: "Game over · {board}", ja: "ゲーム終了・{board}", vi: "Hết ván · {board}", es: "Fin de la partida · {board}" },
  newBest: { zh: "新紀錄！", en: "New best!", ja: "新記録！", vi: "Kỷ lục mới!", es: "¡Nuevo récord!" },
  winners: { zh: "致勝球", en: "Winners", ja: "ウィナー", vi: "Điểm thắng", es: "Ganadores" },
  perfects: { zh: "完美擊球", en: "Perfects", ja: "パーフェクト", vi: "Hoàn hảo", es: "Perfectos" },
  combo: { zh: "最長連擊", en: "Best combo", ja: "最長コンボ", vi: "Combo dài nhất", es: "Mejor combo" },
  rally: { zh: "最長回合", en: "Longest rally", ja: "最長ラリー", vi: "Loạt dài nhất", es: "Mejor peloteo" },
  shareCard: { zh: "分享成績卡", en: "Share your score card", ja: "スコアカードをシェア", vi: "Chia sẻ thẻ điểm", es: "Compartir tu tarjeta" },
  makingCard: { zh: "成績卡製作中…", en: "Making your card…", ja: "カードを作成中…", vi: "Đang tạo thẻ…", es: "Creando tu tarjeta…" },
  again: { zh: "再玩一次", en: "Play again", ja: "もう一回", vi: "Chơi lại", es: "Jugar otra vez" },
  toMenuCourt: { zh: "回遊戲首頁・換場地", en: "Back to the start · change court", ja: "スタート画面へ・コートを変える", vi: "Về màn hình đầu · đổi sân", es: "Volver al inicio · cambiar de pista" },

  card: { zh: "成績卡", en: "Score card", ja: "スコアカード", vi: "Thẻ điểm", es: "Tarjeta de puntos" },
  cardAlt: { zh: "成績卡：{n} 分", en: "Score card: {n} points", ja: "スコアカード：{n}点", vi: "Thẻ điểm: {n} điểm", es: "Tarjeta: {n} puntos" },
  share: { zh: "分享", en: "Share", ja: "シェア", vi: "Chia sẻ", es: "Compartir" },
  saveImage: { zh: "存圖", en: "Save image", ja: "画像を保存", vi: "Lưu ảnh", es: "Guardar" },
  holdToSave: {
    zh: "也可以長按圖片儲存",
    en: "Or press and hold the picture to save it",
    ja: "画像を長押ししても保存できます",
    vi: "Hoặc nhấn giữ ảnh để lưu",
    es: "También puedes mantener pulsada la imagen para guardarla",
  },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar" },
  shareText: {
    zh: "我在手指匹克拿了 {n} 分（{board}），來挑戰我！ {link}",
    en: "I scored {n} in Finger Pickle ({board}). Beat that! {link}",
    ja: "フィンガーピックルで{n}点取ったよ（{board}）。挑戦してみて！ {link}",
    vi: "Mình được {n} điểm trong Finger Pickle ({board}). Thử vượt mình đi! {link}",
    es: "He hecho {n} puntos en Finger Pickle ({board}). ¡Supéralo! {link}",
  },
  dare: { zh: "來挑戰我！", en: "Beat that!", ja: "挑戦してみて！", vi: "Thử vượt mình đi!", es: "¡Supéralo!" },

  change: { zh: "更改", en: "Change", ja: "変更", vi: "Đổi", es: "Cambiar" },
  start: { zh: "開始練習", en: "Start", ja: "スタート", vi: "Bắt đầu", es: "Empezar" },
  settings: { zh: "設定", en: "Settings", ja: "設定", vi: "Cài đặt", es: "Ajustes" },
  practice: { zh: "練習模式", en: "Practice", ja: "練習モード", vi: "Luyện tập", es: "Práctica" },
  muted: { zh: "靜音", en: "Muted", ja: "ミュート", vi: "Tắt tiếng", es: "Silencio" },
  done: { zh: "完成", en: "Done", ja: "完了", vi: "Xong", es: "Listo" },
  court: { zh: "場地", en: "Court", ja: "コート", vi: "Sân", es: "Pista" },
  mode: { zh: "模式", en: "Mode", ja: "モード", vi: "Chế độ", es: "Modo" },
  difficulty: { zh: "難度", en: "Difficulty", ja: "難易度", vi: "Độ khó", es: "Dificultad" },
  sound: { zh: "聲音", en: "Sound", ja: "サウンド", vi: "Âm thanh", es: "Sonido" },
  music: { zh: "音樂", en: "Music", ja: "音楽", vi: "Nhạc", es: "Música" },
  effects: { zh: "音效", en: "Effects", ja: "効果音", vi: "Hiệu ứng", es: "Efectos" },
  doublesNote: {
    zh: "你一人打兩個：球往誰去，誰腳下亮圈，就換他揮拍",
    en: "You play both players: whoever the ball heads for lights up, and swings",
    ja: "2人ともあなたが操作。ボールが向かう方の足元が光り、その選手が打ちます",
    vi: "Bạn điều khiển cả hai: bóng đến ai thì người đó sáng vòng dưới chân và vung vợt",
    es: "Controlas a los dos: a quien vaya la pelota se le ilumina el suelo y golpea",
  },
  upright: { zh: "請把手機轉成直向", en: "Turn your phone upright", ja: "スマホを縦向きにしてください", vi: "Hãy xoay dọc điện thoại", es: "Pon el móvil en vertical" },
  uprightWhy: {
    zh: "手指匹克要直著拿、單手玩",
    en: "Finger Pickle is played upright, with one hand",
    ja: "フィンガーピックルは縦持ち・片手で遊びます",
    vi: "Finger Pickle được chơi khi cầm dọc, bằng một tay",
    es: "Finger Pickle se juega en vertical y con una mano",
  },
  tip: { zh: "第 {n} 則提示", en: "Tip {n}", ja: "ヒント {n}", vi: "Mẹo {n}", es: "Consejo {n}" },

  phoneTitle: { zh: "用手機玩更順手", en: "Better on a phone", ja: "スマホのほうが遊びやすい", vi: "Chơi trên điện thoại sướng hơn", es: "Mejor en el móvil" },
  phoneWhy: {
    zh: "掃描直接開始，手指滑比滑鼠拖好打",
    en: "Scan to start: a finger swipes better than a mouse drags",
    ja: "読み取ってすぐスタート。マウスより指のほうが打ちやすい",
    vi: "Quét để chơi ngay, vuốt tay dễ hơn kéo chuột",
    es: "Escanea y juega: el dedo va mejor que el ratón",
  },
  phoneCode: { zh: "手指匹克的 QR code", en: "QR code for Finger Pickle", ja: "フィンガーピックルのQRコード", vi: "Mã QR của Finger Pickle", es: "Código QR de Finger Pickle" },
} satisfies Record<string, Text>;

/** How to play, one line at a time: on a phone with a finger, on a computer with the mouse. */
export const TIPS: { touch: Text; mouse: Text }[] = [
  {
    touch: {
      zh: "**白圈縮到球上**時，手指往上滑回擊",
      en: "When **the white ring meets the ball**, swipe up to hit",
      ja: "**白い輪がボールに重なったら**、上にスワイプ",
      vi: "Khi **vòng trắng thu vào bóng**, vuốt lên để đánh",
      es: "Cuando **el aro blanco toque la pelota**, desliza hacia arriba",
    },
    mouse: {
      zh: "**白圈縮到球上**時，按住滑鼠往上拖回擊",
      en: "When **the white ring meets the ball**, drag the mouse up to hit",
      ja: "**白い輪がボールに重なったら**、マウスで上にドラッグ",
      vi: "Khi **vòng trắng thu vào bóng**, kéo chuột lên để đánh",
      es: "Cuando **el aro blanco toque la pelota**, arrastra hacia arriba",
    },
  },
  {
    touch: {
      zh: "**滑越長**打越深，輕輕一撥是吊小球",
      en: "**Longer swipes** go deeper; a little flick is a dink",
      ja: "**長くスワイプ**するほど深く、軽くはじくとディンク",
      vi: "**Vuốt càng dài** bóng càng sâu, vuốt nhẹ là dink",
      es: "**Cuanto más largo**, más profundo; un toque corto es un dink",
    },
    mouse: {
      zh: "**拖越長**打越深，輕輕一撥是吊小球",
      en: "**Longer drags** go deeper; a little flick is a dink",
      ja: "**長くドラッグ**するほど深く、軽くはじくとディンク",
      vi: "**Kéo càng dài** bóng càng sâu, kéo nhẹ là dink",
      es: "**Cuanto más largo**, más profundo; un toque corto es un dink",
    },
  },
  {
    touch: {
      zh: "**滑越快**打越平，慢慢滑變高吊球",
      en: "**Faster swipes** fly flatter; a slow one is a lob",
      ja: "**速くスワイプ**するほど低く速く、ゆっくりだとロブ",
      vi: "**Vuốt càng nhanh** bóng càng căng, vuốt chậm thành lob",
      es: "**Más rápido**, más plano; despacio sale un globo",
    },
    mouse: {
      zh: "**拖越快**打越平，慢慢拖變高吊球",
      en: "**Faster drags** fly flatter; a slow one is a lob",
      ja: "**速くドラッグ**するほど低く速く、ゆっくりだとロブ",
      vi: "**Kéo càng nhanh** bóng càng căng, kéo chậm thành lob",
      es: "**Más rápido**, más plano; despacio sale un globo",
    },
  },
  {
    touch: {
      zh: "**往下甩**殺高球，**點一下**擋回去",
      en: "**Flick down** to smash a high ball, **tap** to block",
      ja: "**下にはじいて**スマッシュ、**タップ**でブロック",
      vi: "**Vuốt xuống** để đập bóng cao, **chạm** để chặn",
      es: "**Desliza hacia abajo** para rematar, **toca** para bloquear",
    },
    mouse: {
      zh: "**往下甩**殺高球，**點一下**擋回去",
      en: "**Drag down** to smash a high ball, **click** to block",
      ja: "**下にドラッグ**でスマッシュ、**クリック**でブロック",
      vi: "**Kéo xuống** để đập bóng cao, **nhấp** để chặn",
      es: "**Arrastra hacia abajo** para rematar, **haz clic** para bloquear",
    },
  },
  {
    touch: {
      zh: "連續回擊集滿^^大招能量^^，下一球自動放大招",
      en: "Fill the ^^power meter^^ and your next hit is a power shot",
      ja: "連続で返して^^必殺ゲージ^^をためると、次は必殺ショット",
      vi: "Nạp đầy ^^năng lượng^^, cú tiếp theo là cú đặc biệt",
      es: "Llena la ^^barra de energía^^ y tu próximo golpe será especial",
    },
    mouse: {
      zh: "連續回擊集滿^^大招能量^^，下一球自動放大招",
      en: "Fill the ^^power meter^^ and your next hit is a power shot",
      ja: "連続で返して^^必殺ゲージ^^をためると、次は必殺ショット",
      vi: "Nạp đầy ^^năng lượng^^, cú tiếp theo là cú đặc biệt",
      es: "Llena la ^^barra de energía^^ y tu próximo golpe será especial",
    },
  },
  {
    touch: {
      zh: "大招時**往旁邊滑**，打出繞柱球",
      en: "With a power shot ready, **swipe sideways** to go round the post",
      ja: "必殺ショットの時は**横にスワイプ**でポスト回し",
      vi: "Khi có cú đặc biệt, **vuốt ngang** để đánh vòng cột",
      es: "Con el golpe especial, **desliza de lado** para rodear el poste",
    },
    mouse: {
      zh: "大招時**往旁邊拖**，打出繞柱球",
      en: "With a power shot ready, **drag sideways** to go round the post",
      ja: "必殺ショットの時は**横にドラッグ**でポスト回し",
      vi: "Khi có cú đặc biệt, **kéo ngang** để đánh vòng cột",
      es: "Con el golpe especial, **arrastra de lado** para rodear el poste",
    },
  },
];

/** The shot each hit made. */
export const KIND: Record<ShotKind, Text> = {
  dink: { zh: "吊小球", en: "Dink", ja: "ディンク", vi: "Dink", es: "Dink" },
  drop: { zh: "放小球", en: "Drop", ja: "ドロップ", vi: "Drop", es: "Dejada" },
  drive: { zh: "抽球", en: "Drive", ja: "ドライブ", vi: "Drive", es: "Drive" },
  lob: { zh: "高吊球", en: "Lob", ja: "ロブ", vi: "Lob", es: "Globo" },
  smash: { zh: "殺球", en: "Smash", ja: "スマッシュ", vi: "Đập bóng", es: "Remate" },
  block: { zh: "擋球", en: "Block", ja: "ブロック", vi: "Chặn bóng", es: "Bloqueo" },
};

/** How a hit was timed, or how the rally ended. */
export const GRADE: Record<Feedback["grade"], { text: Text; tone: string }> = {
  perfect: { text: { zh: "完美", en: "Perfect", ja: "パーフェクト", vi: "Hoàn hảo", es: "Perfecto" }, tone: "text-accent" },
  good: { text: { zh: "不錯", en: "Nice", ja: "ナイス", vi: "Tốt", es: "Bien" }, tone: "text-ink" },
  early: { text: { zh: "太早", en: "Too early", ja: "早い", vi: "Sớm quá", es: "Muy pronto" }, tone: "text-warning" },
  late: { text: { zh: "太晚", en: "Too late", ja: "遅い", vi: "Muộn quá", es: "Muy tarde" }, tone: "text-warning" },
  miss: { text: { zh: "沒接到", en: "Missed", ja: "届かず", vi: "Hụt bóng", es: "Fallaste" }, tone: "text-error" },
  whiff: { text: { zh: "揮空了", en: "Whiffed", ja: "空振り", vi: "Đánh hụt", es: "Al aire" }, tone: "text-error" },
  winner: { text: { zh: "得分", en: "Point!", ja: "得点！", vi: "Ghi điểm!", es: "¡Punto!" }, tone: "text-accent" },
  saved: { text: { zh: "被救回了", en: "Saved", ja: "返された", vi: "Bị cứu", es: "Devuelta" }, tone: "text-warning" },
};

/** Your shot that went wrong, and the opponent's that won you the point. */
export const OUTCOME = {
  net: { zh: "掛網", en: "Into the net", ja: "ネット", vi: "Vào lưới", es: "A la red" },
  out: { zh: "出界", en: "Out", ja: "アウト", vi: "Ra ngoài", es: "Fuera" },
} satisfies Record<string, Text>;
export const THEIR_OUTCOME = {
  net: { zh: "對手掛網", en: "They hit the net", ja: "相手のネット", vi: "Đối thủ đánh vào lưới", es: "El rival la echó a la red" },
  out: { zh: "對手出界", en: "They hit it out", ja: "相手のアウト", vi: "Đối thủ đánh ra ngoài", es: "El rival la mandó fuera" },
} satisfies Record<string, Text>;

/** The difficulties, with what to expect from each. */
export const LEVEL_COPY: Record<Level, { name: Text; about: Text }> = {
  easy: {
    name: { zh: "簡單", en: "Easy", ja: "かんたん", vi: "Dễ", es: "Fácil" },
    about: {
      zh: "對手常失誤，球速慢，適合熟悉手感",
      en: "The opponent misses often and hits slowly: good for getting the feel",
      ja: "相手はミスが多く球も遅め。感覚をつかむのにぴったり",
      vi: "Đối thủ hay đánh hỏng, bóng chậm, hợp để làm quen",
      es: "El rival falla a menudo y juega lento: ideal para coger el tacto",
    },
  },
  normal: {
    name: { zh: "普通", en: "Normal", ja: "ふつう", vi: "Thường", es: "Normal" },
    about: {
      zh: "對手會抓你飄高的球殺下來",
      en: "The opponent smashes any ball you leave too high",
      ja: "浮いた球は相手にスマッシュされる",
      vi: "Đối thủ sẽ đập những quả bạn đánh bổng",
      es: "El rival remata cualquier bola que dejes alta",
    },
  },
  hard: {
    name: { zh: "困難", en: "Hard", ja: "むずかしい", vi: "Khó", es: "Difícil" },
    about: {
      zh: "對手少失誤，專打你的反拍和腳邊",
      en: "The opponent rarely misses and aims at your backhand and feet",
      ja: "相手はミスが少なく、バックハンドと足元を狙ってくる",
      vi: "Đối thủ ít lỗi, nhắm vào trái tay và dưới chân bạn",
      es: "El rival casi no falla y apunta a tu revés y a tus pies",
    },
  },
};

export const MODE_COPY: Record<Mode, Text> = {
  singles: { zh: "單打", en: "Singles", ja: "シングルス", vi: "Đơn", es: "Individual" },
  doubles: { zh: "雙打", en: "Doubles", ja: "ダブルス", vi: "Đôi", es: "Dobles" },
};

/** Between the parts of a label: Chinese and Japanese run them together with a middle dot. */
export const sep = (lang: Lang) => (isChinese(lang) || lang === "ja" ? "・" : " · ");

/** The levels: each one's name and what to do. */
export const DRILL_COPY: Record<DrillId, { name: Text; goal: Text }> = {
  serve: {
    name: { zh: "發球 10 球", en: "Serve 10", ja: "サーブ10本", vi: "Giao 10 quả", es: "10 saques" },
    goal: {
      zh: "下手發到對角發球區，越深、越靠邊線分數越高",
      en: "Serve underhand into the diagonal court: deeper and closer to the sideline scores more",
      ja: "対角のサービスコートへアンダーサーブ。深く、サイドライン寄りほど高得点",
      vi: "Giao bóng thấp tay vào ô chéo góc: càng sâu, càng sát biên càng nhiều điểm",
      es: "Saca por abajo al cuadro en diagonal: cuanto más profundo y más cerca de la línea, más puntos",
    },
  },
  bounce: {
    name: { zh: "雙彈跳", en: "Double bounce", ja: "ツーバウンドルール", vi: "Luật hai lần nảy", es: "Doble bote" },
    goal: {
      zh: "發完球往前幾步，接發球會從空中飛過來：先讓它彈一次再打",
      en: "After your serve you step in and the return flies at you: let it bounce once before you hit it",
      ja: "サーブ後に少し前へ。返球はノーバウンドで来るので、一度バウンドさせてから打つ",
      vi: "Giao xong bạn tiến lên vài bước, bóng trả giao bay tới: để nó nảy một lần rồi mới đánh",
      es: "Tras sacar das unos pasos y el resto te llega por el aire: déjalo botar una vez antes de golpear",
    },
  },
  third: {
    name: { zh: "第三球吊小球", en: "Third-shot drop", ja: "サードショットドロップ", vi: "Cú thứ ba thả bóng", es: "Dejada de tercer golpe" },
    goal: {
      zh: "發球後，把第三球輕輕吊進對方廚房：手指只劃一小段",
      en: "After your serve, drop the third ball softly into their kitchen: just a short swipe",
      ja: "サーブ後、3球目を相手のキッチンにそっと落とす。指は短くひと振り",
      vi: "Sau khi giao, thả cú thứ ba thật nhẹ vào bếp đối thủ: chỉ vuốt một đoạn ngắn",
      es: "Tras sacar, deja caer suave el tercer golpe en su cocina: solo un deslizamiento corto",
    },
  },
  dink: {
    name: { zh: "Dink 對決", en: "Dink duel", ja: "ディンク対決", vi: "Đấu dink", es: "Duelo de dinks" },
    goal: {
      zh: "站在廚房線前，只能把球輕輕吊進對方廚房，連續 15 拍。手指只劃一小段",
      en: "At the kitchen line, nothing but soft dinks into their kitchen, 15 in a row. Just short swipes",
      ja: "キッチンラインからディンクだけ。相手のキッチンへ15本連続。指は短くひと振り",
      vi: "Đứng ở vạch bếp, chỉ dink nhẹ vào bếp đối thủ, 15 cú liên tiếp. Chỉ vuốt một đoạn ngắn",
      es: "En la línea de cocina, solo dinks suaves a su cocina, 15 seguidos. Solo deslizamientos cortos",
    },
  },
  wall: {
    name: { zh: "廚房線守備", en: "Kitchen-line wall", ja: "キッチンライン守備", vi: "Giữ vạch bếp", es: "Muro en la cocina" },
    goal: {
      zh: "站在廚房線前擋 10 球：快球直接擋回去，掉進廚房的球要等它彈地",
      en: "Block 10 at the kitchen line: volley the fast ones, let balls dropping into the kitchen bounce first",
      ja: "キッチンラインで10球ブロック。速い球はボレー、キッチンに落ちる球はバウンドを待つ",
      vi: "Chặn 10 quả ở vạch bếp: bóng nhanh thì vô lê, bóng rơi vào bếp thì chờ nảy",
      es: "Bloquea 10 en la línea de cocina: volea las rápidas y deja botar las que caen en la cocina",
    },
  },
};

/** A ruling in a level: its headline, and why. A serve's own verdict comes from lib/serve.ts. */
export const CALL_COPY: Record<Exclude<CallCode, "serve">, { title: Text; why?: Text }> = {
  made: { title: { zh: "成功", en: "Made it", ja: "成功", vi: "Thành công", es: "¡Bien!" } },
  bounce: {
    title: { zh: "犯規：雙彈跳", en: "Fault: double bounce", ja: "フォルト：ツーバウンド", vi: "Lỗi: hai lần nảy", es: "Falta: doble bote" },
    why: {
      zh: "發球後，接發球和第三球都要先彈一次才能打",
      en: "After the serve, the return and the third ball must each bounce before they are hit",
      ja: "サーブ後、リターンと3球目はバウンドしてから打つ",
      vi: "Sau giao bóng, cú trả giao và cú thứ ba đều phải nảy một lần mới được đánh",
      es: "Tras el saque, el resto y el tercer golpe deben botar antes de golpearlos",
    },
  },
  kitchen: {
    title: { zh: "犯規：在廚房裡截擊", en: "Fault: volley in the kitchen", ja: "フォルト：キッチン内でボレー", vi: "Lỗi: vô lê trong bếp", es: "Falta: volea en la cocina" },
    why: {
      zh: "球還沒落地就打，腳不能在廚房裡。等它彈地再打就沒事",
      en: "To hit it before it lands, your feet can't be in the kitchen. Let it bounce and it's fine",
      ja: "ノーバウンドで打つなら足はキッチンの外に。バウンド後なら大丈夫",
      vi: "Đánh khi bóng chưa chạm đất thì chân không được ở trong bếp. Đợi bóng nảy thì không sao",
      es: "Para golpearla sin bote no puedes pisar la cocina. Si la dejas botar, vale",
    },
  },
  notKitchen: {
    title: { zh: "沒進廚房", en: "Not in the kitchen", ja: "キッチンに入らず", vi: "Không vào bếp", es: "No entró en la cocina" },
    why: {
      zh: "要輕輕落進對方廚房，他們才沒辦法殺球",
      en: "Land it softly in their kitchen, so they can't attack it",
      ja: "相手のキッチンにそっと落とせば、強打されない",
      vi: "Thả nhẹ vào bếp đối thủ thì họ không thể tấn công",
      es: "Déjala suave en su cocina y no podrán atacarla",
    },
  },
};

/** The words around the levels. */
export const LEVEL_UI = {
  levels: { zh: "關卡挑戰", en: "Challenges", ja: "チャレンジ", vi: "Thử thách", es: "Desafíos" },
  levelsTitle: { zh: "關卡挑戰", en: "Challenges", ja: "チャレンジ", vi: "Thử thách", es: "Desafíos" },
  levelsAbout: {
    zh: "每關練一個技巧或一條規則，拿星星過關",
    en: "Each level is one skill or one rule. Earn stars to clear it",
    ja: "1ステージに1つの技かルール。星を集めてクリア",
    vi: "Mỗi màn là một kỹ năng hoặc một luật. Kiếm sao để qua màn",
    es: "Cada nivel es una técnica o una regla. Gana estrellas para superarlo",
  },
  levelN: { zh: "第 {n} 關", en: "Level {n}", ja: "ステージ{n}", vi: "Màn {n}", es: "Nivel {n}" },
  ballOf: { zh: "第 {n} / {total} 球", en: "Ball {n} of {total}", ja: "{n} / {total}球目", vi: "Quả {n}/{total}", es: "Pelota {n} de {total}" },
  made: { zh: "成功", en: "Made", ja: "成功", vi: "Thành công", es: "Logradas" },
  inARow: { zh: "連續", en: "In a row", ja: "連続", vi: "Liên tiếp", es: "Seguidos" },
  longestRun: { zh: "最長連續", en: "Longest run", ja: "最長連続", vi: "Chuỗi dài nhất", es: "Mejor racha" },
  stars: { zh: "{n} 顆星", en: "{n} of 3 stars", ja: "星{n}つ", vi: "{n} sao", es: "{n} de 3 estrellas" },
  starGoals: { zh: "過關門檻", en: "Stars at", ja: "星の目標", vi: "Mốc sao", es: "Estrellas con" },
  nextLevel: { zh: "下一關", en: "Next level", ja: "次のステージ", vi: "Màn tiếp theo", es: "Siguiente nivel" },
  learnRule: { zh: "到 3D 教學看這條規則", en: "See this rule in 3D", ja: "3Dでこのルールを見る", vi: "Xem luật này bằng 3D", es: "Ver esta regla en 3D" },
  levelOver: { zh: "關卡結束・{name}", en: "Level over · {name}", ja: "ステージ終了・{name}", vi: "Hết màn · {name}", es: "Fin del nivel · {name}" },
} satisfies Record<string, Text>;
