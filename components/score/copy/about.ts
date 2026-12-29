import type { Text } from "@/lib/i18n";

/**
 * What the scoreboard is and how to use it, read under the setup form and by search engines,
 * which see nothing of the scoreboard itself. The names of its choices (打一場, 輪流打, 交流, 贏的留下)
 * are the ones on its buttons in setup.ts and rotation.ts: change them together.
 * The title leads with what people search for in each language (docs/seo-plan.md 4.2).
 */
export const ABOUT = {
  title: {
    zh: "匹克球計分器：免費線上計分板",
    en: "Free online pickleball score keeper",
    ja: "ピックルボールの点数アプリ：無料のオンラインスコアボード",
    vi: "App tính điểm pickleball: bảng điểm online miễn phí",
    es: "Marcador de pickleball online y gratis",
    ko: "피클볼 점수 앱: 무료 온라인 점수판",
  },
  /** For search results, link previews and the structured data. */
  description: {
    zh: "免費的匹克球計分器，手機打開就是線上計分板：每球只按誰贏，自動報分 4-2-1，顯示誰發球、站哪邊，人多還能排輪流上場。免下載，離線也能用。",
    en: "Free pickleball score keeper for your phone. Tap who won each rally: it calls the score (4-2-1), shows who serves, and runs open play rotations. Works offline.",
    ja: "無料で使えるピックルボールの点数アプリ。ラリーに勝ったチームをタップするだけで、4-2-1のコール、サーバー、立ち位置を自動で表示。人数が多い日の組み合わせも決められます。ダウンロード不要、オフライン対応。",
    vi: "App tính điểm pickleball miễn phí trên trình duyệt: chạm đội thắng, app tự hô điểm 4-2-1, chỉ ai giao bóng và xếp cặp xoay vòng. Mất mạng vẫn dùng được.",
    es: "Marcador de pickleball gratis para el móvil: toca quién ganó el punto y te dice el tanteo (4-2-1) y quién saca. Organiza rotaciones y funciona sin conexión.",
    ko: "무료 피클볼 점수판이에요. 랠리마다 이긴 팀만 누르면 4-2-1 콜, 서버, 서는 위치를 알려 주고, 사람이 많은 날엔 대진도 짜 줘요. 다운로드 없이 오프라인에서도 쓸 수 있어요.",
  },
  intro: {
    zh: "匹克球專用的線上計分板，手機打開網頁就能用，免費、不用下載也不用註冊。單打、雙打都可以，一局打到 7、11、15 或 21 分。",
    en: "This is a pickleball scoreboard that runs in your phone's browser. It's free, with nothing to download and no account to create. It handles singles and doubles, with games to 7, 11, 15 or 21.",
    ja: "スマホのブラウザで開くだけで使える、ピックルボール専用のスコアボードです。無料で、ダウンロードも登録もいりません。シングルスとダブルスに対応し、7・11・15・21点先取から選べます。",
    vi: "Bảng điểm dành riêng cho pickleball, mở ngay trên trình duyệt điện thoại. Miễn phí, không cần tải về hay đăng ký. Dùng cho cả đánh đơn và đánh đôi, ván đến 7, 11, 15 hoặc 21 điểm.",
    es: "Es un marcador hecho para pickleball que se abre en el navegador del móvil. Es gratis, sin descargas ni registro. Sirve para individuales y dobles, con partidos a 7, 11, 15 o 21 puntos.",
    ko: "휴대폰 브라우저에서 바로 여는 피클볼 전용 점수판이에요. 무료이고, 다운로드나 가입이 필요 없어요. 단식과 복식 모두 되고, 7점, 11점, 15점, 21점 경기 중에 고를 수 있어요.",
  },
  scoringHead: {
    zh: "怎麼用計分器計分",
    en: "How to keep score with it",
    ja: "点数のつけ方",
    vi: "Cách ghi điểm",
    es: "Cómo llevar el marcador",
    ko: "점수 기록하는 법",
  },
  scoring: {
    zh: "選「打一場」，選好哪一隊先發球就能開始。每打完一球，按贏的那一隊，分數、發球員和站位都會自動算好，按錯了可以撤銷。計分用的是發球得分制：只有發球方贏球才得分，領先 2 分才算贏。",
    en: "Choose One match, add names if you like, pick which team serves first and start. After each rally, tap the team that won it, and the score, the server and the positions are worked out for you. It uses side-out scoring: only the serving team scores, and you have to win by 2. If you tap the wrong team, undo it.",
    ja: "「1試合」を選び、先にサーブするチームを決めたら開始です。名前は空欄でもかまいません。ラリーが終わるたびに勝ったチームをタップすると、得点、サーバー、立ち位置が自動で決まります。サイドアウト制なので、得点できるのはサーブ側だけ、勝つには2点差が必要です。押し間違えても取り消せます。",
    vi: "Chọn “Một trận”, chọn đội giao bóng trước rồi bắt đầu; tên có thể bỏ trống. Sau mỗi pha bóng, chạm vào đội thắng, app sẽ tự tính điểm, người giao bóng và vị trí đứng. Chỉ đội đang giao mới được điểm và phải thắng cách biệt 2 điểm. Chạm nhầm thì hoàn tác được.",
    es: "Elige «Un partido», pon los nombres si quieres, decide qué equipo saca primero y empieza. Después de cada punto, toca el equipo que lo ganó: el marcador calcula los puntos, el sacador y las posiciones. Usa la puntuación de saque: solo suma el equipo que saca y hay que ganar por 2. Si te equivocas, puedes deshacerlo.",
    ko: "‘한 경기’를 고르고, 먼저 서브할 팀을 정하면 바로 시작할 수 있어요. 이름은 비워 둬도 돼요. 랠리가 끝날 때마다 이긴 팀을 누르면 점수, 서버, 서는 위치를 자동으로 계산해요. 사이드 아웃 스코어링이라 서브 팀만 점수를 얻고, 2점 차로 이겨야 해요. 잘못 눌러도 되돌릴 수 있어요.",
  },
  callHead: {
    zh: "4-2-1 報分是什麼意思",
    en: "What a call like 4-2-1 means",
    ja: "「4-2-1」のコールの意味",
    vi: "Hô điểm 4-2-1 nghĩa là gì",
    es: "Qué significa cantar 4-2-1",
    ko: "4-2-1 콜의 뜻",
  },
  call: {
    zh: "雙打報分要念三個數字：發球方分數、接球方分數、第幾位發球員。4-2-1 就是發球方 4 分、接球方 2 分，1 號發球員發球，開局是 0-0-2；單打只念前兩個數字。畫面會直接寫出該怎麼報，也可以用語音念出來。",
    en: "In doubles you call three numbers: the serving team's score, the receiving team's score, and whether server 1 or 2 is serving. So 4-2-1 means the serving team has 4, the receivers have 2, and server 1 is up. A game starts at 0-0-2. Singles uses only the first two numbers. The screen shows the call, who serves and which side everyone stands on, and it can read the score out loud.",
    ja: "ダブルスでは3つの数字をコールします。順に、サーブ側の得点、レシーブ側の得点、何番目のサーバーかです。「4-2-1」なら、サーブ側が4点、レシーブ側が2点で、1番目のサーバーがサーブします。試合開始は「0-0-2」、シングルスは最初の2つだけです。画面にはコール、サーバー、全員の立ち位置が表示され、音声で読み上げることもできます。",
    vi: "Khi đánh đôi, bạn hô ba con số: điểm bên giao bóng, điểm bên đỡ giao bóng và người giao bóng số mấy. 4-2-1 nghĩa là bên giao có 4 điểm, bên đỡ có 2 điểm và người giao bóng số 1 đang giao. Đầu ván hô 0-0-2. Đánh đơn chỉ hô hai số đầu. Màn hình hiện sẵn câu hô điểm, ai giao bóng, ai đứng bên nào, và có thể đọc điểm thành tiếng.",
    es: "En dobles se cantan tres números: los puntos del equipo que saca, los del equipo que resta y si saca el sacador 1 o el 2. Así, 4-2-1 quiere decir que el equipo que saca tiene 4, el que resta tiene 2 y saca el sacador 1. El partido empieza en 0-0-2. En individuales solo se cantan los dos primeros. La pantalla muestra el tanteo, quién saca y en qué lado va cada uno, y puede cantarlo en voz alta.",
    ko: "복식에서는 숫자 세 개를 불러요. 서브 팀 점수, 리시브 팀 점수, 그리고 몇 번째 서버인지예요. 4-2-1이면 서브 팀이 4점, 리시브 팀이 2점이고 첫 번째 서버가 서브해요. 경기는 0-0-2로 시작하고, 단식은 앞의 두 숫자만 불러요. 화면에 콜, 서버, 각자 서는 위치가 나오고, 소리로 읽어 줄 수도 있어요.",
  },
  rotationHead: {
    zh: "人多的時候，幫你排誰上場",
    en: "Rotations for open play",
    ja: "人数が多い日の組み合わせ",
    vi: "Xếp cặp xoay vòng khi đông người",
    es: "Rotaciones cuando sois muchos",
    ko: "사람이 많을 때 대진 짜기",
  },
  rotation: {
    zh: "選「輪流打」，輸入今天來的 4 到 24 個人，就會排好每場的搭檔和對手。「交流」每場換人搭檔，打最少場的先上；「贏的留下」讓贏的隊伍留在場上，連贏 2 場兩隊都換下來。",
    en: "Choose Rotation and enter tonight's players, from 4 to 24. Mixer gives everyone a new partner each game on up to 4 courts, and whoever has played least goes on first. Winners stay keeps the winning team on court until they have won 2 in a row.",
    ja: "「ローテーション」を選び、今日のメンバーを4〜24人入力すると、毎試合のペアと対戦相手が決まります。「交流」は試合ごとにペアを替え、コートは4面まで、試合数の少ない人から入ります。「勝ち残り」は勝ったペアがコートに残り、2連勝したら両ペアとも交代です。",
    vi: "Chọn “Xoay vòng” rồi nhập từ 4 đến 24 người chơi hôm nay, app sẽ xếp cặp và đối thủ cho từng trận. “Đổi cặp” cho mỗi người một đồng đội mới ở mỗi trận, tối đa 4 sân, ai đánh ít nhất vào trước. “Thắng ở lại” giữ đội thắng trên sân, thắng liền 2 trận thì cả hai đội ra.",
    es: "Elige «Rotación» y escribe quién juega hoy, de 4 a 24 personas: te organiza las parejas y los rivales de cada partido. «Todos con todos» cambia de pareja en cada partido, hasta en 4 pistas, y entra primero quien menos ha jugado. En «Ganador se queda», los ganadores siguen en pista y, tras 2 victorias seguidas, salen los dos equipos.",
    ko: "‘로테이션’을 고르고 오늘 온 사람을 4명에서 24명까지 입력하면 경기마다 파트너와 상대를 정해 줘요. ‘파트너 교체’는 매 경기 파트너가 바뀌고, 코트는 4면까지, 적게 친 사람이 먼저 들어가요. ‘승자 잔류’는 이긴 팀이 코트에 남고, 2연승하면 두 팀 모두 나와요.",
  },
  offlineHead: {
    zh: "球場沒有訊號也能用",
    en: "Works without a signal",
    ja: "電波がなくても使える",
    vi: "Mất mạng vẫn dùng được",
    es: "Funciona sin cobertura",
    ko: "신호가 없어도 쓸 수 있어요",
  },
  offline: {
    zh: "打開過一次，沒有網路也能計分。比賽和戰績存在你的手機裡，中途關掉網頁，再打開可以接著打。",
    en: "Once you've opened it, the scoreboard works offline. Matches and records are kept on your phone, so if you close the page mid-game you can come back and carry on.",
    ja: "一度開いておけば、オフラインでも点数をつけられます。試合と戦績はスマホに保存されるので、途中でページを閉じても、開き直して続きから再開できます。",
    vi: "Chỉ cần mở một lần, sau đó không có mạng vẫn ghi điểm được. Trận đấu và thành tích được lưu trên điện thoại, nên lỡ đóng trang giữa trận, mở lại là đánh tiếp được.",
    es: "Una vez abierto, funciona sin conexión. Los partidos y el historial se guardan en tu móvil: si cierras la página a mitad de partido, al volver puedes seguir donde estabas.",
    ko: "한 번 열어 두면 오프라인에서도 점수를 기록할 수 있어요. 경기와 전적은 휴대폰에 저장돼서, 경기 중에 페이지를 닫아도 다시 열어 이어서 할 수 있어요.",
  },
  guide: {
    zh: "看完整的匹克球計分方式",
    en: "Read the pickleball scoring guide",
    ja: "点数の数え方をくわしく読む",
    vi: "Đọc cách tính điểm pickleball",
    es: "Leer cómo se cuentan los puntos",
    ko: "피클볼 점수 계산법 자세히 읽기",
  },
} satisfies Record<string, Text>;
