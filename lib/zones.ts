import { COURT } from "./court";

import type { Text } from "./i18n";

export type { Lang } from "./i18n";
/** Text in every language the site speaks; see lib/i18n. */
export type Bilingual = Text;

export type ZoneId =
  | "baseline"
  | "sideline"
  | "centerline"
  | "nvzLine"
  | "kitchen"
  | "rightService"
  | "leftService"
  | "net";

export type ZoneShape =
  | { kind: "floor"; x: number; z: number; w: number; d: number }
  | { kind: "wall"; x: number; y: number; w: number; h: number };

export type CameraView = {
  position: [number, number, number];
  target: [number, number, number];
  /** Vertical field of view in degrees, for shots that need a wider lens than the default. */
  fov?: number;
};

export type Zone = {
  id: ZoneId;
  name: Bilingual;
  desc: Bilingual;
  facts: Bilingual[];
  shapes: ZoneShape[];
  /** Where the floating 3D label sits. */
  label: [number, number, number];
  view: CameraView;
  /** Line zones sit above area zones so they win the click. */
  isLine: boolean;
};

const { halfW, halfL, nvz, line, width, length, postX } = COURT;

/** Lines are 5 cm wide; the clickable/highlighted strip is wider so it is easy to hit. */
const HIT = 0.24;
const serviceDepth = halfL - nvz;
const serviceMidZ = (halfL + nvz) / 2;

export const OVERVIEW: CameraView = {
  position: [8.5, 7.5, 14],
  target: [0, 0, 0.5],
};

export const ZONES: Zone[] = [
  {
    id: "kitchen",
    name: { zh: "廚房（非截擊區）", en: "Kitchen / Non-Volley Zone", ja: "キッチン（ノンボレーゾーン）", vi: "Bếp (vùng cấm vô-lê)", es: "Cocina (zona de no volea)", ko: "키친(논발리존)" },
    desc: {
      zh: "球網兩側各 2.13 公尺的區域。站在裡面不能截擊，也就是不能在球落地前直接打。球先落地之後，可以進來打。",
      en: "The 7 ft area on each side of the net. You may not volley (hit the ball out of the air) while standing in it. You may step in to hit a ball that has bounced.",
      ja: "ネットの両側にある、それぞれ 2.13 m のエリア。この中に立っている間はボレー、つまりボールがバウンドする前に直接打つことはできません。ボールがバウンドした後なら、中に入って打てます。",
      vi: "Khu vực rộng 2.13 m ở mỗi bên lưới. Khi đứng trong đó, bạn không được vô-lê, tức là không được đánh bóng trước khi bóng chạm đất. Sau khi bóng đã nảy, bạn có thể bước vào để đánh.",
      es: "La zona de 2.13 m a cada lado de la red. Si estás dentro, no puedes volear, es decir, golpear la pelota antes de que bote. Cuando la pelota ya botó, puedes entrar para golpearla.",
      ko: "네트 양쪽으로 각각 2.13m인 구역이에요. 이 안에 서 있을 때는 발리, 즉 공이 바운드되기 전에 바로 치는 건 안 돼요. 공이 바운드된 뒤에는 들어가서 쳐도 돼요.",
    },
    facts: [
      { zh: "每邊 6.10 × 2.13 公尺", en: "20 × 7 ft on each side", ja: "片側 6.10 × 2.13 m", vi: "Mỗi bên 6.10 × 2.13 m", es: "6.10 × 2.13 m por lado", ko: "한쪽 6.10 × 2.13m" },
      { zh: "縮寫 NVZ", en: "Abbreviated NVZ", ja: "略称 NVZ", vi: "Viết tắt NVZ", es: "Abreviatura: NVZ", ko: "약칭 NVZ" },
    ],
    shapes: [{ kind: "floor", x: 0, z: 0, w: width, d: nvz * 2 }],
    label: [0, 0.3, nvz / 2],
    view: { position: [7, 5.5, 6.5], target: [0, 0, 0] },
    isLine: false,
  },
  {
    id: "nvzLine",
    name: {
      zh: "廚房線（非截擊線）",
      en: "Kitchen line / Non-volley line",
      ja: "キッチンライン（ノンボレーライン）",
      vi: "Vạch bếp (vạch cấm vô-lê)",
      es: "Línea de cocina (línea de no volea)",
      ko: "키친 라인(논발리 라인)",
    },
    desc: {
      zh: "距離球網 2.13 公尺的橫線，算是廚房的一部分。發球落在這條線上是失誤，截擊時踩到也是犯規。",
      en: "The line 7 ft from the net. It is part of the kitchen: a serve that lands on it is a fault, and touching it while volleying is a fault.",
      ja: "ネットから 2.13 m の位置にある横の線で、キッチンの一部です。サーブがこの線に落ちたらフォルト、ボレーのときに踏んでもフォルトです。",
      vi: "Vạch ngang cách lưới 2.13 m, được tính là một phần của bếp. Giao bóng rơi trúng vạch này là lỗi, giẫm lên vạch khi vô-lê cũng là lỗi.",
      es: "La línea a 2.13 m de la red. Forma parte de la cocina: un saque que cae sobre ella es falta, y pisarla al volear también es falta.",
      ko: "네트에서 2.13m 떨어진 가로선으로, 키친의 일부예요. 서브가 이 선에 떨어지면 폴트이고, 발리할 때 밟아도 폴트예요.",
    },
    facts: [{ zh: "距球網 2.13 公尺", en: "7 ft from the net", ja: "ネットから 2.13 m", vi: "Cách lưới 2.13 m", es: "A 2.13 m de la red", ko: "네트에서 2.13m" }],
    shapes: [
      { kind: "floor", x: 0, z: nvz - line / 2, w: width, d: HIT },
      { kind: "floor", x: 0, z: -(nvz - line / 2), w: width, d: HIT },
    ],
    label: [0, 0.3, nvz],
    view: { position: [6.5, 3, 6], target: [0, 0, 2.1] },
    isLine: true,
  },
  {
    id: "rightService",
    name: { zh: "右發球區（偶數區）", en: "Right / even service court", ja: "右のサービスコート（偶数側）", vi: "Ô giao bóng phải (ô chẵn)", es: "Cuadro de saque derecho (par)", ko: "오른쪽 서비스 코트(짝수 쪽)" },
    desc: {
      zh: "面向球網時，右手邊的發球區。單打時，自己的分數是偶數就從右邊發。雙打每次換發球後的第一球也從右邊發。球要發到對角的發球區。",
      en: "The service court on your right as you face the net. In singles you serve from here when your score is even. In doubles the first serve after each side out starts here. Serve diagonally to the opposite court.",
      ja: "ネットに向かって右側のサービスコート。シングルスでは、自分の得点が偶数のときにここからサーブします。ダブルスでは、サイドアウト後の最初のサーブもここから打ちます。サーブは対角線上のサービスコートに入れます。",
      vi: "Ô giao bóng bên tay phải khi bạn quay mặt về phía lưới. Khi đánh đơn, nếu điểm của bạn là số chẵn thì giao bóng từ bên phải. Khi đánh đôi, quả giao bóng đầu tiên sau mỗi lần đổi giao bóng cũng giao từ bên phải. Bóng phải được giao vào ô giao bóng chéo góc.",
      es: "El cuadro de saque a tu derecha cuando miras a la red. En individuales sacas desde aquí cuando tu puntuación es par. En dobles, el primer saque después de cada cambio de saque también se hace desde la derecha. El saque va al cuadro en diagonal.",
      ko: "네트를 바라볼 때 오른쪽에 있는 서비스 코트예요. 단식에서는 내 점수가 짝수일 때 여기서 서브해요. 복식에서는 사이드 아웃 후 첫 서브도 여기서 시작해요. 서브는 대각선 반대편 서비스 코트로 넣어요.",
    },
    facts: [{ zh: "3.05 × 4.57 公尺", en: "10 × 15 ft", ja: "3.05 × 4.57 m", vi: "3.05 × 4.57 m", es: "3.05 × 4.57 m", ko: "3.05 × 4.57m" }],
    shapes: [
      { kind: "floor", x: halfW / 2, z: serviceMidZ, w: halfW, d: serviceDepth },
      { kind: "floor", x: -halfW / 2, z: -serviceMidZ, w: halfW, d: serviceDepth },
    ],
    label: [halfW / 2, 0.3, serviceMidZ],
    view: { position: [6, 7, 13], target: [0.8, 0, 1.5] },
    isLine: false,
  },
  {
    id: "leftService",
    name: { zh: "左發球區（奇數區）", en: "Left / odd service court", ja: "左のサービスコート（奇数側）", vi: "Ô giao bóng trái (ô lẻ)", es: "Cuadro de saque izquierdo (impar)", ko: "왼쪽 서비스 코트(홀수 쪽)" },
    desc: {
      zh: "面向球網時，左手邊的發球區。單打時，自己的分數是奇數就從左邊發。雙打得分之後，發球員左右換邊再發。",
      en: "The service court on your left as you face the net. In singles you serve from here when your score is odd. In doubles the server switches sides after each point won.",
      ja: "ネットに向かって左側のサービスコート。シングルスでは、自分の得点が奇数のときにここからサーブします。ダブルスでは、得点するとサーバーが左右を入れ替えて次のサーブを打ちます。",
      vi: "Ô giao bóng bên tay trái khi bạn quay mặt về phía lưới. Khi đánh đơn, nếu điểm của bạn là số lẻ thì giao bóng từ bên trái. Khi đánh đôi, sau mỗi điểm ghi được, người giao bóng đổi sang bên kia rồi giao tiếp.",
      es: "El cuadro de saque a tu izquierda cuando miras a la red. En individuales sacas desde aquí cuando tu puntuación es impar. En dobles, después de ganar un punto el sacador cambia de lado y vuelve a sacar.",
      ko: "네트를 바라볼 때 왼쪽에 있는 서비스 코트예요. 단식에서는 내 점수가 홀수일 때 여기서 서브해요. 복식에서는 점수를 얻으면 서버가 좌우를 바꿔서 다음 서브를 해요.",
    },
    facts: [{ zh: "3.05 × 4.57 公尺", en: "10 × 15 ft", ja: "3.05 × 4.57 m", vi: "3.05 × 4.57 m", es: "3.05 × 4.57 m", ko: "3.05 × 4.57m" }],
    shapes: [
      { kind: "floor", x: -halfW / 2, z: serviceMidZ, w: halfW, d: serviceDepth },
      { kind: "floor", x: halfW / 2, z: -serviceMidZ, w: halfW, d: serviceDepth },
    ],
    label: [-halfW / 2, 0.3, serviceMidZ],
    view: { position: [-6, 7, 13], target: [-0.8, 0, 1.5] },
    isLine: false,
  },
  {
    id: "baseline",
    name: { zh: "底線", en: "Baseline", ja: "ベースライン", vi: "Vạch cuối sân", es: "Línea de fondo", ko: "베이스라인" },
    desc: {
      zh: "球場兩端的線，和球網平行。發球時至少一隻腳要在底線後方，擊球的瞬間不能踩線，也不能踩進場內。",
      en: "The lines at each end of the court, parallel to the net. When serving, at least one foot must be behind the baseline, and you may not touch the line or the court at contact.",
      ja: "コートの両端にある、ネットと平行な線。サーブのときは少なくとも片足をベースラインの後ろに置き、打つ瞬間にラインやコートの中を踏んではいけません。",
      vi: "Vạch ở hai đầu sân, song song với lưới. Khi giao bóng, ít nhất một chân phải ở sau vạch cuối sân, và lúc chạm bóng không được giẫm lên vạch hay vào trong sân.",
      es: "Las líneas de cada extremo de la pista, paralelas a la red. Al sacar, al menos un pie debe estar detrás de la línea de fondo, y en el momento del golpe no puedes pisar la línea ni la pista.",
      ko: "코트 양 끝에 있는, 네트와 평행한 선이에요. 서브할 때는 적어도 한 발이 베이스라인 뒤에 있어야 하고, 공을 치는 순간 선이나 코트 안을 밟으면 안 돼요.",
    },
    facts: [
      { zh: "長 6.10 公尺", en: "20 ft long", ja: "長さ 6.10 m", vi: "Dài 6.10 m", es: "6.10 m de largo", ko: "길이 6.10m" },
      { zh: "距球網 6.71 公尺", en: "22 ft from the net", ja: "ネットから 6.71 m", vi: "Cách lưới 6.71 m", es: "A 6.71 m de la red", ko: "네트에서 6.71m" },
    ],
    shapes: [
      { kind: "floor", x: 0, z: halfL - line / 2, w: width, d: HIT },
      { kind: "floor", x: 0, z: -(halfL - line / 2), w: width, d: HIT },
    ],
    label: [0, 0.3, halfL],
    view: { position: [5, 3.2, 12.5], target: [0, 0, 6.2] },
    isLine: true,
  },
  {
    id: "sideline",
    name: { zh: "邊線", en: "Sideline", ja: "サイドライン", vi: "Vạch biên", es: "Línea lateral", ko: "사이드라인" },
    desc: {
      zh: "球場兩側的線，和球網垂直。球壓到邊線算界內。",
      en: "The lines along each side of the court, perpendicular to the net. A ball that lands on a sideline is in.",
      ja: "コートの両側にある、ネットと垂直な線。サイドラインに落ちたボールはインです。",
      vi: "Vạch ở hai bên sân, vuông góc với lưới. Bóng chạm vạch biên được tính là trong sân.",
      es: "Las líneas a cada lado de la pista, perpendiculares a la red. Una pelota que cae sobre la línea lateral cuenta como dentro.",
      ko: "코트 양옆에 있는, 네트와 수직인 선이에요. 사이드라인에 떨어진 공은 인이에요.",
    },
    facts: [{ zh: "長 13.41 公尺", en: "44 ft long", ja: "長さ 13.41 m", vi: "Dài 13.41 m", es: "13.41 m de largo", ko: "길이 13.41m" }],
    shapes: [
      { kind: "floor", x: halfW - line / 2, z: 0, w: HIT, d: length },
      { kind: "floor", x: -(halfW - line / 2), z: 0, w: HIT, d: length },
    ],
    label: [halfW, 0.3, 3.5],
    view: { position: [9.5, 4, 5], target: [3, 0, 0] },
    isLine: true,
  },
  {
    id: "centerline",
    name: { zh: "中線", en: "Centerline", ja: "センターライン", vi: "Vạch giữa", es: "Línea central", ko: "센터라인" },
    desc: {
      zh: "從廚房線延伸到底線，把每一邊分成左右兩個發球區。發球壓到中線算界內。",
      en: "Runs from the kitchen line to the baseline and splits each side into two service courts. A serve that lands on the centerline is in.",
      ja: "キッチンラインからベースラインまで伸び、各サイドを左右2つのサービスコートに分けます。センターラインに落ちたサーブはインです。",
      vi: "Kéo dài từ vạch bếp đến vạch cuối sân, chia mỗi bên thành hai ô giao bóng trái và phải. Giao bóng chạm vạch giữa được tính là trong sân.",
      es: "Va de la línea de cocina a la línea de fondo y divide cada lado en dos cuadros de saque. Un saque que cae sobre la línea central cuenta como dentro.",
      ko: "키친 라인에서 베이스라인까지 이어지며, 각 진영을 좌우 두 서비스 코트로 나눠요. 센터라인에 떨어진 서브는 인이에요.",
    },
    facts: [{ zh: "長 4.57 公尺", en: "15 ft long", ja: "長さ 4.57 m", vi: "Dài 4.57 m", es: "4.57 m de largo", ko: "길이 4.57m" }],
    shapes: [
      { kind: "floor", x: 0, z: serviceMidZ, w: HIT, d: serviceDepth },
      { kind: "floor", x: 0, z: -serviceMidZ, w: HIT, d: serviceDepth },
    ],
    label: [0, 0.3, serviceMidZ],
    view: { position: [0, 6, 12], target: [0, 0, 4] },
    isLine: true,
  },
  {
    id: "net",
    name: { zh: "球網", en: "Net", ja: "ネット", vi: "Lưới", es: "Red", ko: "네트" },
    desc: {
      zh: "兩側高 91.4 公分，中央高 86.4 公分，中間略低。網柱立在邊線外約 30 公分。",
      en: "36 in (91.4 cm) high at the sidelines and 34 in (86.4 cm) at the center. The posts stand about 1 ft outside the sidelines.",
      ja: "高さは両端で 91.4 cm、中央で 86.4 cm と、真ん中が少し低くなっています。支柱はサイドラインの約 30 cm 外側に立っています。",
      vi: "Lưới cao 91.4 cm ở hai bên và 86.4 cm ở giữa, phần giữa hơi thấp hơn. Cột lưới đặt bên ngoài vạch biên khoảng 30 cm.",
      es: "Mide 91.4 cm de alto en los laterales y 86.4 cm en el centro, un poco más baja en medio. Los postes están a unos 30 cm por fuera de las líneas laterales.",
      ko: "높이는 양 끝이 91.4cm, 가운데가 86.4cm로 가운데가 조금 낮아요. 네트 기둥은 사이드라인 바깥으로 약 30cm 떨어져 있어요.",
    },
    facts: [
      { zh: "兩側 91.4 公分", en: "36 in at the sidelines", ja: "両端 91.4 cm", vi: "Hai bên 91.4 cm", es: "91.4 cm en los laterales", ko: "양 끝 91.4cm" },
      { zh: "中央 86.4 公分", en: "34 in at the center", ja: "中央 86.4 cm", vi: "Ở giữa 86.4 cm", es: "86.4 cm en el centro", ko: "가운데 86.4cm" },
    ],
    shapes: [{ kind: "wall", x: 0, y: 0.47, w: postX * 2, h: 0.94 }],
    label: [0, 1.15, 0],
    view: { position: [5.5, 1.6, 5], target: [0, 0.7, 0] },
    isLine: true,
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<
  ZoneId,
  Zone
>;
