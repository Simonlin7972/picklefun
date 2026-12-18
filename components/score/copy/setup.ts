import type { Text } from "@/lib/i18n";

/**
 * The words of the scoreboard's first page, where a match or a night of rotation is set up.
 * {…} is filled in where it is used.
 */
export const SETUP = {
  voice: { zh: "念出報分", en: "Read out the score", ja: "スコアを読み上げる", vi: "Đọc điểm thành tiếng", es: "Cantar el marcador", ko: "점수 읽어 주기" },
  install: {
    zh: "加到主畫面，在球場上一點就開",
    en: "Add to Home Screen to open it in one tap at the court",
    ja: "ホーム画面に追加して、コートでワンタップで開く",
    vi: "Thêm vào màn hình chính, ra sân chạm là mở",
    es: "Añadir a la pantalla de inicio para abrirlo con un toque en la pista",
    ko: "홈 화면에 추가하고 코트에서 한 번에 열기",
  },
  lesson: {
    zh: "看不懂報分？看 3D 計分教學",
    en: "Score calls confusing? Watch the 3D lesson",
    ja: "コールがわからない？3Dレッスンを見る",
    vi: "Chưa hiểu cách đọc điểm? Xem bài học 3D",
    es: "¿No entiendes el tanteo? Mira la lección 3D",
    ko: "점수 콜이 헷갈린다면? 3D 레슨 보기",
  },

  titleSingle: { zh: "開一場比賽", en: "Start a match", ja: "試合を始める", vi: "Bắt đầu một trận", es: "Nuevo partido", ko: "경기 시작하기" },
  titleRotation: { zh: "今晚輪流打", en: "Open play tonight", ja: "今夜のローテーション", vi: "Xoay vòng tối nay", es: "Rotación de esta noche", ko: "오늘 밤 로테이션" },
  subSingle: {
    zh: "{rules}・名字都可以不填",
    en: "{rules} · Names are optional",
    ja: "{rules}・名前は空欄でもOK",
    vi: "{rules} · Không cần nhập tên",
    es: "{rules} · Los nombres son opcionales",
    ko: "{rules} · 이름은 안 써도 돼요",
  },
  subRotation: {
    zh: "人比場地多的時候，幫你排誰上場",
    en: "More players than courts? We'll sort out who plays next",
    ja: "人数がコートより多いとき、誰が入るかを決めます",
    vi: "Người đông hơn sân? Mình xếp giúp ai vào sân",
    es: "¿Más jugadores que pistas? Te organizamos quién entra",
    ko: "사람이 코트보다 많을 때 누가 들어갈지 정해 줘요",
  },
  // The two halves of the switch under the title: half the screen each.
  single: { zh: "打一場", en: "One match", ja: "1試合", vi: "Một trận", es: "Un partido", ko: "한 경기" },
  rotation: { zh: "輪流打", en: "Rotation", ja: "ローテーション", vi: "Xoay vòng", es: "Rotación", ko: "로테이션" },

  pickRegulars: {
    zh: "從常打的球友選（{n} 位）",
    en: "Pick from regulars ({n})",
    ja: "いつものメンバーから選ぶ（{n}人）",
    vi: "Chọn từ bạn chơi quen ({n})",
    es: "Elegir de los habituales ({n})",
    ko: "자주 치는 멤버에서 고르기 ({n}명)",
  },
  formatQ: { zh: "雙打還是單打？", en: "Doubles or singles?", ja: "ダブルス？シングルス？", vi: "Đánh đôi hay đánh đơn?", es: "¿Dobles o individuales?", ko: "복식인가요, 단식인가요?" },
  doubles: { zh: "雙打", en: "Doubles", ja: "ダブルス", vi: "Đánh đôi", es: "Dobles", ko: "복식" },
  singles: { zh: "單打", en: "Singles", ja: "シングルス", vi: "Đánh đơn", es: "Individuales", ko: "단식" },
  // Beside the one name field in singles, in the same 4.5rem column as the doubles sides.
  player: { zh: "球員", en: "Player", ja: "選手", vi: "Người chơi", es: "Jugador", ko: "선수" },
  playerOf: { zh: "{team}的球員", en: "{team}: player", ja: "{team}の選手", vi: "Người chơi của {team}", es: "{team}: jugador", ko: "{team} 선수" },
  teamNameOf: { zh: "{team}的隊名", en: "{team} team name", ja: "{team}のチーム名", vi: "Tên của {team}", es: "Nombre del equipo {team}", ko: "{team} 이름" },
  // Beside each name field, in a column 4.5rem wide: two short lines at most.
  startsRight: { zh: "開局站右", en: "Starts right", ja: "開始時は右", vi: "Bắt đầu bên phải", es: "Empieza a la derecha", ko: "처음엔 오른쪽" },
  left: { zh: "站左", en: "Left", ja: "左", vi: "Bên trái", es: "Izquierda", ko: "왼쪽" },
  playerRight: {
    zh: "{team}開局站右的球員",
    en: "{team}: player starting on the right",
    ja: "{team}：開始時に右に立つ選手",
    vi: "{team}: người bắt đầu bên phải",
    es: "{team}: jugador que empieza a la derecha",
    ko: "{team}: 처음에 오른쪽에 서는 선수",
  },
  playerLeft: {
    zh: "{team}站左的球員",
    en: "{team}: player on the left",
    ja: "{team}：左に立つ選手",
    vi: "{team}: người bên trái",
    es: "{team}: jugador de la izquierda",
    ko: "{team}: 왼쪽 선수",
  },
  swapOf: { zh: "{team}左右交換", en: "{team}: swap left and right", ja: "{team}の左右を入れ替え", vi: "{team}: đổi trái phải", es: "{team}: cambiar de lado", ko: "{team} 좌우 바꾸기" },
  // Under an icon on a button 3.5rem wide.
  swap: { zh: "交換", en: "Swap", ja: "入れ替え", vi: "Đổi", es: "Cambiar", ko: "바꾸기" },

  winAtQ: { zh: "打到幾分？", en: "Play to how many?", ja: "何点先取？", vi: "Chơi đến mấy điểm?", es: "¿A cuántos puntos?", ko: "몇 점까지?" },
  winAtNote: {
    zh: "都要領先 2 分才算贏。平常打 11 分，比賽常打 15 或 21 分；人多、想快點輪的時候打 7 分。",
    en: "You must win by 2. Most games go to 11; tournaments often play to 15 or 21. Play to 7 when there's a crowd and you want to rotate faster.",
    ja: "どちらも2点差をつけて勝ち。普段は11点、大会では15点や21点もよくあります。人が多くて早く回したいときは7点で。",
    vi: "Phải hơn 2 điểm mới thắng. Thường chơi đến 11; giải đấu hay chơi đến 15 hoặc 21. Đông người, muốn xoay nhanh thì chơi đến 7.",
    es: "Hay que ganar por 2. Lo normal es a 11; en torneos se juega a menudo a 15 o 21. Jugad a 7 si hay mucha gente y queréis rotar más rápido.",
    ko: "2점 차로 앞서야 이겨요. 보통은 11점, 대회에서는 15점이나 21점도 많아요. 사람이 많아 빨리 돌리고 싶으면 7점으로 하세요.",
  },
  firstServeQ: {
    zh: "哪一隊先發球？",
    en: "Which team serves first?",
    ja: "どちらのチームが先にサーブ？",
    vi: "Đội nào giao bóng trước?",
    es: "¿Qué equipo saca primero?",
    ko: "어느 팀이 먼저 서브하나요?",
  },
  firstServeNote: {
    zh: "「左右」以球員面向球網為準。先發隊由站右的人發第一球，報 0–0–2。",
    en: "Left and right are as each player faces the net. On the team serving first, the player on the right serves first and calls 0–0–2.",
    ja: "「左右」はネットに向かって見た向きです。先にサーブするチームは右に立つ人が最初にサーブし、0–0–2とコールします。",
    vi: "Trái, phải tính theo hướng người chơi nhìn ra lưới. Đội giao trước do người bên phải giao quả đầu tiên, đọc 0–0–2.",
    es: "Izquierda y derecha, mirando a la red. En el equipo que saca primero, saca quien está a la derecha y canta 0-0-2.",
    ko: "좌우는 선수가 네트를 바라본 기준이에요. 먼저 서브하는 팀은 오른쪽 선수가 첫 서브를 넣고 0–0–2로 콜해요.",
  },
  firstServeNoteSingles: {
    zh: "先發的人從右邊發第一球，報 0–0。之後發球的人看自己的分數：偶數站右、奇數站左。",
    en: "The first server serves from the right and calls 0–0. After that, servers stand by their own score: even on the right, odd on the left.",
    ja: "最初のサーバーは右から打ち、0–0とコールします。その後はサーバー自身の点数で立ち位置が決まります：偶数は右、奇数は左。",
    vi: "Người giao trước giao từ bên phải, đọc 0–0. Sau đó người giao đứng theo điểm của mình: chẵn bên phải, lẻ bên trái.",
    es: "Quien saca primero lo hace desde la derecha y canta 0-0. Después, quien saca se coloca según sus propios puntos: pares a la derecha, impares a la izquierda.",
    ko: "먼저 서브하는 사람은 오른쪽에서 첫 서브를 넣고 0–0으로 콜해요. 그다음부터는 서버 자기 점수로 서요: 짝수면 오른쪽, 홀수면 왼쪽.",
  },
  start: { zh: "開始比賽", en: "Start match", ja: "試合開始", vi: "Bắt đầu trận", es: "Empezar partido", ko: "경기 시작" },

  pickHint: {
    zh: "點今天這場的人，照你點的順序填進空的位置：橘隊右、橘隊左、藍隊右、藍隊左。",
    en: "Tap who's playing this match. They fill the empty spots in the order you tap: Orange right, Orange left, Blue right, Blue left.",
    ja: "この試合に出る人をタップ。タップした順に空いた位置へ入ります：オレンジ右、オレンジ左、ブルー右、ブルー左。",
    vi: "Chạm vào người chơi trận này. Họ vào chỗ trống theo thứ tự bạn chạm: Cam phải, Cam trái, Xanh phải, Xanh trái.",
    es: "Toca a quienes juegan este partido. Ocupan los huecos en el orden en que los toques: Naranja derecha, Naranja izquierda, Azul derecha, Azul izquierda.",
    ko: "이번 경기에 나올 사람을 탭하세요. 탭한 순서대로 빈자리에 들어가요: 오렌지 오른쪽, 오렌지 왼쪽, 블루 오른쪽, 블루 왼쪽.",
  },
  pickHintSingles: {
    zh: "點今天這場的人，照你點的順序填進空的位置：橘隊、藍隊。",
    en: "Tap who's playing this match. They fill the empty spots in the order you tap: Orange, then Blue.",
    ja: "この試合に出る人をタップ。タップした順に空いた位置へ入ります：オレンジ、ブルー。",
    vi: "Chạm vào người chơi trận này. Họ vào chỗ trống theo thứ tự bạn chạm: Cam rồi Xanh.",
    es: "Toca a quienes juegan este partido. Ocupan los huecos en el orden en que los toques: Naranja y luego Azul.",
    ko: "이번 경기에 나올 사람을 탭하세요. 탭한 순서대로 빈자리에 들어가요: 오렌지, 블루.",
  },
  pickFull: { zh: "空的位置都選好了", en: "All the empty spots are filled", ja: "空いた位置はすべて埋まりました", vi: "Đã chọn đủ chỗ trống", es: "Ya están cubiertos todos los huecos", ko: "빈자리를 모두 골랐어요" },
} satisfies Record<string, Text>;
