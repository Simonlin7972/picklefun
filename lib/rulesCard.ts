import type { Bilingual, Lang } from "./zones";
import { tr } from "@/lib/i18n";

/** The rules on one card: what a beginner needs on court, and nothing more. */

export type RuleSection = { id: string; title: Bilingual; color: string; points: Bilingual[] };

export const CARD_TITLE: Bilingual = {
  zh: "匹克球規則速查卡",
  en: "Pickleball rules at a glance",
  ja: "ピックルボール ルール早見表",
  vi: "Thẻ tra cứu nhanh luật pickleball",
  es: "Reglas de pickleball de un vistazo",
  ko: "피클볼 규칙 한눈에 보기",
};
/** The page holds the rules and the glossary; the image holds just the rules. */
export const PAGE_TITLE: Bilingual = {
  zh: "匹克球規則術語速查",
  en: "Pickleball rules and terms",
  ja: "ピックルボールのルールと用語 早見表",
  vi: "Tra cứu nhanh luật và thuật ngữ pickleball",
  es: "Reglas y términos de pickleball",
  ko: "피클볼 규칙과 용어 한눈에 보기",
};

export const CARD_SUB: Bilingual = {
  zh: "雙打新手版",
  en: "Doubles, for beginners",
  ja: "ダブルス初心者向け",
  vi: "Đánh đôi, cho người mới",
  es: "Dobles, para principiantes",
  ko: "복식 입문자용",
};

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: "serve",
    title: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" },
    color: "#65a30d",
    points: [
      {
        zh: "下手發球，擊球點在腰部以下。",
        en: "Serve underhand, hitting the ball below your waist.",
        ja: "アンダーハンドで打ち、打点は腰より下。",
        vi: "Giao bóng thấp tay, điểm chạm bóng dưới thắt lưng.",
        es: "Saca por abajo, golpeando la pelota por debajo de la cintura.",
        ko: "언더핸드로, 허리보다 아래에서 공을 쳐요.",
      },
      {
        zh: "從右邊或左邊，發到對角的發球區。",
        en: "Serve diagonally into the opposite service court.",
        ja: "右か左から、対角のサービスコートへ打つ。",
        vi: "Từ bên phải hoặc trái, giao chéo sang ô giao bóng đối diện.",
        es: "Desde la derecha o la izquierda, saca en diagonal al cuadro de saque contrario.",
        ko: "오른쪽이나 왼쪽에서 대각선 서비스 코트로 넣어요.",
      },
      {
        zh: "要越過廚房，壓到廚房線算失誤。",
        en: "Clear the kitchen: landing on the kitchen line is a fault.",
        ja: "キッチンを越えること。キッチンラインに乗ったらフォルト。",
        vi: "Phải qua khỏi bếp; chạm vạch bếp là lỗi.",
        es: "Debe pasar la cocina: si toca la línea de cocina, es falta.",
        ko: "키친을 넘겨야 해요. 키친 라인에 닿으면 폴트예요.",
      },
      {
        zh: "每人只有一次發球機會。擦網落在發球區照打，不重發。",
        en: "One try per server. A serve that clips the net and lands in is played, not replayed.",
        ja: "サーブは1人1回だけ。ネットに触れてもサービスコートに入ればそのままプレー、やり直しなし。",
        vi: "Mỗi người chỉ có một lần giao. Chạm lưới mà rơi vào ô giao bóng thì đánh tiếp, không giao lại.",
        es: "Cada sacador tiene un solo intento. Si toca la red y cae dentro del cuadro, se juega, no se repite.",
        ko: "서버당 서브는 한 번뿐이에요. 네트에 스쳐도 서비스 코트에 들어가면 그대로 플레이, 다시 하지 않아요.",
      },
    ],
  },
  {
    id: "bounce",
    title: { zh: "雙彈跳", en: "Two-bounce rule", ja: "ツーバウンドルール", vi: "Luật hai lần nảy", es: "Regla del doble bote", ko: "더블 바운스 룰" },
    color: "#0891b2",
    points: [
      {
        zh: "接發球要等球落地一次才能打。",
        en: "The return of serve must bounce before it is hit.",
        ja: "リターンは1回バウンドさせてから打つ。",
        vi: "Trả giao bóng phải chờ bóng nảy một lần.",
        es: "El resto se golpea después de que la pelota bote una vez.",
        ko: "서브 리턴은 한 번 바운드된 뒤에 쳐요.",
      },
      {
        zh: "發球方打第三拍前，也要等球落地一次。",
        en: "The serving side must let the third shot bounce too.",
        ja: "サーブ側も3打目は1回バウンドさせてから打つ。",
        vi: "Bên giao bóng cũng phải chờ bóng nảy một lần rồi mới đánh cú thứ ba.",
        es: "El equipo que saca también deja botar la pelota una vez antes del tercer golpe.",
        ko: "서브한 쪽도 세 번째 샷은 한 번 바운드된 뒤에 쳐요.",
      },
      {
        zh: "兩邊各彈一次之後，才可以截擊（球沒落地就打）。",
        en: "After one bounce on each side, volleys are allowed.",
        ja: "両サイドで1回ずつバウンドした後は、ボレー（ノーバウンドで打つ）してよい。",
        vi: "Sau khi bóng nảy ở mỗi bên một lần mới được vô-lê (đánh khi bóng chưa chạm đất).",
        es: "Tras un bote en cada lado, ya se puede volear (golpear sin que bote).",
        ko: "양쪽에서 한 번씩 바운드된 뒤부터는 발리를 해도 돼요.",
      },
    ],
  },
  {
    id: "kitchen",
    title: { zh: "廚房（非截擊區）", en: "Kitchen (non-volley zone)", ja: "キッチン（ノンボレーゾーン）", vi: "Bếp (vùng cấm vô-lê)", es: "Cocina (zona de no volea)", ko: "키친(논발리존)" },
    color: "#ca8a04",
    points: [
      {
        zh: "網前 2.13 公尺內，腳踩在裡面或線上時不能截擊。",
        en: "The 7 ft by the net: no volleying with a foot in it or on its line.",
        ja: "ネットから2.13 m以内。足が中やライン上にあるときはボレー禁止。",
        vi: "Trong 2.13 m trước lưới: chân đặt trong vùng hoặc trên vạch thì không được vô-lê.",
        es: "Los 2.13 m junto a la red: no puedes volear con un pie dentro o sobre su línea.",
        ko: "네트에서 2.13m(7피트) 이내 구역이에요. 발이 안이나 라인 위에 있으면 발리할 수 없어요.",
      },
      {
        zh: "截擊後衝進廚房也算犯規，球打完了也一樣。",
        en: "Stepping in from the momentum of a volley is a fault, even after the rally ends.",
        ja: "ボレーの勢いでキッチンに入ってもフォルト。ラリーが終わった後でも同じ。",
        vi: "Vô-lê xong mà quán tính đưa chân vào bếp cũng là lỗi, kể cả khi pha bóng đã kết thúc.",
        es: "Entrar en la cocina por la inercia de una volea es falta, aunque el punto ya haya terminado.",
        ko: "발리 후 몸이 쏠려 키친에 들어가도 폴트예요. 랠리가 끝난 뒤라도 마찬가지예요.",
      },
      {
        zh: "球落地後可以進廚房打，打完退回線後。",
        en: "You may step in to hit a ball that has bounced. Step back out after.",
        ja: "バウンドした球なら、キッチンに入って打ってOK。打ったらラインの外へ戻る。",
        vi: "Bóng đã nảy thì được vào bếp để đánh, đánh xong lùi ra sau vạch.",
        es: "Puedes entrar a golpear una pelota que ya botó; después, vuelve detrás de la línea.",
        ko: "바운드된 공이라면 키친에 들어가서 쳐도 돼요. 친 뒤에는 밖으로 나오세요.",
      },
    ],
  },
  {
    id: "score",
    title: { zh: "計分", en: "Scoring", ja: "スコア", vi: "Tính điểm", es: "Puntuación", ko: "점수" },
    color: "#ea580c",
    points: [
      {
        zh: "只有發球方贏球才得分，先到 11 分、領先 2 分獲勝。",
        en: "Only the serving team scores. First to 11, winning by 2.",
        ja: "得点できるのはサーブ側だけ。11点先取、2点差で勝ち。",
        vi: "Chỉ bên giao bóng thắng pha mới được điểm; đến 11 điểm trước và hơn 2 điểm là thắng.",
        es: "Solo suma el equipo que saca. Gana quien llega primero a 11 con 2 de ventaja.",
        ko: "서브한 팀만 점수를 얻어요. 11점을 먼저 내고 2점 차로 이기면 승리예요.",
      },
      {
        zh: "報分：發球方分數－接球方分數－第幾發球員，例如 4-2-1。",
        en: "Call: serving score, receiving score, server number, e.g. 4-2-1.",
        ja: "スコアコール：サーブ側の得点－レシーブ側の得点－サーバー番号。例：4-2-1。",
        vi: "Hô điểm: điểm bên giao – điểm bên đỡ – số thứ tự người giao bóng, ví dụ 4-2-1.",
        es: "Cantar el marcador: puntos del que saca – puntos del que resta – número de sacador, p. ej. 4-2-1.",
        ko: "스코어 콜: 서브 팀 점수 - 리시브 팀 점수 - 서버 번호. 예: 4-2-1.",
      },
      {
        zh: "兩位發球員都輸球才換發；開局 0-0-2 只有一位。",
        en: "The serve passes after both servers lose a rally; the game opens at 0-0-2 with one.",
        ja: "2人のサーバーが両方ラリーを落としたらサーブ交代。開始時の0-0-2は1人だけ。",
        vi: "Cả hai người giao bóng đều thua pha mới đổi giao bóng; đầu ván 0-0-2 chỉ có một người giao.",
        es: "El saque pasa al rival cuando pierden los dos sacadores; al empezar, en 0-0-2, solo saca uno.",
        ko: "두 서버가 모두 랠리를 잃으면 서브가 넘어가요. 시작할 때 0-0-2는 한 명만 서브해요.",
      },
      {
        zh: "得分後發球員換邊繼續發；分數偶數時，第一位發球員在右邊。",
        en: "After a point the server switches sides. Even score: the starting server is on the right.",
        ja: "得点したらサーバーは左右を入れ替えてサーブを続ける。得点が偶数のとき、最初にサーブした人は右側。",
        vi: "Ghi điểm xong, người giao bóng đổi bên và giao tiếp; khi điểm là số chẵn, người giao bóng đầu tiên đứng bên phải.",
        es: "Tras ganar un punto, el sacador cambia de lado y sigue sacando; con puntuación par, el sacador inicial está a la derecha.",
        ko: "점수를 내면 서버가 좌우를 바꿔 계속 서브해요. 점수가 짝수일 때 처음 서브한 사람은 오른쪽에 있어요.",
      },
    ],
  },
  {
    id: "lines",
    title: { zh: "界線與失誤", en: "Lines and faults", ja: "ラインとフォルト", vi: "Vạch và lỗi", es: "Líneas y faltas", ko: "라인과 폴트" },
    color: "#dc2626",
    points: [
      {
        zh: "壓線算界內（發球壓廚房線除外）。",
        en: "A ball on the line is in (except a serve on the kitchen line).",
        ja: "ラインに乗ればイン（サーブがキッチンラインに乗った場合を除く）。",
        vi: "Bóng chạm vạch tính là trong sân (trừ giao bóng chạm vạch bếp).",
        es: "Una pelota sobre la línea cuenta como dentro (salvo un saque en la línea de cocina).",
        ko: "라인에 닿으면 인이에요 (서브가 키친 라인에 닿은 경우는 제외).",
      },
      {
        zh: "球落地才算出界。落地前被球打到身體，算你失誤。",
        en: "A ball is out only once it lands out. If it hits you first, you lose the rally.",
        ja: "ボールは外に落ちて初めてアウト。落ちる前に体に当たったら、あなたのフォルト。",
        vi: "Bóng chạm đất ngoài sân mới tính là ra ngoài. Bóng trúng người bạn trước khi chạm đất thì bạn bị lỗi.",
        es: "Una pelota solo está fuera cuando bota fuera. Si te golpea antes de botar, la falta es tuya.",
        ko: "공은 밖에 떨어져야 아웃이에요. 떨어지기 전에 몸에 맞으면 내 폴트예요.",
      },
      {
        zh: "同一邊落地兩次、打到網子沒過、打出界，都是失誤。",
        en: "Two bounces on one side, into the net, or out: all faults.",
        ja: "同じ側で2回バウンド、ネットにかかって越えない、アウト。どれもフォルト。",
        vi: "Bóng nảy hai lần một bên, vào lưới không qua, hoặc đánh ra ngoài: đều là lỗi.",
        es: "Dos botes en el mismo lado, a la red sin pasar, o fuera: todo es falta.",
        ko: "한쪽에서 두 번 바운드, 네트에 걸림, 아웃. 모두 폴트예요.",
      },
    ],
  },
];

export const CARD_FOOTER: Bilingual = {
  zh: "PickleFun 匹克坊 · picklefun.app",
  en: "PickleFun · picklefun.app",
  ja: "PickleFun · picklefun.app",
  vi: "PickleFun · picklefun.app",
  es: "PickleFun · picklefun.app",
  ko: "PickleFun · picklefun.app",
};

/** Every character the card prints in a language, so the font can be fetched for just those. */
export function cardText(lang: Lang): string {
  const parts = [CARD_TITLE, CARD_SUB, CARD_FOOTER, ...RULE_SECTIONS.flatMap((s) => [s.title, ...s.points])];
  return parts.map((p) => tr(p, lang)).join("") + "PickleFun0123456789-–·.:";
}
