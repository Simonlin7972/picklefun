import type { Stroke } from "./athlete";
import { COURT } from "./court";
import { beatEnd, hitKey, sequence, YOU_AND_OPPONENT, type Demo, type Marker, type PlayerKey, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, type Segment, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const { halfL, nvz, ballR: r } = COURT;
const WIND_UP = 0.8;
/** Where a player waits at the kitchen line, measured from the net. */
const LINE = nvz + 0.45;
/** How long the moment of contact stays on screen as its own step, either side of the hit. */
const LEAD = 0.45;
const FOLLOW = 0.35;

type Text = { title: Bilingual; desc: Bilingual };

const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
const still = (t: number, stand: V3): PlayerKey => ({ t, stand });

/** What each stroke example says at its three moments: the ball coming, the hit, and where it goes. */
type StrokeText = { when: Text; hit: Text; flight: Text; landing: Bilingual };

/**
 * One stroke example: the opponent feeds the ball, you hit the stroke, and the ball goes
 * where that stroke sends it. The hit gets a step of its own, so in slow motion it can be
 * watched on its own.
 */
type Plan = {
  /** The opponent's hit that sets up the stroke. */
  feedFrom: V3;
  feedStroke: Stroke;
  /** The feed's flight, and the bounce before you hit it, if it bounces. */
  feed: Segment[];
  /** Your stroke and what the ball does after it. */
  shot: Segment[];
  stroke: Stroke;
  landing: V3;
  /** Where the opponent ends up, if they move after feeding. */
  opponentTo?: V3;
};

function build(plan: Plan, text: StrokeText): Rally {
  const beats = sequence(WIND_UP, [...plan.feed, ...plan.shot]);
  const tHit = WIND_UP + plan.feed.reduce((sum, s) => sum + s.duration, 0);
  const contact = endOf(plan.feed[plan.feed.length - 1]);
  const duration = beatEnd(beats[beats.length - 1]) + 0.5;
  const tLand = tHit + plan.shot[0].duration;
  const opponent: PlayerKey[] = [hitKey("far", WIND_UP, plan.feedFrom, plan.feedStroke)];
  if (plan.opponentTo) opponent.push(still(tHit + 0.2, opponent[0].stand), still(tLand, plan.opponentTo));
  const markers: Marker[] = [{ step: 2, pos: [plan.landing[0], 0, plan.landing[2]], kind: "ok", label: text.landing }];

  return {
    beats,
    duration,
    hold: plan.feedFrom,
    steps: [
      step(0, tHit - LEAD, text.when),
      step(tHit - LEAD, tHit + FOLLOW, text.hit),
      step(tHit + FOLLOW, duration, text.flight, "ok"),
    ],
    markers,
    players: { near: [hitKey("near", tHit, contact, plan.stroke)], far: opponent },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A soft ball dropping into your kitchen, as the opponent's dink sends it. */
function dinkFeed() {
  const feedFrom: V3 = [-0.3, 0.42, -LINE - 0.2];
  const feed = arc(feedFrom, [0.25, r, 1.3], 1.15);
  // Met near the top of its bounce, about knee high.
  return { feedFrom, feed: [feed, bounce(feed, 0.5, 0.5, 0.26)] };
}

/**
 * A deep ball to your baseline, so you hit from the back of the court. The opponent
 * hits it from the kitchen line, or with `fromBack` from their own baseline.
 */
function deepFeed(fromBack = false) {
  const feedFrom: V3 = fromBack ? [-0.6, 0.8, -halfL - 0.1] : [-0.6, 0.95, -LINE - 0.15];
  const feed = arc(feedFrom, [0.9, r, halfL - 1.4], fromBack ? 2.6 : 2.3);
  return { feedFrom, feed: [feed, bounce(feed, 0.55, 0.5, 0.5)] };
}

function buildDink(): Rally {
  const { feedFrom, feed } = dinkFeed();
  const landing: V3 = [-0.5, r, -1.25];
  const shot = arc(endOf(feed[1]), landing, 1.15);
  return build(
    { feedFrom, feedStroke: "dink", feed, shot: [shot, bounce(shot, 0.45, 0.5, 0.55)], stroke: "dink", landing },
    STROKE_TEXT.dink,
  );
}

function buildDrive(): Rally {
  const { feedFrom, feed } = deepFeed(true);
  const landing: V3 = [-1.1, r, -(halfL - 0.9)];
  const shot = arc(endOf(feed[1]), landing, 1.3);
  return build(
    { feedFrom, feedStroke: "drive", feed, shot: [shot, bounce(shot, 0.55, 0.5, 0.45)], stroke: "drive", landing },
    STROKE_TEXT.drive,
  );
}

function buildDrop(): Rally {
  const { feedFrom, feed } = deepFeed();
  const landing: V3 = [-0.4, r, -1.3];
  const shot = arc(endOf(feed[1]), landing, 2.0);
  return build(
    { feedFrom, feedStroke: "volley", feed, shot: [shot, bounce(shot, 0.45, 0.5, 0.55)], stroke: "dink", landing },
    STROKE_TEXT.drop,
  );
}

function buildLob(): Rally {
  const { feedFrom, feed } = dinkFeed();
  const landing: V3 = [-0.7, r, -(halfL - 0.8)];
  const shot = arc(endOf(feed[1]), landing, 4.6);
  return build(
    {
      feedFrom,
      feedStroke: "dink",
      feed,
      shot: [shot, bounce(shot, 0.55, 0.5, 0.5)],
      stroke: "dink",
      landing,
      // Caught at the net, the opponent turns and chases it back.
      opponentTo: [-0.9, 0, -(halfL - 1.6)],
    },
    STROKE_TEXT.lob,
  );
}

function buildSmash(): Rally {
  // The opponent, stuck at the baseline, can only pop it up high.
  const feedFrom: V3 = [-0.8, 0.5, -halfL + 0.3];
  const contact: V3 = [0.35, 2.35, LINE + 0.6];
  const feed = arc(feedFrom, contact, 4.3);
  const landing: V3 = [-1.2, r, -3.4];
  const shot = arc(contact, landing, 0);
  return build(
    { feedFrom, feedStroke: "dink", feed: [feed], shot: [shot, bounce(shot, 0.5, 0.5, 0.7)], stroke: "smash", landing },
    STROKE_TEXT.smash,
  );
}

const STROKE_TEXT: Record<"dink" | "drive" | "drop" | "lob" | "smash", StrokeText> = {
  dink: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it", ja: "使う場面", vi: "Khi nào dùng", es: "Cuándo usarlo", ko: "언제 쓸까" },
      desc: {
        zh: "雙方都站在廚房線，對方輕輕放了一顆落在你廚房裡的低球。",
        en: "Both sides are at the kitchen line and the opponent drops a low ball into your kitchen.",
        ja: "両チームともキッチンラインにいて、相手があなたのキッチンにやわらかく低いボールを落としてきたとき。",
        vi: "Cả hai bên đều đứng ở vạch bếp, đối thủ thả nhẹ một quả bóng thấp rơi vào bếp của bạn.",
        es: "Los dos equipos están en la línea de cocina y el rival deja caer suave una pelota baja en tu cocina.",
        ko: "양 팀 모두 키친 라인에 있고, 상대가 내 키친으로 낮은 공을 살짝 떨어뜨렸을 때.",
      },
    },
    hit: {
      title: {
        zh: "擊球：由低往高輕輕送",
        en: "The hit: low to high, gently",
        ja: "打ち方：下から上へやさしく運ぶ",
        vi: "Cú đánh: nhẹ nhàng từ thấp lên cao",
        es: "El golpe: de abajo arriba, suave",
        ko: "치는 법: 아래에서 위로 살짝",
      },
      desc: {
        zh: "膝蓋彎下去、拍面稍微打開。用肩膀帶動手臂往前推，手腕固定，不要甩。",
        en: "Bend your knees and open the paddle face a little. Push from the shoulder with a firm wrist; do not flick.",
        ja: "ひざを曲げて、パドルの面を少し開きます。肩で腕を前に押し出し、手首は固定したまま、振らないようにします。",
        vi: "Khuỵu gối, mở mặt vợt ra một chút. Dùng vai đẩy tay về phía trước, giữ cổ tay cố định, đừng vẩy.",
        es: "Flexiona las rodillas y abre un poco la cara de la pala. Empuja desde el hombro con la muñeca firme; no hagas un latigazo.",
        ko: "무릎을 굽히고 패들 면을 살짝 열어요. 어깨로 팔을 앞으로 밀어 주고, 손목은 고정한 채 튕기지 마세요.",
      },
    },
    flight: {
      title: {
        zh: "球路：過網就往下掉",
        en: "The flight: over, then down",
        ja: "軌道：ネットを越えたらすぐ落ちる",
        vi: "Đường bóng: qua lưới là rơi xuống",
        es: "La trayectoria: pasa la red y cae",
        ko: "궤적: 넘어가자마자 뚝",
      },
      desc: {
        zh: "球剛好越過網子，落在對方廚房裡。對方沒辦法往下壓，只能一樣輕輕回。",
        en: "It just clears the net and lands in their kitchen. They cannot hit down on it, so they have to dink back.",
        ja: "ボールはネットをぎりぎり越えて、相手のキッチンに落ちます。相手は上から叩けないので、同じようにやわらかく返すしかありません。",
        vi: "Bóng vừa đủ qua lưới, rơi vào bếp của đối thủ. Đối thủ không thể ép bóng xuống, chỉ có thể trả nhẹ lại giống vậy.",
        es: "La pelota pasa justo por encima de la red y cae en su cocina. No pueden pegarle hacia abajo, así que tienen que devolverla igual de suave.",
        ko: "공이 네트를 아슬아슬하게 넘어 상대 키친에 떨어져요. 상대는 내려칠 수 없어서 똑같이 딩크로 받아야 해요.",
      },
    },
    landing: { zh: "落在對方廚房", en: "Lands in their kitchen", ja: "相手のキッチンに落ちる", vi: "Rơi vào bếp đối thủ", es: "Cae en su cocina", ko: "상대 키친에 떨어짐" },
  },
  drive: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it", ja: "使う場面", vi: "Khi nào dùng", es: "Cuándo usarlo", ko: "언제 쓸까" },
      desc: {
        zh: "球彈得夠高，你又在後場，想直接用速度逼對方。",
        en: "The ball sits up nicely, you are at the back, and you want to pressure them with pace.",
        ja: "ボールが十分に高く弾み、あなたは後方にいて、スピードで相手を押し込みたいとき。",
        vi: "Bóng nảy đủ cao, bạn đang ở cuối sân và muốn dùng tốc độ ép đối thủ.",
        es: "La pelota bota bastante alta, estás atrás y quieres presionar al rival con velocidad.",
        ko: "공이 충분히 높이 튀었고, 내가 뒤쪽에 있으면서 스피드로 상대를 밀어붙이고 싶을 때.",
      },
    },
    hit: {
      title: {
        zh: "擊球：大動作往前打",
        en: "The hit: a full swing forward",
        ja: "打ち方：大きく前へ振る",
        vi: "Cú đánh: vung mạnh về phía trước",
        es: "El golpe: un swing amplio hacia delante",
        ko: "치는 법: 크게 앞으로 스윙",
      },
      desc: {
        zh: "側身、拍子往後拉，重心從後腳移到前腳，在身體前方擊球，順勢揮到肩膀。",
        en: "Turn sideways, take the paddle back, shift your weight forward, meet the ball in front and follow through to the shoulder.",
        ja: "横向きになってパドルを後ろに引き、重心を後ろ足から前足へ移します。体の前でボールをとらえ、そのまま肩までフォロースルーします。",
        vi: "Xoay người sang ngang, kéo vợt ra sau, chuyển trọng tâm từ chân sau sang chân trước, đánh bóng ở phía trước người rồi vung theo đến ngang vai.",
        es: "Ponte de lado, lleva la pala atrás, pasa el peso del pie de atrás al de delante, golpea delante del cuerpo y termina el movimiento a la altura del hombro.",
        ko: "옆으로 서서 패들을 뒤로 빼고, 체중을 뒷발에서 앞발로 옮겨요. 몸 앞에서 공을 맞히고 어깨까지 팔로스루하세요.",
      },
    },
    flight: {
      title: { zh: "球路：又平又快", en: "The flight: flat and fast", ja: "軌道：フラットで速い", vi: "Đường bóng: thẳng và nhanh", es: "La trayectoria: plana y rápida", ko: "궤적: 낮고 빠르게" },
      desc: {
        zh: "球貼著網子飛過去，落在對方後場。對方得往後退，很難打出好球。",
        en: "It skims the net and lands deep, pushing them back and making a good reply hard.",
        ja: "ボールはネットすれすれを飛び、相手コートの後方に落ちます。相手は下がらされ、いい返球が難しくなります。",
        vi: "Bóng bay sát mép lưới, rơi về cuối sân đối thủ. Đối thủ phải lùi lại, rất khó đánh ra cú tốt.",
        es: "La pelota pasa rozando la red y cae al fondo de su pista. El rival tiene que retroceder y le cuesta devolver un buen golpe.",
        ko: "공이 네트를 스치듯 넘어 상대 코트 깊숙이 떨어져요. 상대는 뒤로 밀려나서 좋은 리턴을 하기 어려워요.",
      },
    },
    landing: { zh: "又快又深", en: "Fast and deep", ja: "速く深く", vi: "Nhanh và sâu", es: "Rápido y profundo", ko: "빠르고 깊게" },
  },
  drop: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it", ja: "使う場面", vi: "Khi nào dùng", es: "Cuándo usarlo", ko: "언제 쓸까" },
      desc: {
        zh: "你在後場、對方已經站在廚房線，最常見的是發球方的第三拍。",
        en: "You are at the back and they are at the kitchen line, most often on the serving team's third shot.",
        ja: "あなたは後方、相手はすでにキッチンラインにいるとき。いちばん多いのはサーブ側のサードショットです。",
        vi: "Bạn ở cuối sân, đối thủ đã đứng ở vạch bếp. Thường gặp nhất là cú thứ ba của bên giao bóng.",
        es: "Estás atrás y el rival ya está en la línea de cocina. Lo más habitual es en el tercer golpe del equipo que saca.",
        ko: "나는 뒤쪽에 있고 상대는 이미 키친 라인에 있을 때. 서브 팀의 세 번째 샷에서 가장 많이 써요.",
      },
    },
    hit: {
      title: { zh: "擊球：輕輕往上抬", en: "The hit: a soft lift", ja: "打ち方：やわらかく持ち上げる", vi: "Cú đánh: nhẹ nhàng nâng bóng lên", es: "El golpe: elevar suave", ko: "치는 법: 부드럽게 띄우기" },
      desc: {
        zh: "跟小球一樣由低往高，但從後場打，揮拍要長一點、慢一點，拍面朝上。",
        en: "Low to high like a dink, but from the back: a longer, slower swing with the face open.",
        ja: "ディンクと同じく下から上へ打ちます。ただし後方から打つので、スイングは少し長く、ゆっくりにして、面を上に向けます。",
        vi: "Giống dink, đánh từ thấp lên cao, nhưng vì đánh từ cuối sân nên vung vợt dài hơn, chậm hơn một chút, mặt vợt ngửa lên.",
        es: "De abajo arriba como un dink, pero desde el fondo: un swing un poco más largo y lento, con la cara de la pala hacia arriba.",
        ko: "딩크처럼 아래에서 위로 치지만, 뒤쪽에서 치니까 스윙은 조금 더 길고 천천히, 패들 면은 위를 향하게 해요.",
      },
    },
    flight: {
      title: {
        zh: "球路：拋物線落進廚房",
        en: "The flight: an arc into the kitchen",
        ja: "軌道：弧を描いてキッチンへ",
        vi: "Đường bóng: vòng cung rơi vào bếp",
        es: "La trayectoria: un arco hacia la cocina",
        ko: "궤적: 포물선을 그리며 키친으로",
      },
      desc: {
        zh: "球在自己這邊最高，過網後往下掉進對方廚房。對方只能往上挑，你趁機往前到廚房線。",
        en: "It peaks on your side and falls into their kitchen. They can only lift it, which gives you time to move up.",
        ja: "ボールは自分側でいちばん高くなり、ネットを越えると相手のキッチンへ落ちます。相手は上に持ち上げるしかなく、その間にあなたはキッチンラインまで前に出ます。",
        vi: "Bóng lên cao nhất ở phần sân bên bạn, qua lưới rồi rơi vào bếp đối thủ. Đối thủ chỉ có thể nâng bóng lên, bạn tranh thủ tiến lên vạch bếp.",
        es: "La pelota alcanza su punto más alto en tu lado y, tras pasar la red, cae en su cocina. Solo pueden levantarla, y tú aprovechas para subir a la línea de cocina.",
        ko: "공이 내 쪽에서 가장 높이 올라갔다가 네트를 넘어 상대 키친으로 떨어져요. 상대는 위로 띄울 수밖에 없고, 그사이 키친 라인까지 올라가요.",
      },
    },
    landing: { zh: "落進廚房", en: "Into the kitchen", ja: "キッチンへ", vi: "Vào bếp", es: "A la cocina", ko: "키친으로" },
  },
  lob: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it", ja: "使う場面", vi: "Khi nào dùng", es: "Cuándo usarlo", ko: "언제 쓸까" },
      desc: {
        zh: "對方貼在網前，後面整片空著。偶爾用一次，讓他措手不及。",
        en: "The opponent is tight on the net with the whole back court empty. Use it now and then to catch them out.",
        ja: "相手がネットにぴったりついていて、後ろががら空きのとき。たまに使って、相手の不意を突きます。",
        vi: "Đối thủ áp sát lưới, cả khoảng sân phía sau bỏ trống. Thỉnh thoảng dùng một lần để bắt họ bất ngờ.",
        es: "El rival está pegado a la red y tiene todo el fondo vacío. Úsalo de vez en cuando para pillarlo desprevenido.",
        ko: "상대가 네트에 바짝 붙어 있고 뒤쪽이 텅 비었을 때. 가끔 한 번씩 써서 허를 찔러요.",
      },
    },
    hit: {
      title: {
        zh: "擊球：拍面朝上往上送",
        en: "The hit: open face, lift",
        ja: "打ち方：面を上に向けて持ち上げる",
        vi: "Cú đánh: ngửa mặt vợt, đưa bóng lên",
        es: "El golpe: cara abierta, hacia arriba",
        ko: "치는 법: 면을 열고 띄우기",
      },
      desc: {
        zh: "準備動作跟小球一樣，讓對方以為你要放小球，最後一刻拍面打開、往上送高。",
        en: "Set up as if for a dink so they read a dink, then open the face at the last moment and lift it high.",
        ja: "構えはディンクと同じにして、相手にディンクだと思わせます。最後の瞬間に面を開き、高く持ち上げます。",
        vi: "Chuẩn bị giống hệt dink để đối thủ tưởng bạn sắp đánh dink, rồi vào giây cuối mở mặt vợt, đưa bóng lên cao.",
        es: "Prepárate igual que para un dink, para que el rival crea que vas a hacer un dink; en el último momento abre la cara y súbela alta.",
        ko: "딩크와 똑같이 준비해서 상대가 딩크라고 생각하게 만들고, 마지막 순간에 면을 열어 높이 띄워요.",
      },
    },
    flight: {
      title: {
        zh: "球路：越過頭頂",
        en: "The flight: over their head",
        ja: "軌道：頭上を越える",
        vi: "Đường bóng: vượt qua đầu",
        es: "La trayectoria: por encima de su cabeza",
        ko: "궤적: 머리 위로 넘기기",
      },
      desc: {
        zh: "球飛過對方頭頂，落在後場，對方只能轉身往回追。不夠高的話會被直接扣殺，要打就打夠高。",
        en: "It sails over them into the back court and they have to turn and chase. Too low and it gets smashed, so commit to the height.",
        ja: "ボールは相手の頭上を越えて後方に落ち、相手は振り返って追いかけるしかありません。高さが足りないとそのままスマッシュされるので、打つなら十分に高く打ちます。",
        vi: "Bóng bay qua đầu đối thủ, rơi về cuối sân, đối thủ chỉ có thể quay người chạy đuổi. Nếu không đủ cao sẽ bị đập bóng ngay, nên đã đánh thì phải đánh đủ cao.",
        es: "La pelota pasa por encima del rival y cae al fondo, y tiene que darse la vuelta y correr tras ella. Si no va lo bastante alta, te la rematan, así que, si lo haces, hazlo bien alto.",
        ko: "공이 상대 머리 위를 넘어 뒤쪽에 떨어지면, 상대는 돌아서서 쫓아갈 수밖에 없어요. 높이가 모자라면 바로 스매시를 맞으니, 칠 거면 확실히 높게 치세요.",
      },
    },
    landing: { zh: "落到後場", en: "Lands deep", ja: "後方に落ちる", vi: "Rơi về cuối sân", es: "Cae al fondo", ko: "뒤쪽 깊숙이 떨어짐" },
  },
  smash: {
    when: {
      title: { zh: "什麼時候用", en: "When to use it", ja: "使う場面", vi: "Khi nào dùng", es: "Cuándo usarlo", ko: "언제 쓸까" },
      desc: {
        zh: "對方回了一顆又高又短的球，飛到你頭頂上。",
        en: "The opponent sends up a high, short ball that comes over your head.",
        ja: "相手が高くて短いボールを返し、あなたの頭上に飛んできたとき。",
        vi: "Đối thủ trả một quả bóng vừa cao vừa ngắn, bay đến trên đầu bạn.",
        es: "El rival devuelve una pelota alta y corta que llega por encima de tu cabeza.",
        ko: "상대가 높고 짧은 공을 보내 내 머리 위로 날아올 때.",
      },
    },
    hit: {
      title: {
        zh: "擊球：在最高點往下壓",
        en: "The hit: down from the top",
        ja: "打ち方：最高点で打ち下ろす",
        vi: "Cú đánh: ép xuống ở điểm cao nhất",
        es: "El golpe: hacia abajo desde lo más alto",
        ko: "치는 법: 가장 높은 곳에서 내려치기",
      },
      desc: {
        zh: "側身、拍子舉高，另一隻手指著球。在頭頂前方最高點擊球，往下壓。",
        en: "Turn sideways, raise the paddle, point at the ball with your other hand, and hit it down at the highest point, in front of your head.",
        ja: "横向きになってパドルを高く上げ、反対の手でボールを指します。頭の前方、いちばん高いところでボールをとらえ、打ち下ろします。",
        vi: "Xoay người sang ngang, giơ vợt lên cao, tay kia chỉ vào bóng. Đánh bóng ở điểm cao nhất phía trước đầu, ép xuống.",
        es: "Ponte de lado, levanta la pala y señala la pelota con la otra mano. Golpéala en el punto más alto, delante de la cabeza, y hacia abajo.",
        ko: "옆으로 서서 패들을 높이 들고, 반대 손으로 공을 가리켜요. 머리 앞쪽 가장 높은 지점에서 공을 맞혀 내려치세요.",
      },
    },
    flight: {
      title: {
        zh: "球路：往下砸",
        en: "The flight: straight down",
        ja: "軌道：真下へたたきつける",
        vi: "Đường bóng: cắm thẳng xuống",
        es: "La trayectoria: directa hacia abajo",
        ko: "궤적: 아래로 내리꽂기",
      },
      desc: {
        zh: "球往下砸進對方場內，對方來不及反應，通常直接得分。",
        en: "It slams down into their court before they can react, usually winning the point.",
        ja: "ボールは相手コートにたたきつけられ、相手は反応が間に合わず、たいていそのまま得点になります。",
        vi: "Bóng cắm mạnh xuống sân đối thủ, đối thủ không kịp phản ứng, thường là ghi điểm luôn.",
        es: "La pelota se estrella en su pista antes de que puedan reaccionar y normalmente gana el punto directamente.",
        ko: "공이 상대 코트에 내리꽂혀 상대가 반응할 틈이 없어요. 대부분 그대로 득점이에요.",
      },
    },
    landing: { zh: "扣殺得分", en: "Smash winner", ja: "スマッシュで得点", vi: "Đập bóng ghi điểm", es: "Remate ganador", ko: "스매시 득점" },
  },
};

export const STROKES_INTRO: Bilingual = {
  zh: "五種最常用的擊球，拆成三步：什麼時候用、怎麼打、球會飛去哪裡。鏡頭會跟著你，想看清楚可以開慢動作。",
  en: "The five shots you will use most, in three steps: when to use it, how to hit it and where it goes. The camera follows you; turn on slow motion to see it clearly.",
  ja: "よく使う5つのショットを、「いつ使うか」「どう打つか」「ボールがどこへ飛ぶか」の3ステップに分けました。カメラがあなたを追いかけます。よく見たいときはスロー再生をオンにしてください。",
  vi: "Năm cú đánh hay dùng nhất, chia thành ba bước: khi nào dùng, đánh thế nào, bóng bay đi đâu. Camera sẽ đi theo bạn, muốn xem rõ thì bật quay chậm.",
  es: "Los cinco golpes que más vas a usar, en tres pasos: cuándo usarlo, cómo pegarle y adónde va la pelota. La cámara te sigue; activa la cámara lenta para verlo con claridad.",
  ko: "가장 많이 쓰는 샷 5가지를 '언제 쓸까', '어떻게 칠까', '공이 어디로 갈까' 3단계로 나눴어요. 카메라가 나를 따라와요. 자세히 보고 싶으면 슬로 모션을 켜 보세요.",
};

/** The points to remember for each stroke, by its demo id. */
export const STROKE_TIPS: Record<string, Bilingual[]> = {
  dink: [
    {
      zh: "站在廚房線，膝蓋彎、重心低。",
      en: "Stand at the kitchen line, knees bent, weight low.",
      ja: "キッチンラインに立ち、ひざを曲げて重心を低くします。",
      vi: "Đứng ở vạch bếp, khuỵu gối, hạ thấp trọng tâm.",
      es: "Colócate en la línea de cocina, con las rodillas flexionadas y el peso bajo.",
      ko: "키친 라인에 서서 무릎을 굽히고 자세를 낮춰요.",
    },
    {
      zh: "用肩膀推，手腕不要甩。",
      en: "Push from the shoulder; keep the wrist out of it.",
      ja: "肩で押し出し、手首は振りません。",
      vi: "Đẩy bằng vai, đừng vẩy cổ tay.",
      es: "Empuja desde el hombro; no muevas la muñeca.",
      ko: "어깨로 밀고, 손목은 쓰지 마세요.",
    },
    {
      zh: "目標是對方廚房，寧可低也不要高。",
      en: "Aim for their kitchen. Low beats high.",
      ja: "狙いは相手のキッチンです。高くなるより、低いほうがいいです。",
      vi: "Nhắm vào bếp đối thủ, thà thấp còn hơn cao.",
      es: "Apunta a su cocina. Mejor baja que alta.",
      ko: "목표는 상대 키친이에요. 높은 것보다 낮은 게 나아요.",
    },
  ],
  drive: [
    {
      zh: "球彈高、你在後場時才用。",
      en: "Use it from the back, on a ball that sits up.",
      ja: "ボールが高く弾み、自分が後方にいるときだけ使います。",
      vi: "Chỉ dùng khi bóng nảy cao và bạn ở cuối sân.",
      es: "Úsalo solo desde el fondo y con una pelota que bota alta.",
      ko: "공이 높이 튀고 내가 뒤쪽에 있을 때만 써요.",
    },
    {
      zh: "重心往前、在身體前方擊球。",
      en: "Move your weight forward and meet the ball in front.",
      ja: "重心を前に移し、体の前でボールをとらえます。",
      vi: "Dồn trọng tâm về trước, đánh bóng ở phía trước người.",
      es: "Pasa el peso hacia delante y golpea delante del cuerpo.",
      ko: "체중을 앞으로 옮기고 몸 앞에서 공을 맞혀요.",
    },
    {
      zh: "打低、打深，讓對方往後退。",
      en: "Keep it low and deep to push them back.",
      ja: "低く深く打って、相手を後ろに下げます。",
      vi: "Đánh thấp, đánh sâu để đẩy đối thủ lùi lại.",
      es: "Bajo y profundo, para hacerlos retroceder.",
      ko: "낮고 깊게 쳐서 상대를 뒤로 밀어내요.",
    },
  ],
  drop: [
    {
      zh: "第三拍最常用，幫自己爭取上網的時間。",
      en: "The classic third shot: it buys you time to move up.",
      ja: "サードショットでいちばんよく使い、前に出る時間を作れます。",
      vi: "Hay dùng nhất ở cú thứ ba, giúp bạn có thời gian lên lưới.",
      es: "El tercer golpe clásico: te da tiempo para subir.",
      ko: "서드 샷의 정석이에요. 앞으로 올라갈 시간을 벌어 줘요.",
    },
    {
      zh: "揮拍慢、拍面朝上，球的最高點在自己這邊。",
      en: "Swing slow with an open face, peaking on your side.",
      ja: "ゆっくり振り、面は上向きに。ボールの頂点が自分側に来るようにします。",
      vi: "Vung vợt chậm, mặt vợt ngửa lên, điểm cao nhất của bóng ở phần sân bên bạn.",
      es: "Swing lento con la cara abierta; la pelota alcanza su punto más alto en tu lado.",
      ko: "천천히 스윙하고 면은 위로, 공의 정점이 내 쪽에 오게 해요.",
    },
    {
      zh: "打完往前走，不要停在中場。",
      en: "Move up after it; do not stop mid-court.",
      ja: "打ったら前に出て、コートの中ほどで止まらないようにします。",
      vi: "Đánh xong thì tiến lên, đừng dừng ở giữa sân.",
      es: "Después, sube; no te quedes en media pista.",
      ko: "치고 나면 앞으로 올라가요. 코트 중간에 멈추지 마세요.",
    },
  ],
  lob: [
    {
      zh: "對方貼網時偶爾用，不要常用。",
      en: "Use it now and then, when they crowd the net.",
      ja: "相手がネットに張りついたときに、たまに使います。多用はしません。",
      vi: "Thỉnh thoảng dùng khi đối thủ áp sát lưới, đừng dùng nhiều.",
      es: "Úsalo de vez en cuando, cuando se pegan a la red; no abuses.",
      ko: "상대가 네트에 바짝 붙었을 때 가끔만 써요. 자주 쓰면 안 돼요.",
    },
    {
      zh: "準備動作跟小球一樣，讓對方猜不到。",
      en: "Disguise it as a dink.",
      ja: "構えをディンクと同じにして、相手に読まれないようにします。",
      vi: "Chuẩn bị giống dink để đối thủ không đoán được.",
      es: "Prepáralo igual que un dink para que no lo vean venir.",
      ko: "딩크처럼 준비해서 상대가 눈치채지 못하게 해요.",
    },
    {
      zh: "一定要夠高、夠深，太低會被扣殺。",
      en: "High and deep, or it gets smashed.",
      ja: "必ず十分に高く、深く打ちます。低いとスマッシュされます。",
      vi: "Phải đủ cao, đủ sâu; thấp quá sẽ bị đập bóng.",
      es: "Siempre alto y profundo; si va bajo, te lo rematan.",
      ko: "반드시 충분히 높고 깊게. 낮으면 스매시를 맞아요.",
    },
  ],
  smash: [
    {
      zh: "只打又高又短的球。",
      en: "Only on a high, short ball.",
      ja: "高くて短いボールのときだけ打ちます。",
      vi: "Chỉ đập những quả bóng vừa cao vừa ngắn.",
      es: "Solo con pelotas altas y cortas.",
      ko: "높고 짧은 공일 때만 쳐요.",
    },
    {
      zh: "側身、另一隻手指著球，在最高點擊球。",
      en: "Turn sideways, point with your free hand, hit at the top.",
      ja: "横向きになり、反対の手でボールを指して、最高点で打ちます。",
      vi: "Xoay người sang ngang, tay kia chỉ vào bóng, đánh ở điểm cao nhất.",
      es: "Ponte de lado, señala la pelota con la otra mano y golpea en lo más alto.",
      ko: "옆으로 서서 반대 손으로 공을 가리키고, 가장 높은 지점에서 쳐요.",
    },
    {
      zh: "往下壓、打向對方腳邊或空檔。",
      en: "Hit down, at their feet or into the gap.",
      ja: "打ち下ろして、相手の足元か空いたスペースを狙います。",
      vi: "Ép bóng xuống, nhắm vào chân đối thủ hoặc khoảng trống.",
      es: "Hacia abajo, a sus pies o al hueco.",
      ko: "내려쳐서 상대 발밑이나 빈 곳을 노려요.",
    },
  ],
};

export const STROKE_DEMOS: Demo[] = [
  { id: "dink", label: { zh: "小球 Dink", en: "Dink", ja: "ディンク", vi: "Dink", es: "Dink", ko: "딩크" }, tone: "ok", build: buildDink },
  { id: "drive", label: { zh: "抽球 Drive", en: "Drive", ja: "ドライブ", vi: "Drive", es: "Drive", ko: "드라이브" }, tone: "ok", build: buildDrive },
  { id: "drop", label: { zh: "放小球 Drop", en: "Drop", ja: "ドロップ", vi: "Drop", es: "Dejada", ko: "드롭샷" }, tone: "ok", build: buildDrop },
  { id: "lob", label: { zh: "挑高球 Lob", en: "Lob", ja: "ロブ", vi: "Lob", es: "Globo", ko: "로브" }, tone: "ok", build: buildLob },
  { id: "smash", label: { zh: "扣殺 Smash", en: "Smash", ja: "スマッシュ", vi: "Đập bóng", es: "Remate", ko: "스매시" }, tone: "ok", build: buildSmash },
];
