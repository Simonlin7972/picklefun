import type { Text } from "@/lib/i18n";

/**
 * The words of the pages reached from the setup page's ⋯ menu: regulars (FriendPicker), recent
 * matches (HistoryPage), records (RecordsPage) and backup (BackupPage). {…} is filled in where it
 * is used. Where English or Spanish changes with the number, a text has a …One twin for 1;
 * pick between them with `byCount`.
 */
export const PAGES = {
  // Between parts of a line, and between the names of a team or a pair.
  sep: { zh: "・", en: " · ", ja: "・", vi: " · ", es: " · ", ko: " · " },
  // Between the items of a list in a sentence.
  listSep: { zh: "、", en: ", ", ja: "、", vi: ", ", es: ", ", ko: ", " },

  // In the ⋯ menu, beside a page's name.
  matchesN: { zh: "{n} 場", en: "{n} matches", ja: "{n}試合", vi: "{n} trận", es: "{n} partidos", ko: "{n}경기" },
  matchesNOne: { zh: "{n} 場", en: "{n} match", ja: "{n}試合", vi: "{n} trận", es: "{n} partido", ko: "{n}경기" },
  peopleN: { zh: "{n} 位", en: "{n} players", ja: "{n}人", vi: "{n} người", es: "{n} jugadores", ko: "{n}명" },
  peopleNOne: { zh: "{n} 位", en: "{n} player", ja: "{n}人", vi: "{n} người", es: "{n} jugador", ko: "{n}명" },

  // ——— Regulars (FriendPicker) ———
  regulars: { zh: "常打的球友", en: "Regulars", ja: "いつものメンバー", vi: "Bạn chơi quen", es: "Habituales", ko: "자주 치는 멤버" },
  regularsHint: {
    zh: "點今天來的人，會照你點的順序排進名單。只存在這台手機。",
    en: "Tap who came today; they join the list in the order you tap. Saved on this phone only.",
    ja: "今日来た人をタップ。タップした順にリストに入ります。この端末にだけ保存されます。",
    vi: "Chạm vào người đến hôm nay, họ vào danh sách theo thứ tự bạn chạm. Chỉ lưu trên máy này.",
    es: "Toca a quienes han venido hoy; entran en la lista en el orden en que los toques. Solo se guarda en este móvil.",
    ko: "오늘 온 사람을 탭하세요. 탭한 순서대로 명단에 들어가요. 이 휴대폰에만 저장돼요.",
  },
  manageHint: {
    zh: "點名字可以改名，過去的戰績會跟著改。也能加新球友、點「程度」改程度、按 × 從這台手機忘記他（不影響打過的比賽）。改完按儲存。",
    en: "Tap a name to change it; past records follow. You can also add a player, tap a level to change it, or tap × to forget someone on this phone (past matches stay). Press Save when you're done.",
    ja: "名前をタップすると変更でき、過去の成績も新しい名前になります。メンバーの追加、「レベル」の変更、×でこの端末から削除もできます（過去の試合はそのまま）。終わったら保存を押してください。",
    vi: "Chạm vào tên để đổi tên, thành tích cũ cũng đổi theo. Bạn cũng có thể thêm người mới, chạm “Trình độ” để đổi, chạm × để xóa khỏi máy này (không ảnh hưởng các trận đã chơi). Xong thì bấm Lưu.",
    es: "Toca un nombre para cambiarlo; su historial pasa al nuevo nombre. También puedes añadir jugadores, tocar el nivel para cambiarlo o × para olvidar a alguien en este móvil (los partidos jugados se quedan). Al terminar, pulsa Guardar.",
    ko: "이름을 탭하면 바꿀 수 있고, 지난 기록도 새 이름으로 바뀌어요. 새 멤버 추가, ‘실력’ 변경, ×로 이 휴대폰에서 지우기도 할 수 있어요(지난 경기는 그대로예요). 다 되면 저장을 누르세요.",
  },
  // A small text button at the top right.
  manage: { zh: "管理", en: "Edit", ja: "編集", vi: "Sửa", es: "Editar", ko: "편집" },
  newName: { zh: "新球友的名字", en: "New player's name", ja: "新しいメンバーの名前", vi: "Tên người mới", es: "Nombre del nuevo jugador", ko: "새 멤버 이름" },
  add: { zh: "加入", en: "Add", ja: "追加", vi: "Thêm", es: "Añadir", ko: "추가" },
  already: { zh: "已經有「{name}」了", en: "{name} is already on the list", ja: "「{name}」はすでにいます", vi: "Đã có “{name}” rồi", es: "{name} ya está en la lista", ko: "이미 있는 이름이에요: {name}" },
  nameEmpty: { zh: "名字不能空白", en: "The name can't be empty", ja: "名前を入力してください", vi: "Tên không được để trống", es: "El nombre no puede estar vacío", ko: "이름을 입력해 주세요" },
  nameOf: { zh: "{name} 的名字", en: "{name}'s name", ja: "{name}さんの名前", vi: "Tên của {name}", es: "Nombre de {name}", ko: "{name} 님의 이름" },
  maxRegulars: { zh: "最多記 {n} 位", en: "Up to {n} players", ja: "最大{n}人まで", vi: "Tối đa {n} người", es: "Máximo {n} jugadores", ko: "최대 {n}명까지" },
  pickLast: { zh: "選上次的 {n} 人", en: "Pick the {n} from last time", ja: "前回の{n}人を選ぶ", vi: "Chọn {n} người lần trước", es: "Elegir a los {n} de la última vez", ko: "지난번 {n}명 고르기" },
  findName: { zh: "找名字", en: "Find a name", ja: "名前を検索", vi: "Tìm tên", es: "Buscar nombre", ko: "이름 찾기" },
  forget: { zh: "忘記 {name}", en: "Forget {name}", ja: "{name}を削除", vi: "Xóa {name}", es: "Olvidar a {name}", ko: "{name} 지우기" },
  onList: { zh: "已在名單", en: "On the list", ja: "リストにいます", vi: "Đã trong danh sách", es: "Ya en la lista", ko: "명단에 있음" },
  levelAndTimes: { zh: "{level}・{times}", en: "{level} · {times}", ja: "{level}・{times}", vi: "{level} · {times}", es: "{level} · {times}", ko: "{level} · {times}" },
  times: { zh: "來過 {n} 次", en: "Came {n} times", ja: "{n}回参加", vi: "Đã đến {n} lần", es: "{n} veces", ko: "{n}번 참여" },
  timesOne: { zh: "來過 {n} 次", en: "Came once", ja: "{n}回参加", vi: "Đã đến {n} lần", es: "{n} vez", ko: "{n}번 참여" },
  neverPlayed: { zh: "還沒一起打過", en: "Not played yet", ja: "まだ未参加", vi: "Chưa chơi cùng", es: "Aún sin jugar", ko: "아직 같이 안 침" },
  noSuchName: { zh: "沒有這個名字", en: "No one by that name", ja: "その名前は見つかりません", vi: "Không có tên này", es: "No hay nadie con ese nombre", ko: "그런 이름이 없어요" },
  noneYetManage: {
    zh: "還沒有記下任何人，上面可以加",
    en: "No one saved yet. Add someone above.",
    ja: "まだ誰も登録されていません。上で追加できます。",
    vi: "Chưa lưu ai. Thêm ở phía trên.",
    es: "Aún no hay nadie. Añade a alguien arriba.",
    ko: "아직 저장된 사람이 없어요. 위에서 추가하세요.",
  },
  noneYetPick: {
    zh: "還沒有記下任何人，按右上「管理」加",
    en: "No one saved yet. Tap Edit at the top right to add someone.",
    ja: "まだ誰も登録されていません。右上の「編集」から追加できます。",
    vi: "Chưa lưu ai. Bấm “Sửa” ở góc trên bên phải để thêm.",
    es: "Aún no hay nadie. Toca Editar, arriba a la derecha, para añadir.",
    ko: "아직 저장된 사람이 없어요. 오른쪽 위 ‘편집’에서 추가하세요.",
  },
  listFull: { zh: "名單最多 {n} 人，滿了", en: "The list is full ({n} max)", ja: "リストは最大{n}人で、満員です", vi: "Danh sách tối đa {n} người, đã đủ", es: "La lista está completa (máximo {n})", ko: "명단은 최대 {n}명, 꽉 찼어요" },
  addN: { zh: "加入 {n} 人", en: "Add {n} players", ja: "{n}人を追加", vi: "Thêm {n} người", es: "Añadir {n} jugadores", ko: "{n}명 추가" },
  addNOne: { zh: "加入 {n} 人", en: "Add {n} player", ja: "{n}人を追加", vi: "Thêm {n} người", es: "Añadir {n} jugador", ko: "{n}명 추가" },
  tapWhoCame: { zh: "點選今天來的人", en: "Tap who came today", ja: "今日来た人をタップ", vi: "Chọn người đến hôm nay", es: "Toca a quienes han venido", ko: "오늘 온 사람을 탭하세요" },
  unsavedTitle: { zh: "改動還沒儲存", en: "Changes not saved", ja: "変更が保存されていません", vi: "Chưa lưu thay đổi", es: "Cambios sin guardar", ko: "변경 사항이 저장되지 않았어요" },
  // Two buttons side by side in a dialog, half a phone's width each.
  discard: { zh: "不存，離開", en: "Discard", ja: "保存せず戻る", vi: "Không lưu", es: "Descartar", ko: "저장 안 함" },
  keepEditing: { zh: "繼續編輯", en: "Keep editing", ja: "編集を続ける", vi: "Sửa tiếp", es: "Seguir editando", ko: "계속 편집" },
  unsavedBody: {
    zh: "剛才加的人、改的程度、忘記的人都不會留下。",
    en: "The players you added, the levels you changed and the players you forgot won't be kept.",
    ja: "追加した人、変えたレベル、削除した人は反映されません。",
    vi: "Người vừa thêm, trình độ vừa đổi và người vừa xóa sẽ không được giữ lại.",
    es: "No se guardarán los jugadores añadidos, los niveles cambiados ni los que has olvidado.",
    ko: "방금 추가한 사람, 바꾼 실력, 지운 사람이 모두 저장되지 않아요.",
  },

  // ——— Recent matches (HistoryPage) ———
  history: { zh: "最近的比賽", en: "Recent matches", ja: "最近の試合", vi: "Trận gần đây", es: "Partidos recientes", ko: "최근 경기" },
  historyHint: {
    zh: "{n} 場，{done} 場打完。存在這台手機，最多留最近 100 場。",
    en: "{done} of {n} finished. Kept on this phone, up to the latest 100.",
    ja: "{n}試合、うち{done}試合が終了。この端末に最新100試合まで保存されます。",
    vi: "{n} trận, {done} trận đã xong. Lưu trên máy này, tối đa 100 trận gần nhất.",
    es: "Terminados: {done} de {n}. Se guardan en este móvil, hasta los 100 últimos.",
    ko: "{n}경기 중 {done}경기 완료. 이 휴대폰에 최근 100경기까지 저장돼요.",
  },
  historyHintEmpty: {
    zh: "存在這台手機，最多留最近 100 場。",
    en: "Kept on this phone, up to the latest 100 matches.",
    ja: "この端末に最新100試合まで保存されます。",
    vi: "Lưu trên máy này, tối đa 100 trận gần nhất.",
    es: "Se guardan en este móvil, hasta los 100 últimos partidos.",
    ko: "이 휴대폰에 최근 100경기까지 저장돼요.",
  },
  historyEmpty: {
    zh: "還沒有比賽紀錄。打完一場就會出現在這裡。",
    en: "No matches yet. Finish one and it shows up here.",
    ja: "まだ試合の記録がありません。1試合終えるとここに表示されます。",
    vi: "Chưa có trận nào. Chơi xong một trận sẽ hiện ở đây.",
    es: "Aún no hay partidos. Cuando termines uno, aparecerá aquí.",
    ko: "아직 경기 기록이 없어요. 한 경기를 마치면 여기에 나와요.",
  },
  deleteTitle: { zh: "刪掉這場紀錄？", en: "Delete this match?", ja: "この試合の記録を削除しますか？", vi: "Xóa trận này?", es: "¿Borrar este partido?", ko: "이 경기 기록을 삭제할까요?" },
  delete: { zh: "刪除", en: "Delete", ja: "削除", vi: "Xóa", es: "Borrar", ko: "삭제" },
  deleteBody: { zh: "刪掉之後就找不回來。", en: "Once it's deleted, it can't be recovered.", ja: "削除すると元に戻せません。", vi: "Xóa rồi sẽ không lấy lại được.", es: "Una vez borrado, no se puede recuperar.", ko: "삭제하면 되돌릴 수 없어요." },
  matchLine: { zh: "{date}　{a} {score} {b}", en: "{date} · {a} {score} {b}", ja: "{date}　{a} {score} {b}", vi: "{date} · {a} {score} {b}", es: "{date} · {a} {score} {b}", ko: "{date} · {a} {score} {b}" },
  deleteMatch: { zh: "刪除 {date} 這場紀錄", en: "Delete the match from {date}", ja: "{date}の試合記録を削除", vi: "Xóa trận lúc {date}", es: "Borrar el partido del {date}", ko: "{date} 경기 기록 삭제" },
  // A match whose final score was typed in afterwards, with no rallies.
  enteredAfter: { zh: "打完輸入", en: "Final score only", ja: "結果のみ入力", vi: "Chỉ nhập tỉ số", es: "Solo resultado", ko: "결과만 입력" },
  finished: { zh: "已完賽", en: "Finished", ja: "終了", vi: "Đã xong", es: "Terminado", ko: "완료" },
  unfinished: { zh: "未完賽", en: "Unfinished", ja: "途中", vi: "Chưa xong", es: "Sin terminar", ko: "미완료" },

  // ——— Backup (BackupPage) ———
  backup: { zh: "備份紀錄", en: "Backup", ja: "バックアップ", vi: "Sao lưu", es: "Copia de seguridad", ko: "백업" },
  backupHint: {
    zh: "比賽、球友和輪流打的紀錄只存在這台手機。換手機或清掉瀏覽器資料前，先存一份備份檔。",
    en: "Matches, regulars and rotation nights live only on this phone. Save a backup file before you switch phones or clear your browser data.",
    ja: "試合・メンバー・ローテーションの記録はこの端末にしかありません。機種変更やブラウザのデータ削除の前に、バックアップを保存してください。",
    vi: "Trận đấu, bạn chơi và các tối xoay vòng chỉ lưu trên máy này. Trước khi đổi điện thoại hoặc xóa dữ liệu trình duyệt, hãy lưu một tệp sao lưu.",
    es: "Los partidos, los habituales y las rotaciones solo están en este móvil. Guarda una copia antes de cambiar de móvil o borrar los datos del navegador.",
    ko: "경기, 멤버, 로테이션 기록은 이 휴대폰에만 있어요. 휴대폰을 바꾸거나 브라우저 데이터를 지우기 전에 백업 파일을 저장하세요.",
  },
  // Under a big number, in a third of the screen's width.
  statMatches: { zh: "場比賽", en: "matches", ja: "試合", vi: "trận", es: "partidos", ko: "경기" },
  statMatchesOne: { zh: "場比賽", en: "match", ja: "試合", vi: "trận", es: "partido", ko: "경기" },
  statRegulars: { zh: "位球友", en: "players", ja: "メンバー", vi: "bạn chơi", es: "jugadores", ko: "멤버" },
  statRegularsOne: { zh: "位球友", en: "player", ja: "メンバー", vi: "bạn chơi", es: "jugador", ko: "멤버" },
  statNights: { zh: "晚輪流", en: "rotation nights", ja: "ローテーション", vi: "tối xoay vòng", es: "rotaciones", ko: "로테이션" },
  statNightsOne: { zh: "晚輪流", en: "rotation night", ja: "ローテーション", vi: "tối xoay vòng", es: "rotación", ko: "로테이션" },
  // The file's name, before .json; {day} is 2026-12-11.
  backupFile: {
    zh: "匹克坊計分器備份-{day}",
    en: "PickleFun-scoreboard-backup-{day}",
    ja: "PickleFunスコアボード-バックアップ-{day}",
    vi: "PickleFun-sao-luu-bang-diem-{day}",
    es: "PickleFun-copia-marcador-{day}",
    ko: "PickleFun-점수판-백업-{day}",
  },
  backupShareTitle: {
    zh: "匹克坊計分器備份",
    en: "PickleFun scoreboard backup",
    ja: "PickleFun スコアボードのバックアップ",
    vi: "Bản sao lưu bảng điểm PickleFun",
    es: "Copia del marcador de PickleFun",
    ko: "PickleFun 점수판 백업",
  },
  backupDownloaded: {
    zh: "備份檔已下載。存到雲端硬碟或傳給自己，換手機時用得到。",
    en: "Backup downloaded. Put it in cloud storage or send it to yourself: you'll need it when you switch phones.",
    ja: "バックアップをダウンロードしました。クラウドに保存するか自分宛てに送っておけば、機種変更のときに使えます。",
    vi: "Đã tải tệp sao lưu. Lưu lên đám mây hoặc gửi cho chính mình, khi đổi điện thoại sẽ cần.",
    es: "Copia descargada. Guárdala en la nube o envíatela: la necesitarás al cambiar de móvil.",
    ko: "백업 파일을 내려받았어요. 클라우드에 저장하거나 나에게 보내 두면 휴대폰을 바꿀 때 쓸 수 있어요.",
  },
  backupSent: { zh: "備份檔已送出。", en: "Backup sent.", ja: "バックアップを送信しました。", vi: "Đã gửi tệp sao lưu.", es: "Copia enviada.", ko: "백업 파일을 보냈어요." },
  notBackup: {
    zh: "這不是匹克坊計分器的備份檔。",
    en: "This isn't a PickleFun scoreboard backup.",
    ja: "PickleFun スコアボードのバックアップファイルではありません。",
    vi: "Đây không phải tệp sao lưu bảng điểm PickleFun.",
    es: "Este archivo no es una copia del marcador de PickleFun.",
    ko: "PickleFun 점수판 백업 파일이 아니에요.",
  },
  noRoom: {
    zh: "存不進這台手機，可能是瀏覽器空間滿了。",
    en: "Couldn't save it on this phone. The browser's storage may be full.",
    ja: "この端末に保存できません。ブラウザの容量がいっぱいかもしれません。",
    vi: "Không lưu được vào máy này, có thể bộ nhớ trình duyệt đã đầy.",
    es: "No se pudo guardar en este móvil. Puede que el almacenamiento del navegador esté lleno.",
    ko: "이 휴대폰에 저장할 수 없어요. 브라우저 저장 공간이 가득 찼을 수 있어요.",
  },
  // The parts of {parts} below, joined by listSep.
  nMatches: { zh: "{n} 場比賽", en: "{n} matches", ja: "{n}試合", vi: "{n} trận", es: "{n} partidos", ko: "{n}경기" },
  nMatchesOne: { zh: "{n} 場比賽", en: "{n} match", ja: "{n}試合", vi: "{n} trận", es: "{n} partido", ko: "{n}경기" },
  nRegulars: { zh: "{n} 位球友", en: "{n} players", ja: "メンバー{n}人", vi: "{n} bạn chơi", es: "{n} jugadores", ko: "멤버 {n}명" },
  nRegularsOne: { zh: "{n} 位球友", en: "{n} player", ja: "メンバー{n}人", vi: "{n} bạn chơi", es: "{n} jugador", ko: "멤버 {n}명" },
  nNights: { zh: "{n} 晚輪流", en: "{n} rotation nights", ja: "ローテーション{n}回", vi: "{n} tối xoay vòng", es: "{n} rotaciones", ko: "로테이션 {n}회" },
  nNightsOne: { zh: "{n} 晚輪流", en: "{n} rotation night", ja: "ローテーション{n}回", vi: "{n} tối xoay vòng", es: "{n} rotación", ko: "로테이션 {n}회" },
  addedBack: {
    zh: "加回 {parts}。原本的紀錄都還在。",
    en: "Added back {parts}. Everything you had is still here.",
    ja: "{parts}を追加しました。元の記録もそのまま残っています。",
    vi: "Đã thêm lại {parts}. Dữ liệu cũ vẫn còn nguyên.",
    es: "Recuperado: {parts}. Todo lo que tenías sigue aquí.",
    ko: "다시 추가했어요: {parts}. 원래 기록도 그대로 있어요.",
  },
  nothingNew: {
    zh: "這個檔案裡的紀錄，這台手機都已經有了。",
    en: "This phone already has everything in this file.",
    ja: "このファイルの記録は、すでにこの端末にあります。",
    vi: "Máy này đã có hết dữ liệu trong tệp này.",
    es: "Este móvil ya tiene todo lo que hay en el archivo.",
    ko: "이 파일의 기록은 이미 이 휴대폰에 모두 있어요.",
  },
  saveBackup: { zh: "存成備份檔", en: "Save a backup file", ja: "バックアップを保存", vi: "Lưu tệp sao lưu", es: "Guardar una copia", ko: "백업 파일 저장" },
  restoreBackup: { zh: "從備份檔加回來", en: "Add back from a backup file", ja: "バックアップから戻す", vi: "Khôi phục từ tệp sao lưu", es: "Recuperar de una copia", ko: "백업 파일에서 불러오기" },
  backupNote: {
    zh: "加回來只會補上這台手機沒有的，同一場不會重複，現有的紀錄不會被蓋掉。最多留最近 100 場比賽、50 晚輪流。",
    en: "Adding back only fills in what this phone doesn't have: no match is doubled and nothing here is overwritten. Keeps up to the latest 100 matches and 50 rotation nights.",
    ja: "戻すときは、この端末にない記録だけを追加します。同じ試合が重複したり、今の記録が上書きされたりはしません。最新100試合・50回のローテーションまで保存されます。",
    vi: "Khôi phục chỉ bổ sung những gì máy này chưa có: không trùng trận, không ghi đè dữ liệu hiện có. Giữ tối đa 100 trận và 50 tối xoay vòng gần nhất.",
    es: "Al recuperar solo se añade lo que este móvil no tiene: ningún partido se duplica y no se sobrescribe nada. Se guardan hasta los 100 últimos partidos y 50 rotaciones.",
    ko: "불러오기는 이 휴대폰에 없는 기록만 채워요. 같은 경기가 중복되거나 지금 기록을 덮어쓰지 않아요. 최근 100경기, 로테이션 50회까지 저장돼요.",
  },

  // ——— Records (RecordsPage) ———
  records: { zh: "球友戰績", en: "Player records", ja: "メンバー戦績", vi: "Thành tích", es: "Estadísticas", ko: "멤버 전적" },
  recordsHint: {
    zh: "從這台手機記下的 {n} 場算出來：記了分的比賽，加上輪流打每一場的輸贏。只列出常打的球友。",
    en: "Worked out from the {n} matches on this phone: scored matches plus every rotation game's result. Only your regulars are listed.",
    ja: "この端末に記録された{n}試合から集計：スコアをつけた試合と、ローテーション各試合の勝敗です。いつものメンバーだけを表示します。",
    vi: "Tính từ {n} trận lưu trên máy này: các trận có ghi điểm, cộng thắng thua của từng trận xoay vòng. Chỉ hiện bạn chơi quen.",
    es: "Calculado con los {n} partidos de este móvil: los partidos con marcador y el resultado de cada partido de rotación. Solo aparecen tus habituales.",
    ko: "이 휴대폰에 기록된 {n}경기로 계산해요: 점수를 기록한 경기와 로테이션 각 경기의 승패예요. 자주 치는 멤버만 보여 줘요.",
  },
  recordsHintOne: {
    zh: "從這台手機記下的 {n} 場算出來：記了分的比賽，加上輪流打每一場的輸贏。只列出常打的球友。",
    en: "Worked out from the {n} match on this phone: scored matches plus every rotation game's result. Only your regulars are listed.",
    ja: "この端末に記録された{n}試合から集計：スコアをつけた試合と、ローテーション各試合の勝敗です。いつものメンバーだけを表示します。",
    vi: "Tính từ {n} trận lưu trên máy này: các trận có ghi điểm, cộng thắng thua của từng trận xoay vòng. Chỉ hiện bạn chơi quen.",
    es: "Calculado con el único partido de este móvil: los partidos con marcador y el resultado de cada partido de rotación. Solo aparecen tus habituales.",
    ko: "이 휴대폰에 기록된 {n}경기로 계산해요: 점수를 기록한 경기와 로테이션 각 경기의 승패예요. 자주 치는 멤버만 보여 줘요.",
  },
  // Over the players with too few games to be ranked yet.
  unranked: { zh: "打不到 {n} 場，先不排名", en: "Fewer than {n} games, not ranked yet", ja: "{n}試合未満のため、まだ順位なし", vi: "Chưa đủ {n} trận, chưa xếp hạng", es: "Menos de {n} partidos, aún sin clasificar", ko: "{n}경기 미만이라 아직 순위 없음" },
  recordsHintEmpty: {
    zh: "打完有分出輸贏的比賽、輪流打結束的那晚，都會算進來。",
    en: "Every match with a winner and every finished rotation night counts here.",
    ja: "勝敗がついた試合と、終わったローテーションの夜がここに集計されます。",
    vi: "Mọi trận có thắng thua và mọi tối xoay vòng đã kết thúc đều được tính vào đây.",
    es: "Aquí cuentan los partidos con ganador y las noches de rotación terminadas.",
    ko: "승패가 난 경기와 끝난 로테이션은 모두 여기에 집계돼요.",
  },
  recordsEmpty: {
    zh: "還沒有填了名字、分出輸贏的比賽。",
    en: "No matches yet with names and a winner.",
    ja: "名前入りで勝敗がついた試合はまだありません。",
    vi: "Chưa có trận nào có tên và phân thắng thua.",
    es: "Aún no hay partidos con nombres y ganador.",
    ko: "이름이 있고 승패가 난 경기가 아직 없어요.",
  },
  // There are games, but nobody in them is on the regulars list.
  recordsNoRegulars: {
    zh: "常打的球友裡還沒有人有輸贏紀錄。從 ⋯ 的「常打的球友」加人，他們的戰績就會出現。",
    en: "None of your regulars has a result yet. Add players under Regulars in ⋯ and their records show up here.",
    ja: "いつものメンバーにはまだ勝敗の記録がありません。⋯ の「いつものメンバー」で追加すると、ここに戦績が表示されます。",
    vi: "Chưa bạn chơi quen nào có kết quả. Thêm người ở “Bạn chơi quen” trong ⋯ thì thành tích sẽ hiện ở đây.",
    es: "Ninguno de tus habituales tiene resultados aún. Añade jugadores en Habituales, dentro de ⋯, y aparecerán aquí.",
    ko: "자주 치는 멤버 중 아직 승패 기록이 있는 사람이 없어요. ⋯의 ‘자주 치는 멤버’에서 추가하면 여기에 전적이 나와요.",
  },
  everyone: { zh: "每個人", en: "Everyone", ja: "全員", vi: "Mọi người", es: "Todos", ko: "모든 사람" },
  // A narrow column at the end of each player's row: played above, won and lost below.
  played: { zh: "{n} 場", en: "{n} played", ja: "{n}試合", vi: "{n} trận", es: "{n} jugados", ko: "{n}경기" },
  playedOne: { zh: "{n} 場", en: "{n} played", ja: "{n}試合", vi: "{n} trận", es: "{n} jugado", ko: "{n}경기" },
  wonLost: { zh: "{w} 勝 {l} 敗", en: "{w}W {l}L", ja: "{w}勝{l}敗", vi: "{w} thắng {l} thua", es: "{w}G {l}P", ko: "{w}승 {l}패" },
  bestPairs: {
    zh: "最常贏的搭檔・一起打過 2 場以上",
    en: "Top partners · 2+ matches together",
    ja: "よく勝つペア・2試合以上",
    vi: "Cặp thắng nhiều nhất · từ 2 trận chung",
    es: "Parejas más ganadoras · 2+ partidos juntos",
    ko: "가장 많이 이긴 파트너 · 함께 2경기 이상",
  },
  pairWon: { zh: "{w}/{p} 場", en: "{w}/{p} won", ja: "{w}/{p}試合", vi: "{w}/{p} trận", es: "{w}/{p} ganados", ko: "{w}/{p}경기" },
  span: { zh: "{from} 到 {to}", en: "{from} – {to}", ja: "{from}〜{to}", vi: "{from} – {to}", es: "{from} – {to}", ko: "{from}~{to}" },
  recordsSubtitle: { zh: "{n} 場・{span}", en: "{n} matches · {span}", ja: "{n}試合・{span}", vi: "{n} trận · {span}", es: "{n} partidos · {span}", ko: "{n}경기 · {span}" },
  recordsSubtitleOne: { zh: "{n} 場・{span}", en: "{n} match · {span}", ja: "{n}試合・{span}", vi: "{n} trận · {span}", es: "{n} partido · {span}", ko: "{n}경기 · {span}" },
  // The picture's file name, before .png.
  // Over each day in 最近的比賽, and the picture of that day's table.
  dayResults: { zh: "{date} 戰績", en: "Results · {date}", ja: "{date}の戦績", vi: "Thành tích {date}", es: "Resultados · {date}", ko: "{date} 전적" },
  shareDay: { zh: "分享這天", en: "Share", ja: "シェア", vi: "Chia sẻ", es: "Compartir", ko: "공유" },
  shareDayOf: { zh: "分享 {date} 的戰績", en: "Share results for {date}", ja: "{date}の戦績をシェア", vi: "Chia sẻ thành tích {date}", es: "Compartir resultados del {date}", ko: "{date} 전적 공유" },
  // Under a day: rotation games of that day kept only as who won, which still count in its table.
  winnerOnly: {
    zh: "另外輪流打記了 {n} 場輸贏",
    en: "Plus {n} rotation games kept as a winner only",
    ja: "ほかに交代制で勝敗だけ記録した試合が{n}試合",
    vi: "Thêm {n} trận xoay vòng chỉ ghi thắng thua",
    es: "Además, {n} partidos de rotación con solo el ganador",
    ko: "그 밖에 승패만 기록한 순환 경기 {n}경기",
  },
  winnerOnlyOne: {
    zh: "另外輪流打記了 {n} 場輸贏",
    en: "Plus {n} rotation game kept as a winner only",
    ja: "ほかに交代制で勝敗だけ記録した試合が{n}試合",
    vi: "Thêm {n} trận xoay vòng chỉ ghi thắng thua",
    es: "Además, {n} partido de rotación con solo el ganador",
    ko: "그 밖에 승패만 기록한 순환 경기 {n}경기",
  },
  recordsFile: { zh: "匹克坊戰績", en: "PickleFun-records", ja: "PickleFun戦績", vi: "PickleFun-thanh-tich", es: "PickleFun-estadisticas", ko: "PickleFun-전적" },
  shareRecords: { zh: "分享戰績圖", en: "Share as a picture", ja: "戦績画像をシェア", vi: "Chia sẻ ảnh thành tích", es: "Compartir como imagen", ko: "전적 이미지 공유" },
} satisfies Record<string, Text>;

/** The text for a count: `one` when it is 1, where English and Spanish say it differently. */
export const byCount = (n: number, many: Text, one: Text): Text => (n === 1 ? one : many);
