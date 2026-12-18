import { isChinese, type Lang, type Text } from "@/lib/i18n";

/**
 * The words of a match being kept: the live screen, the court picture, the result, the dialogs
 * that correct it, and what is read out loud. See common.ts for the terms kept the same everywhere.
 */
export const PLAY = {
  // The header: the game's target, then the clock that follows it.
  clockSingles: { zh: "單打・{n} 分・經過", en: "Singles · to {n} · Time", ja: "シングルス・{n}点・経過", vi: "Đơn · {n} điểm · Thời gian", es: "Individual · a {n} · Tiempo", ko: "단식 · {n}점 · 경과" },
  clock: { zh: "打 {n} 分・經過", en: "To {n} · Time", ja: "{n}点マッチ・経過", vi: "{n} điểm · Thời gian", es: "A {n} · Tiempo", ko: "{n}점 경기 · 경과" },

  // The menu.
  backToRotation: {
    zh: "回到輪流頁，這場繼續記",
    en: "Back to Rotation, keep scoring this game",
    ja: "ローテーションに戻る（この試合は記録を続行）",
    vi: "Về trang xoay vòng, trận này vẫn ghi tiếp",
    es: "Volver a la rotación; este partido sigue",
    ko: "로테이션으로 돌아가기 (이 경기는 계속 기록)",
  },
  // Swaps the two teams' sides on screen (cards, court picture and the buttons below), as when the players change ends.
  flipCourt: { zh: "左右交換", en: "Swap sides", ja: "左右を入れ替え", vi: "Đổi bên", es: "Cambiar de lado", ko: "좌우 바꾸기" },
  // On a game that was stopped: drop it as if it never started, kept nowhere.
  cancelMatch: { zh: "取消這場", en: "Cancel this game", ja: "この試合を取り消す", vi: "Hủy trận này", es: "Anular este partido", ko: "이 경기 취소" },
  // A phone on its side: the bar under the two team pads, and what the serving pad says at its foot.
  undoShort: { zh: "復原", en: "Undo", ja: "取り消し", vi: "Hoàn tác", es: "Deshacer", ko: "되돌리기" },
  voiceOn: { zh: "語音開", en: "Voice on", ja: "読み上げ オン", vi: "Đọc điểm: bật", es: "Voz: sí", ko: "음성 켬" },
  voiceOff: { zh: "語音關", en: "Voice off", ja: "読み上げ オフ", vi: "Đọc điểm: tắt", es: "Voz: no", ko: "음성 끔" },
  rightCourt: { zh: "右區", en: "right", ja: "右", vi: "phải", es: "derecha", ko: "오른쪽" },
  leftCourt: { zh: "左區", en: "left", ja: "左", vi: "trái", es: "izquierda", ko: "왼쪽" },
  // The serving pad's foot: who serves, and from which side of the court.
  servesFrom: { zh: "發球・{side}・{player}", en: "Serving · {side} · {player}", ja: "サーブ・{side}・{player}", vi: "Giao · {side} · {player}", es: "Saca · {side} · {player}", ko: "서브 · {side} · {player}" },
  // Shown for a moment in the call when a rally hands the serve to the other team.
  sideOut: { zh: "換邊發球", en: "Side out", ja: "サイドアウト", vi: "Đổi giao bóng", es: "Cambio de saque", ko: "사이드 아웃" },
  // On the serving pad when its next rally can win the game.
  gamePoint: { zh: "賽末點", en: "Game point", ja: "ゲームポイント", vi: "Điểm kết thúc", es: "Bola de partido", ko: "게임 포인트" },
  padLabel: { zh: "{team}贏這一球，目前 {n} 分", en: "{team} won the rally, {n} points now", ja: "{team}がラリーを取った（現在{n}点）", vi: "{team} thắng pha bóng, đang {n} điểm", es: "{team} ganó el rally, lleva {n}", ko: "{team} 랠리 승리, 현재 {n}점" },
  readAloud: { zh: "念出報分", en: "Read the score aloud", ja: "スコアを読み上げる", vi: "Đọc điểm thành tiếng", es: "Cantar el marcador", ko: "점수 읽어 주기" },
  editScore: { zh: "改比分", en: "Edit the score", ja: "スコアを修正", vi: "Sửa tỉ số", es: "Corregir el resultado", ko: "점수 수정" },
  enterScore: { zh: "直接輸入比分", en: "Enter the final score", ja: "スコアを直接入力", vi: "Nhập thẳng tỉ số", es: "Introducir el resultado", ko: "점수 직접 입력" },
  rename: { zh: "改名字", en: "Edit names", ja: "名前を変更", vi: "Đổi tên", es: "Cambiar nombres", ko: "이름 바꾸기" },
  lesson: {
    zh: "看不懂報分？看 3D 計分教學",
    en: "Lost on the score call? See the 3D lesson",
    ja: "コールがわからない？3Dのスコア解説へ",
    vi: "Chưa hiểu cách đọc điểm? Xem bài học 3D",
    es: "¿No entiendes el marcador? Mira la lección 3D",
    ko: "점수 콜이 헷갈린다면? 3D 점수 레슨 보기",
  },
  stopMatch: { zh: "中止這場", en: "Stop this match", ja: "この試合を中止", vi: "Dừng trận này", es: "Abandonar el partido", ko: "이 경기 중단" },

  // Stopping a match, from the menu or the screen that asks to go on.
  stopTitle: { zh: "中止這場比賽？", en: "Stop this match?", ja: "この試合を中止しますか？", vi: "Dừng trận đấu này?", es: "¿Abandonar el partido?", ko: "이 경기를 중단할까요?" },
  stop: { zh: "中止", en: "Stop", ja: "中止", vi: "Dừng", es: "Abandonar", ko: "중단" },
  stopBody: {
    zh: "比分會保存成「未完賽」，不判勝負。",
    en: "The score is kept as “Not finished”, with no winner.",
    ja: "スコアは「未完了」として保存され、勝敗はつきません。",
    vi: "Tỉ số được lưu là “Chưa xong”, không phân thắng thua.",
    es: "El marcador se guarda como «Sin terminar», sin ganador.",
    ko: "점수는 ‘미완료’로 저장되고 승패는 가리지 않아요.",
  },

  // The team buttons, before the first rally.
  // Short, on a chip on the receiving team's button; its label says it in full.
  serveFirst: { zh: "點這裡改先發", en: "Serve first", ja: "先にサーブ", vi: "Giao trước", es: "Sacar primero", ko: "먼저 서브" },
  serveFirstLabel: { zh: "改由{team}先發球", en: "Make {team} serve first", ja: "{team}を先にサーブにする", vi: "Cho {team} giao trước", es: "Que saque primero {team}", ko: "{team} 먼저 서브로 바꾸기" },

  // The call before the serve, each number with what it means.
  callLabel: { zh: "報分 {call}", en: "Score call {call}", ja: "コール {call}", vi: "Đọc điểm {call}", es: "Marcador {call}", ko: "점수 콜 {call}" },
  servingSide: { zh: "發球方", en: "Serving", ja: "サーブ側", vi: "Bên giao", es: "Saque", ko: "서브 팀" },
  receivingSide: { zh: "接球方", en: "Receiving", ja: "レシーブ側", vi: "Bên nhận", es: "Resto", ko: "리시브 팀" },
  serverNumber: { zh: "第幾發球員", en: "Server no.", ja: "サーバー番号", vi: "Người giao số", es: "N.º sacador", ko: "서버 번호" },

  // The two big buttons.
  whoWon: { zh: "誰贏這一球？", en: "Who won the rally?", ja: "このラリーはどちらが取った？", vi: "Ai thắng pha bóng này?", es: "¿Quién ganó el rally?", ko: "이번 랠리는 누가 이겼나요?" },
  teamWon: { zh: "{team}贏", en: "{team} won", ja: "{team}の勝ち", vi: "{team} thắng", es: "Gana {team}", ko: "{team} 승" },

  // Under the buttons.
  undo: { zh: "撤銷：{team}贏球", en: "Undo: {team} won the rally", ja: "取り消し：{team}のラリー勝ち", vi: "Hoàn tác: {team} thắng pha bóng", es: "Deshacer: {team} ganó el rally", ko: "되돌리기: {team} 랠리 승리" },
  undoWinner: { zh: "撤銷致勝球：{team}贏球", en: "Undo the winning rally: {team}", ja: "決勝点を取り消し：{team}", vi: "Hoàn tác pha quyết định: {team}", es: "Deshacer el punto final: {team}", ko: "결승점 되돌리기: {team}" },
  fixScore: { zh: "比分打錯了？改比分", en: "Wrong score? Fix it", ja: "スコアが違う？修正する", vi: "Sai tỉ số? Sửa lại", es: "¿Resultado mal? Corrígelo", ko: "점수가 틀렸나요? 수정하기" },
  typeLater: {
    zh: "沒空邊打邊記？打完直接輸入比分",
    en: "Too busy? Type the final score after",
    ja: "余裕がない？あとでスコアだけ入力",
    vi: "Bận tay? Đánh xong nhập tỉ số",
    es: "¿Sin tiempo? Anota solo el final",
    ko: "바쁘면 끝나고 점수만 입력",
  },

  // The result.
  over: { zh: "比賽結束", en: "Game over", ja: "試合終了", vi: "Kết thúc trận", es: "Fin del partido", ko: "경기 종료" },
  teamWins: { zh: "{team}獲勝", en: "{team} wins", ja: "{team}の勝ち", vi: "{team} thắng", es: "Gana {team}", ko: "{team} 승리" },
  noWinner: { zh: "未完賽・不判勝負", en: "Not finished · no winner", ja: "未完了・勝敗なし", vi: "Chưa xong · không phân thắng thua", es: "Sin terminar · sin ganador", ko: "미완료 · 승패 없음" },
  typedIn: { zh: "打完後輸入的比分", en: "Score entered after the game", ja: "試合後に入力したスコア", vi: "Tỉ số nhập sau trận", es: "Resultado introducido al final", ko: "경기 후 입력한 점수" },
  // {rallies} is RALLIES or ONE_RALLY below.
  howLong: { zh: "{rallies}・經過 {time}（含中斷）", en: "{rallies} · {time} (breaks included)", ja: "{rallies}・{time}（中断を含む）", vi: "{rallies} · {time} (tính cả lúc nghỉ)", es: "{rallies} · {time} (con pausas)", ko: "{rallies} · {time} (중단 포함)" },
  share: { zh: "分享比分", en: "Share the score", ja: "スコアをシェア", vi: "Chia sẻ tỉ số", es: "Compartir resultado", ko: "점수 공유" },
  coffee: { zh: "請我喝咖啡", en: "Buy me a coffee", ja: "コーヒーをおごる", vi: "Mời cà phê", es: "Invítame a un café", ko: "커피 한 잔 후원하기" },

  // The picture for the group chat.
  shareNote: { zh: "打 {n} 分", en: "Game to {n}", ja: "{n}点マッチ", vi: "Chơi {n} điểm", es: "A {n} puntos", ko: "{n}점 경기" },
  shareNoteLive: { zh: "打 {n} 分・{rallies}・經過 {time}", en: "Game to {n} · {rallies} · {time}", ja: "{n}点マッチ・{rallies}・{time}", vi: "Chơi {n} điểm · {rallies} · {time}", es: "A {n} puntos · {rallies} · {time}", ko: "{n}점 경기 · {rallies} · {time}" },
  shareFile: { zh: "匹克坊比分-{a}比{b}", en: "PickleFun-score-{a}-{b}", ja: "PickleFun-スコア-{a}対{b}", vi: "PickleFun-ti-so-{a}-{b}", es: "PickleFun-marcador-{a}-{b}", ko: "PickleFun-점수-{a}대{b}" },
  shareTitle: { zh: "比分", en: "Score", ja: "スコア", vi: "Tỉ số", es: "Marcador", ko: "점수" },

  // The court picture: the tags over the players, and what a screen reader hears instead.
  // In singles there is no second server, so the tag carries no number.
  serverSingles: { zh: "發球", en: "Server", ja: "サーバー", vi: "Người giao", es: "Sacador", ko: "서버" },
  server: { zh: "發球員 {n}", en: "Server {n}", ja: "第{n}サーバー", vi: "Người giao {n}", es: "Sacador {n}", ko: "{n}번 서버" },
  receiver: { zh: "接球員", en: "Receiver", ja: "レシーバー", vi: "Người nhận", es: "Receptor", ko: "리시버" },
  right: { zh: "右", en: "right", ja: "右", vi: "phải", es: "derecha", ko: "오른쪽" },
  left: { zh: "左", en: "left", ja: "左", vi: "trái", es: "izquierda", ko: "왼쪽" },
  // Time-outs: the menu row, the sheet that asks which team, and the clock while it runs.
  timeout: { zh: "叫暫停", en: "Time-out", ja: "タイムアウト", vi: "Xin hội ý", es: "Tiempo muerto", ko: "타임아웃" },
  timeoutQ: { zh: "哪一隊叫暫停？", en: "Which team calls a time-out?", ja: "どちらのチームがタイムアウト？", vi: "Đội nào xin hội ý?", es: "¿Qué equipo pide tiempo muerto?", ko: "어느 팀이 타임아웃을 부르나요?" },
  timeoutRule: {
    zh: "每隊每局 {n} 次，每次 1 分鐘。",
    en: "{n} per team each game, one minute each.",
    ja: "各チーム1ゲーム{n}回、1回1分です。",
    vi: "Mỗi đội {n} lần mỗi ván, mỗi lần 1 phút.",
    es: "{n} por equipo en cada juego, de un minuto cada uno.",
    ko: "팀마다 한 게임에 {n}번, 한 번에 1분이에요.",
  },
  timeoutsLeft: { zh: "還有 {n} 次", en: "{n} left", ja: "残り{n}回", vi: "Còn {n} lần", es: "Quedan {n}", ko: "{n}번 남음" },
  timeoutsGone: { zh: "用完了", en: "None left", ja: "使い切りました", vi: "Đã hết", es: "No quedan", ko: "다 썼어요" },
  timeoutOf: { zh: "{team}暫停中", en: "{team} time-out", ja: "{team}タイムアウト中", vi: "{team} đang hội ý", es: "Tiempo muerto de {team}", ko: "{team} 타임아웃 중" },
  timeoutSoon: { zh: "快到了，準備上場", en: "Almost time, get ready", ja: "まもなく再開、準備を", vi: "Sắp hết giờ, chuẩn bị vào sân", es: "Casi es la hora, preparaos", ko: "곧 끝나요, 준비하세요" },
  timeoutUp: { zh: "時間到", en: "Time's up", ja: "時間です", vi: "Hết giờ", es: "Se acabó el tiempo", ko: "시간 끝" },
  timeoutUpSpoken: { zh: "時間到，繼續比賽", en: "Time's up. Play on.", ja: "時間です。試合再開。", vi: "Hết giờ. Thi đấu tiếp.", es: "Se acabó el tiempo. A jugar.", ko: "시간 끝. 경기 재개." },
  timeoutCalledSpoken: { zh: "{team}暫停一分鐘", en: "{team}, one-minute time-out", ja: "{team}、1分間のタイムアウト", vi: "{team} hội ý một phút", es: "{team}, tiempo muerto de un minuto", ko: "{team}, 1분 타임아웃" },
  timeoutScore: { zh: "回來報分 {call}", en: "Resume at {call}", ja: "再開時のコール {call}", vi: "Trở lại với {call}", es: "Se reanuda con {call}", ko: "재개 콜 {call}" },
  timeoutLeftAfter: { zh: "這局還剩 {n} 次暫停", en: "{n} time-outs left this game", ja: "このゲームの残りタイムアウト{n}回", vi: "Ván này còn {n} lần hội ý", es: "Quedan {n} tiempos muertos en este juego", ko: "이번 게임 남은 타임아웃 {n}번" },
  timeoutResume: { zh: "繼續比賽", en: "Play on", ja: "試合再開", vi: "Thi đấu tiếp", es: "Seguir jugando", ko: "경기 재개" },
  timeoutMistake: { zh: "叫錯了，不算這次", en: "Called by mistake, don't count it", ja: "間違い、カウントしない", vi: "Gọi nhầm, không tính", es: "Fue un error, no contarlo", ko: "잘못 눌렀어요, 안 셀게요" },
  timeoutClock: { zh: "暫停剩 {time}", en: "Time-out: {time} left", ja: "タイムアウト残り {time}", vi: "Hội ý còn {time}", es: "Tiempo muerto: quedan {time}", ko: "타임아웃 {time} 남음" },
  courtLabelSingles: {
    zh: "球場圖：{server} 從{side}邊發球給 {receiver}。",
    en: "Court: {server} serves from the {side} to {receiver}.",
    ja: "コート図：{server}が{side}から{receiver}へサーブ。",
    vi: "Sơ đồ sân: {server} giao từ bên {side} cho {receiver}.",
    es: "Pista: {server} saca desde la {side} a {receiver}.",
    ko: "코트 그림: {server} 선수가 {side}에서 {receiver} 선수에게 서브.",
  },
  courtLabel: {
    zh: "球場圖：{a} {a1} 站右、{a2} 站左；{b} {b1} 站右、{b2} 站左。{server} 從{side}邊發球給 {receiver}。",
    en: "Court: {a}: {a1} on the right, {a2} on the left. {b}: {b1} on the right, {b2} on the left. {server} serves from the {side} to {receiver}.",
    ja: "コート図：{a}は{a1}が右、{a2}が左。{b}は{b1}が右、{b2}が左。{server}が{side}から{receiver}へサーブ。",
    vi: "Sơ đồ sân: {a}: {a1} bên phải, {a2} bên trái. {b}: {b1} bên phải, {b2} bên trái. {server} giao từ bên {side} cho {receiver}.",
    es: "Pista: {a}: {a1} a la derecha, {a2} a la izquierda. {b}: {b1} a la derecha, {b2} a la izquierda. {server} saca desde la {side} a {receiver}.",
    ko: "코트 그림: {a} — {a1} 오른쪽, {a2} 왼쪽. {b} — {b1} 오른쪽, {b2} 왼쪽. {server} 선수가 {side}에서 {receiver} 선수에게 서브.",
  },

  // Typing the final score in.
  scoreTitle: { zh: "輸入比分", en: "Enter the score", ja: "スコアを入力", vi: "Nhập tỉ số", es: "Introducir resultado", ko: "점수 입력" },
  scoreSub: {
    zh: "打 {n} 分。存下後這場就結束了。",
    en: "Game to {n}. Saving ends the match.",
    ja: "{n}点マッチ。保存すると試合が終わります。",
    vi: "Chơi {n} điểm. Lưu xong là kết thúc trận.",
    es: "A {n} puntos. Al guardar, el partido termina.",
    ko: "{n}점 경기. 저장하면 경기가 끝나요.",
  },
  minusOne: { zh: "{team}減 1 分", en: "{team}: 1 point less", ja: "{team}を1点減らす", vi: "{team}: bớt 1 điểm", es: "{team}: restar 1 punto", ko: "{team} 1점 빼기" },
  plusOne: { zh: "{team}加 1 分", en: "{team}: 1 point more", ja: "{team}に1点足す", vi: "{team}: thêm 1 điểm", es: "{team}: sumar 1 punto", ko: "{team} 1점 더하기" },
  saveAnyway: { zh: "還是儲存", en: "Save anyway", ja: "このまま保存", vi: "Vẫn lưu", es: "Guardar igual", ko: "그래도 저장" },

  // Correcting names. Narrow: the label sits in a 56px column beside the field.
  teamNameField: { zh: "隊名", en: "Team name", ja: "チーム名", vi: "Tên đội", es: "Nombre del equipo", ko: "팀 이름" },
  nowRight: { zh: "現在站右", en: "On right", ja: "いま右", vi: "Bên phải", es: "A la dcha.", ko: "지금 오른쪽" },
  nowLeft: { zh: "現在站左", en: "On left", ja: "いま左", vi: "Bên trái", es: "A la izq.", ko: "지금 왼쪽" },

  // The scoreboard around it all.
  saveFailed: {
    zh: "存不進這台手機（可能是私密瀏覽或空間不足），這一下沒有記下，請再按一次。",
    en: "Couldn't save on this phone (private browsing, or out of space?). That tap wasn't kept: please tap again.",
    ja: "この端末に保存できませんでした（プライベートブラウズか容量不足かもしれません）。今の操作は記録されていないので、もう一度押してください。",
    vi: "Không lưu được vào máy này (có thể do duyệt ẩn danh hoặc hết dung lượng). Lần chạm vừa rồi chưa được ghi, hãy bấm lại.",
    es: "No se pudo guardar en este móvil (¿navegación privada o sin espacio?). Ese toque no se registró: vuelve a pulsar.",
    ko: "이 휴대폰에 저장하지 못했어요(시크릿 모드이거나 저장 공간이 부족할 수 있어요). 방금 입력은 기록되지 않았으니 다시 눌러 주세요.",
  },
  nextInRotation: { zh: "排下一場", en: "Line up the next game", ja: "次の試合を組む", vi: "Xếp trận tiếp theo", es: "Siguiente partido", ko: "다음 경기 짜기" },
  playAgain: { zh: "再打一場", en: "Play another", ja: "もう1試合", vi: "Chơi thêm trận", es: "Otro partido", ko: "한 경기 더" },
  unfinished: { zh: "上次的比賽還沒打完", en: "Your last match isn't finished", ja: "前回の試合がまだ終わっていません", vi: "Trận trước chưa đánh xong", es: "Tu último partido no terminó", ko: "지난 경기가 아직 안 끝났어요" },
  ralliesKept: { zh: "已記 {n} 球", en: "Rallies so far: {n}", ja: "{n}ラリー記録済み", vi: "Đã ghi {n} pha bóng", es: "Rallies hasta ahora: {n}", ko: "{n}랠리 기록됨" },
  continue: { zh: "繼續這場比賽", en: "Continue this match", ja: "この試合を続ける", vi: "Tiếp tục trận này", es: "Seguir este partido", ko: "이 경기 계속하기" },
  stopForNew: { zh: "中止，改開新的一場", en: "Stop it and start a new one", ja: "中止して新しい試合を始める", vi: "Dừng, mở trận mới", es: "Abandonarlo y empezar otro", ko: "중단하고 새 경기 시작" },

  // Read out loud when a game is won.
  overSpoken: {
    zh: "比賽結束，{team}獲勝，{w}比{l}",
    en: "Game over. {team} wins, {w} to {l}.",
    ja: "試合終了。{team}の勝ち、{w}対{l}。",
    vi: "Kết thúc trận. {team} thắng, tỉ số {w} – {l}.",
    es: "Fin del partido. Gana {team}, {w} a {l}.",
    ko: "경기 종료. {team} 승리, {w} 대 {l}.",
  },
} satisfies Record<string, Text>;

/** A count of rallies, as {rallies} in PLAY.howLong and PLAY.shareNoteLive: English and Spanish say one apart. */
export const RALLIES: Text = { zh: "共 {n} 球", en: "{n} rallies", ja: "{n}ラリー", vi: "{n} pha bóng", es: "{n} rallies", ko: "{n}랠리" };
export const ONE_RALLY: Text = { zh: "共 1 球", en: "1 rally", ja: "1ラリー", vi: "1 pha bóng", es: "1 rally", ko: "1랠리" };

/** The score call's numbers, as a screen reader hears them and the voice reads them out: 4、2、1 or 4, 2, 1. */
export const joinCall = (call: number[], lang: Lang) => call.join(isChinese(lang) || lang === "ja" ? "、" : ", ");
