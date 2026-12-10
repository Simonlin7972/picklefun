import type { ChapterId } from "./store";
import type { Bilingual, ZoneId } from "./zones";

export type TermGroup = "court" | "shots" | "rules" | "scoring";

export type Term = {
  id: string;
  term: Bilingual;
  def: Bilingual;
  group: TermGroup;
  /** A part of the court to highlight for this term. */
  zone?: ZoneId;
  /** The chapter that demonstrates this term. */
  chapter?: ChapterId;
};

export const TERM_GROUPS: { id: TermGroup; label: Bilingual }[] = [
  { id: "court", label: { zh: "場地", en: "Court", ja: "コート", vi: "Sân", es: "Pista" } },
  { id: "shots", label: { zh: "擊球", en: "Shots", ja: "ショット", vi: "Cú đánh", es: "Golpes" } },
  { id: "rules", label: { zh: "規則", en: "Rules", ja: "ルール", vi: "Luật", es: "Reglas" } },
  { id: "scoring", label: { zh: "計分", en: "Scoring", ja: "スコア", vi: "Tính điểm", es: "Puntuación" } },
];

export const TERMS: Term[] = [
  // Court
  {
    id: "kitchen",
    group: "court",
    zone: "kitchen",
    term: { zh: "廚房（非截擊區）", en: "Kitchen (Non-Volley Zone, NVZ)", ja: "キッチン（ノンボレーゾーン）", vi: "Bếp (vùng cấm vô-lê, NVZ)", es: "Cocina (zona de no volea, NVZ)" },
    def: {
      zh: "球網兩側各 2.13 公尺的區域，站在裡面不能截擊。",
      en: "The 7 ft zone on each side of the net, where you may not volley.",
      ja: "ネットの両側にある、それぞれ 2.13 m のエリア。この中に立っている間はボレーできません。",
      vi: "Khu vực rộng 2.13 m ở mỗi bên lưới. Khi đứng trong đó, bạn không được vô-lê.",
      es: "La zona de 2.13 m a cada lado de la red. Si estás dentro, no puedes volear.",
    },
  },
  {
    id: "kitchenLine",
    group: "court",
    zone: "nvzLine",
    term: { zh: "廚房線", en: "Kitchen line", ja: "キッチンライン", vi: "Vạch bếp", es: "Línea de cocina" },
    def: {
      zh: "廚房的邊界線，算廚房的一部分。",
      en: "The line that bounds the kitchen. It counts as part of the kitchen.",
      ja: "キッチンの境界線で、キッチンの一部とみなされます。",
      vi: "Đường biên của bếp, được tính là một phần của bếp.",
      es: "La línea que delimita la cocina. Cuenta como parte de la cocina.",
    },
  },
  {
    id: "baseline",
    group: "court",
    zone: "baseline",
    term: { zh: "底線", en: "Baseline", ja: "ベースライン", vi: "Vạch cuối sân", es: "Línea de fondo" },
    def: {
      zh: "球場最後面的線，發球要站在它後面。",
      en: "The line at the back of the court. You serve from behind it.",
      ja: "コートのいちばん後ろの線。サーブはこの線の後ろから打ちます。",
      vi: "Vạch ở cuối sân. Bạn giao bóng từ phía sau vạch này.",
      es: "La línea del fondo de la pista. Sacas desde detrás de ella.",
    },
  },
  {
    id: "sideline",
    group: "court",
    zone: "sideline",
    term: { zh: "邊線", en: "Sideline", ja: "サイドライン", vi: "Vạch biên", es: "Línea lateral" },
    def: {
      zh: "球場左右兩側的線。",
      en: "The lines along each side of the court.",
      ja: "コートの左右両側の線。",
      vi: "Các vạch ở hai bên trái và phải của sân.",
      es: "Las líneas a cada lado de la pista.",
    },
  },
  {
    id: "centerline",
    group: "court",
    zone: "centerline",
    term: { zh: "中線", en: "Centerline", ja: "センターライン", vi: "Vạch giữa", es: "Línea central" },
    def: {
      zh: "把後場分成左右兩個發球區的線。",
      en: "The line that splits the back of the court into two service courts.",
      ja: "後ろ側のコートを左右2つのサービスコートに分ける線。",
      vi: "Vạch chia phần sân phía sau thành hai ô giao bóng trái và phải.",
      es: "La línea que divide la parte trasera de la pista en dos cuadros de saque.",
    },
  },
  {
    id: "serviceCourt",
    group: "court",
    zone: "rightService",
    term: { zh: "發球區", en: "Service court", ja: "サービスコート", vi: "Ô giao bóng", es: "Cuadro de saque" },
    def: {
      zh: "廚房線到底線之間的左右兩塊。右邊叫偶數區，左邊叫奇數區。",
      en: "The two boxes between the kitchen line and the baseline. The right one is the even court, the left one the odd court.",
      ja: "キッチンラインとベースラインの間にある左右2つのエリア。右側を偶数側、左側を奇数側と呼びます。",
      vi: "Hai ô trái và phải nằm giữa vạch bếp và vạch cuối sân. Ô bên phải gọi là ô chẵn, ô bên trái gọi là ô lẻ.",
      es: "Los dos cuadros entre la línea de cocina y la línea de fondo. El derecho es el cuadro par y el izquierdo, el impar.",
    },
  },
  // Shots
  {
    id: "serve",
    group: "shots",
    chapter: "serve",
    term: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque" },
    def: {
      zh: "每一分的第一球，下手打到對角的發球區。",
      en: "The shot that starts each rally, hit underhand into the diagonal service court.",
      ja: "各ラリーの最初の1球。下から打って、対角線上のサービスコートに入れます。",
      vi: "Cú đánh đầu tiên của mỗi pha bóng, đánh từ dưới lên vào ô giao bóng chéo góc.",
      es: "El primer golpe de cada punto, por debajo y hacia el cuadro de saque en diagonal.",
    },
  },
  {
    id: "dropServe",
    group: "shots",
    term: { zh: "落地發球", en: "Drop serve", ja: "ドロップサーブ", vi: "Giao bóng thả nảy", es: "Saque de bote" },
    def: {
      zh: "讓球自然落地彈起後再發，不能用力往下丟。",
      en: "A serve hit after letting the ball drop and bounce. You may not throw it down.",
      ja: "ボールを自然に落とし、バウンドしてから打つサーブ。下に強く投げつけてはいけません。",
      vi: "Thả bóng rơi tự nhiên, để bóng nảy lên rồi mới giao. Không được ném mạnh bóng xuống.",
      es: "Un saque que se golpea después de dejar caer la pelota y que bote. No puedes lanzarla con fuerza contra el suelo.",
    },
  },
  {
    id: "return",
    group: "shots",
    chapter: "bounce",
    term: { zh: "接發球", en: "Return of serve", ja: "リターン", vi: "Trả giao bóng", es: "Resto" },
    def: {
      zh: "把發球打回去的那一拍，一定要等球落地。",
      en: "The shot that sends the serve back. The serve must bounce first.",
      ja: "サーブを打ち返す1球。必ずボールがバウンドするのを待ちます。",
      vi: "Cú đánh trả lại quả giao bóng. Bạn bắt buộc phải chờ bóng nảy.",
      es: "El golpe que devuelve el saque. Siempre hay que esperar a que la pelota bote.",
    },
  },
  {
    id: "volley",
    group: "shots",
    chapter: "kitchen",
    term: { zh: "截擊", en: "Volley", ja: "ボレー", vi: "Vô-lê", es: "Volea" },
    def: {
      zh: "球落地之前直接打。",
      en: "Hitting the ball out of the air, before it bounces.",
      ja: "ボールがバウンドする前に直接打つこと。",
      vi: "Đánh bóng trực tiếp trên không, trước khi bóng chạm đất.",
      es: "Golpear la pelota en el aire, antes de que bote.",
    },
  },
  {
    id: "groundstroke",
    group: "shots",
    term: { zh: "落地擊球", en: "Groundstroke", ja: "グラウンドストローク", vi: "Đánh sau nảy", es: "Golpe de fondo" },
    def: {
      zh: "球落地彈起之後才打。",
      en: "Hitting the ball after it has bounced.",
      ja: "ボールがバウンドしてから打つこと。",
      vi: "Đánh bóng sau khi bóng đã chạm đất và nảy lên.",
      es: "Golpear la pelota después de que haya botado.",
    },
  },
  {
    id: "dink",
    group: "shots",
    chapter: "cases",
    term: { zh: "丁克（小球）", en: "Dink", ja: "ディンク", vi: "Dink", es: "Dink (dejada corta)" },
    def: {
      zh: "在網前輕輕把球推過網，讓它落在對方廚房。",
      en: "A soft shot from near the net that drops into the opponents' kitchen.",
      ja: "ネット際からやさしくボールを押し出し、相手のキッチンに落とすショット。",
      vi: "Cú đánh nhẹ ở gần lưới, đẩy bóng qua lưới để rơi vào bếp của đối thủ.",
      es: "Un golpe suave cerca de la red que hace caer la pelota en la cocina rival.",
    },
  },
  {
    id: "thirdDrop",
    group: "shots",
    chapter: "cases",
    term: { zh: "第三拍放小球", en: "Third shot drop", ja: "サードショットドロップ", vi: "Cú drop thứ ba", es: "Tercer golpe de dejada (third shot drop)" },
    def: {
      zh: "發球方的第二次擊球，輕輕吊進對方廚房，好讓自己上網。",
      en: "The serving side's second hit, lifted softly into the opponents' kitchen so the serving side can come to the net.",
      ja: "サーブ側の2回目のショット。相手のキッチンにやさしく落とし、その間に自分たちがネット前に出ます。",
      vi: "Cú đánh thứ hai của bên giao bóng, đưa bóng nhẹ vào bếp của đối thủ để bên mình kịp lên lưới.",
      es: "El segundo golpe del equipo que saca: una pelota suave a la cocina rival para que tu equipo pueda subir a la red.",
    },
  },
  {
    id: "drive",
    group: "shots",
    term: { zh: "抽球", en: "Drive", ja: "ドライブ", vi: "Drive (đánh mạnh)", es: "Drive" },
    def: {
      zh: "又平又快的用力擊球。",
      en: "A hard, flat, fast shot.",
      ja: "低く速い弾道で強く打つショット。",
      vi: "Cú đánh mạnh, bóng đi thẳng và nhanh.",
      es: "Un golpe fuerte, plano y rápido.",
    },
  },
  {
    id: "lob",
    group: "shots",
    term: { zh: "高吊球", en: "Lob", ja: "ロブ", vi: "Lob (bóng bổng)", es: "Globo" },
    def: {
      zh: "把球打高，越過網前對手的頭頂。",
      en: "A high shot sent over the head of an opponent at the net.",
      ja: "ボールを高く上げて、ネット前にいる相手の頭上を越えるショット。",
      vi: "Đánh bóng lên cao, vượt qua đầu đối thủ đang đứng gần lưới.",
      es: "Un golpe alto que pasa por encima de la cabeza del rival que está en la red.",
    },
  },
  {
    id: "smash",
    group: "shots",
    term: { zh: "殺球", en: "Overhead smash", ja: "スマッシュ", vi: "Đập bóng (smash)", es: "Remate" },
    def: {
      zh: "把高球由上往下用力扣殺。",
      en: "A hard downward hit on a high ball.",
      ja: "高いボールを上から下へ強くたたきつけるショット。",
      vi: "Đập mạnh bóng cao từ trên xuống.",
      es: "Un golpe fuerte hacia abajo sobre una pelota alta.",
    },
  },
  // Rules
  {
    id: "twoBounce",
    group: "rules",
    chapter: "bounce",
    term: { zh: "雙彈跳規則", en: "Two-bounce rule", ja: "ツーバウンドルール", vi: "Luật hai lần nảy", es: "Regla del doble bote" },
    def: {
      zh: "發球和接發球都要先落地一次，之後才能截擊。",
      en: "The serve and the return must each bounce once before anyone may volley.",
      ja: "サーブもリターンも、まず1回バウンドさせてから打ちます。ボレーができるのはその後です。",
      vi: "Cả quả giao bóng và quả trả giao bóng đều phải nảy một lần, sau đó mới được vô-lê.",
      es: "El saque y el resto deben botar una vez cada uno; después ya se puede volear.",
    },
  },
  {
    id: "fault",
    group: "rules",
    term: { zh: "失誤（犯規）", en: "Fault", ja: "フォルト", vi: "Lỗi", es: "Falta" },
    def: {
      zh: "任何違反規則、讓這一球結束的情況。",
      en: "Any rule violation that ends the rally.",
      ja: "ルール違反など、そのラリーを終わらせるすべてのケース。",
      vi: "Mọi vi phạm luật khiến pha bóng kết thúc.",
      es: "Cualquier infracción que pone fin al punto.",
    },
  },
  {
    id: "rally",
    group: "rules",
    term: { zh: "來回球", en: "Rally", ja: "ラリー", vi: "Pha bóng", es: "Peloteo (rally)" },
    def: {
      zh: "從發球到這一球結束之間的連續對打。",
      en: "Continuous play from the serve until a fault ends it.",
      ja: "サーブからそのラリーが終わるまでの、連続した打ち合い。",
      vi: "Chuỗi đánh qua lại liên tục từ lúc giao bóng đến khi pha bóng kết thúc.",
      es: "El intercambio continuo de golpes desde el saque hasta que termina el punto.",
    },
  },
  {
    id: "deadBall",
    group: "rules",
    term: { zh: "死球", en: "Dead ball", ja: "デッドボール", vi: "Bóng chết", es: "Pelota muerta" },
    def: {
      zh: "出現失誤後，這一球就結束了。",
      en: "The ball after a fault, when the rally is over.",
      ja: "フォルトが起きると、そのラリーは終わります。",
      vi: "Sau khi có lỗi, pha bóng đó kết thúc.",
      es: "Tras una falta, el punto se acaba.",
    },
  },
  {
    id: "lineCall",
    group: "rules",
    chapter: "cases",
    term: { zh: "判線", en: "Line call", ja: "ラインコール", vi: "Xử bóng (line call)", es: "Cantar la bola (line call)" },
    def: {
      zh: "判斷球在界內還是界外。壓線算界內，自己這邊的球自己判。",
      en: "Deciding whether a ball was in or out. On the line is in, and each side calls its own lines.",
      ja: "ボールがインかアウトかを判定すること。ライン上はインで、自分側のボールは自分たちで判定します。",
      vi: "Xác định bóng trong sân hay ra ngoài. Bóng chạm vạch tính là trong sân, và bóng bên nào thì bên đó tự xử.",
      es: "Decidir si una pelota fue dentro o fuera. Sobre la línea es dentro, y cada equipo canta las pelotas de su lado.",
    },
  },
  {
    id: "doubleBounce",
    group: "rules",
    chapter: "cases",
    term: { zh: "兩跳", en: "Double bounce", ja: "2回バウンド", vi: "Nảy hai lần", es: "Dos botes" },
    def: {
      zh: "球在同一邊落地兩次，算那一邊失誤。",
      en: "The ball bouncing twice on one side, a fault for that side.",
      ja: "ボールが同じ側で2回バウンドすること。その側のフォルトになります。",
      vi: "Bóng chạm đất hai lần ở cùng một bên, tính là lỗi của bên đó.",
      es: "La pelota bota dos veces en el mismo lado: es falta de ese lado.",
    },
  },
  {
    id: "footFault",
    group: "rules",
    term: { zh: "腳步犯規", en: "Foot fault", ja: "フットフォルト", vi: "Lỗi chân", es: "Falta de pie" },
    def: {
      zh: "發球時踩到底線，或截擊時踩到廚房。",
      en: "Touching the baseline while serving, or the kitchen while volleying.",
      ja: "サーブのときにベースラインを踏む、またはボレーのときにキッチンを踏むこと。",
      vi: "Giẫm lên vạch cuối sân khi giao bóng, hoặc giẫm vào bếp khi vô-lê.",
      es: "Pisar la línea de fondo al sacar, o la cocina al volear.",
    },
  },
  {
    id: "momentum",
    group: "rules",
    chapter: "kitchen",
    term: { zh: "慣性", en: "Momentum", ja: "勢い（モメンタム）", vi: "Quán tính", es: "Inercia" },
    def: {
      zh: "截擊後身體往前的衝力。被它帶進廚房也算犯規。",
      en: "Your forward movement after a volley. If it carries you into the kitchen, that is a fault.",
      ja: "ボレーの後、体が前に進もうとする勢い。その勢いでキッチンに入ってもフォルトです。",
      vi: "Lực đẩy người về phía trước sau cú vô-lê. Nếu quán tính đưa bạn vào bếp thì cũng tính là lỗi.",
      es: "El impulso de tu cuerpo hacia delante después de volear. Si te lleva a la cocina, también es falta.",
    },
  },
  // Scoring
  {
    id: "sideOutScoring",
    group: "scoring",
    chapter: "score",
    term: { zh: "發球得分制", en: "Side-out scoring", ja: "サイドアウト制", vi: "Tính điểm khi giao bóng (side-out)", es: "Puntuación de saque (side-out)" },
    def: {
      zh: "只有發球方贏球才得分，最常見的計分方式。",
      en: "Only the serving team can score. This is the usual way to score.",
      ja: "サーブ側がラリーに勝ったときだけ得点できる方式。最も一般的な数え方です。",
      vi: "Chỉ bên giao bóng thắng pha bóng mới được điểm. Đây là cách tính điểm phổ biến nhất.",
      es: "Solo el equipo que saca puede sumar puntos. Es la forma más común de puntuar.",
    },
  },
  {
    id: "sideOut",
    group: "scoring",
    chapter: "score",
    term: { zh: "換發球", en: "Side out", ja: "サイドアウト", vi: "Đổi giao bóng (side out)", es: "Cambio de saque (side out)" },
    def: {
      zh: "發球方的發球機會用完，發球權換給對方。",
      en: "The serving team has lost its serve, and the other team serves.",
      ja: "サーブ側がサーブの機会を使い切り、サーブ権が相手チームに移ること。",
      vi: "Bên giao bóng đã dùng hết lượt giao, quyền giao bóng chuyển sang đối phương.",
      es: "El equipo que saca agota sus saques y el saque pasa al otro equipo.",
    },
  },
  {
    id: "scoreCall",
    group: "scoring",
    chapter: "score",
    term: { zh: "報分", en: "Calling the score", ja: "スコアコール", vi: "Hô điểm", es: "Cantar el marcador" },
    def: {
      zh: "發球前要念三個數字：發球方得分、接球方得分、第幾發球員。",
      en: "Before serving you call three numbers: the serving team's score, the receiving team's score, and the server number.",
      ja: "サーブの前に3つの数字を読み上げます。サーブ側の得点、レシーブ側の得点、何番目のサーバーかです。",
      vi: "Trước khi giao bóng, bạn hô ba con số: điểm của bên giao bóng, điểm của bên đỡ giao bóng, và số thứ tự người giao bóng.",
      es: "Antes de sacar cantas tres números: los puntos del equipo que saca, los del equipo que resta y el número de sacador.",
    },
  },
  {
    id: "serverNumber",
    group: "scoring",
    chapter: "score",
    term: { zh: "1 號、2 號發球員", en: "First and second server", ja: "1番目・2番目のサーバー", vi: "Người giao bóng số 1 và số 2", es: "Primer y segundo sacador" },
    def: {
      zh: "雙打每隊兩人輪流發球。每次拿到發球權，站右邊的人是 1 號。",
      en: "In doubles both partners serve in turn. Each time a team gets the serve, the player on the right is server 1.",
      ja: "ダブルスでは、各チームの2人が順番にサーブします。サーブ権を得るたびに、右側に立っている人が1番目のサーバーです。",
      vi: "Trong đánh đôi, hai người mỗi đội lần lượt giao bóng. Mỗi lần đội giành quyền giao bóng, người đứng bên phải là người giao bóng số 1.",
      es: "En dobles, los dos jugadores de cada equipo sacan por turnos. Cada vez que un equipo recupera el saque, quien está a la derecha es el sacador 1.",
    },
  },
  {
    id: "zeroZeroTwo",
    group: "scoring",
    chapter: "score",
    term: { zh: "0–0–2", en: "0–0–2", ja: "0–0–2", vi: "0–0–2", es: "0–0–2" },
    def: {
      zh: "開局的報分。先發球的隊伍只有一位發球員，所以從 2 號開始。",
      en: "The score called to start a game. The first serving team gets only one server, so it starts on server 2.",
      ja: "試合開始時のスコアコール。最初にサーブするチームはサーバーが1人だけなので、2番目のサーバーから始まります。",
      vi: "Lời hô điểm khi bắt đầu ván. Đội giao bóng trước chỉ có một người giao bóng, nên bắt đầu từ người giao bóng số 2.",
      es: "El marcador que se canta al empezar el juego. El equipo que saca primero solo tiene un sacador, así que empieza con el sacador 2.",
    },
  },
  {
    id: "winByTwo",
    group: "scoring",
    chapter: "score",
    term: { zh: "11 分、領先 2 分", en: "To 11, win by 2", ja: "11点先取・2点差", vi: "11 điểm, cách biệt 2 điểm", es: "A 11, ganar por 2" },
    def: {
      zh: "先拿到 11 分而且領先 2 分的隊伍獲勝。",
      en: "The first team to reach 11 points with a 2-point lead wins.",
      ja: "先に11点を取り、しかも2点差をつけているチームの勝ちです。",
      vi: "Đội đầu tiên đạt 11 điểm và dẫn trước 2 điểm sẽ thắng.",
      es: "Gana el primer equipo que llega a 11 puntos con 2 de ventaja.",
    },
  },
  {
    id: "rallyScoring",
    group: "scoring",
    term: { zh: "每球得分制", en: "Rally scoring", ja: "ラリーポイント制", vi: "Tính điểm mỗi pha (rally scoring)", es: "Puntuación por punto (rally scoring)" },
    def: {
      zh: "不管誰發球，贏球就得分。部分比賽採用。",
      en: "Whoever wins the rally scores, whoever served. Some events use it.",
      ja: "どちらがサーブしても、ラリーに勝てば得点。一部の試合で採用されています。",
      vi: "Dù ai giao bóng, thắng pha bóng là được điểm. Một số giải đấu dùng cách này.",
      es: "Quien gana el punto suma, sin importar quién sacó. Algunas competiciones lo usan.",
    },
  },
  {
    id: "pickled",
    group: "scoring",
    term: { zh: "被醃了", en: "Pickled", ja: "ピクルス（0点負け）", vi: "Bị \"muối\"", es: "Pickled" },
    def: {
      zh: "一分都沒拿到就輸掉，例如 0 比 11。",
      en: "Losing a game without scoring a point, such as 11–0.",
      ja: "1点も取れずに負けること。たとえば0対11。",
      vi: "Thua mà không ghi được điểm nào, ví dụ 0–11.",
      es: "Perder sin sumar ni un punto, por ejemplo 0–11.",
    },
  },
];
