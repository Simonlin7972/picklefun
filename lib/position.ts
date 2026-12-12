import { COURT } from "./court";
import { beatEnd, hitKey, sequence, type Demo, type PlayerKey, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, fall, type Segment, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const { halfL, nvz, ballR: r } = COURT;
/** Time to take in where everyone stands before the serve. */
const WIND_UP = 1.6;
/** Where a player waits at the kitchen line, measured from the net. */
const LINE = nvz + 0.45;
/** Just behind the baseline. */
const BACK = halfL + 0.3;

type Text = { title: Bilingual; desc: Bilingual };

const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
/** A player standing at `stand` from time t. */
const still = (t: number, stand: V3): PlayerKey => ({ t, stand });

/**
 * The opening spots, serving from the right-hand court. The near team serves: A serves
 * and B is A's partner. The far team receives: C returns and D is C's partner.
 */
const START = {
  partner: [-1.55, 0, halfL + 0.1] as V3,
  receiver: [-1.55, 0, -BACK] as V3,
  receiverPartner: [1.55, 0, -LINE] as V3,
};

const TEXT = {
  open: {
    title: { zh: "開局站位", en: "Where everyone starts", ja: "開始時のポジション", vi: "Vị trí ban đầu", es: "Dónde empieza cada uno", ko: "시작 위치" },
    desc: {
      zh: "發球方兩人都站在底線後面。接球方：接球員站底線，隊友直接站在廚房線。",
      en: "Both servers stand behind the baseline. On the receiving side, the receiver is at the baseline and the partner is already at the kitchen line.",
      ja: "サーブ側は2人ともベースラインの後ろに立ちます。レシーブ側は、レシーバーがベースライン、パートナーは最初からキッチンラインに立ちます。",
      vi: "Bên giao bóng: cả hai đứng sau vạch cuối sân. Bên đỡ giao bóng: người đỡ giao bóng đứng ở vạch cuối sân, đồng đội đứng luôn ở vạch bếp.",
      es: "Los dos del equipo que saca se colocan detrás de la línea de fondo. En el equipo que resta, el restador está en la línea de fondo y su compañero ya está en la línea de cocina.",
      ko: "서브 팀은 두 사람 모두 베이스라인 뒤에 서요. 리시브 팀은 리시버가 베이스라인에, 파트너는 처음부터 키친 라인에 서요.",
    },
  },
  serve: {
    title: {
      zh: "發球，兩人留在底線",
      en: "Serve, and stay back",
      ja: "サーブ、2人ともベースラインに残る",
      vi: "Giao bóng, cả hai ở lại cuối sân",
      es: "Saque, y los dos se quedan atrás",
      ko: "서브하고 뒤에 머물기",
    },
    desc: {
      zh: "接發球一定會落地彈一次，所以發球方先別往前，站在後面才接得到。",
      en: "The return has to bounce, so the serving team stays back where they can reach it.",
      ja: "リターンは必ず一度バウンドするので、サーブ側はまだ前に出ません。後ろにいれば、そのボールに届きます。",
      vi: "Cú trả giao bóng chắc chắn phải nảy một lần, nên bên giao bóng đừng vội tiến lên. Đứng phía sau mới đỡ được.",
      es: "El resto siempre tiene que botar una vez, así que el equipo que saca todavía no avanza: desde atrás llega a la pelota.",
      ko: "리턴은 반드시 한 번 바운드돼야 하니까, 서브 팀은 아직 앞으로 나가지 않아요. 뒤에 있어야 그 공을 받을 수 있어요.",
    },
  },
  returnUp: {
    title: { zh: "接發球，接球員上網", en: "Return, and move up", ja: "リターン、レシーバーは前へ", vi: "Trả giao bóng, người đỡ lên lưới", es: "Resto, y el restador sube", ko: "리턴하고 앞으로" },
    desc: {
      zh: "接球員把球回得深一點，然後馬上往前跑到廚房線，和隊友站成一排。",
      en: "The receiver hits the return deep, then runs up to the kitchen line to join the partner.",
      ja: "レシーバーはリターンを深く返したら、すぐにキッチンラインまで走り、パートナーと横に並びます。",
      vi: "Người đỡ giao bóng trả bóng thật sâu, rồi chạy ngay lên vạch bếp, đứng ngang hàng với đồng đội.",
      es: "El restador devuelve el resto profundo y enseguida corre hasta la línea de cocina para ponerse al lado de su compañero.",
      ko: "리시버는 리턴을 깊게 보낸 뒤 바로 키친 라인까지 달려가 파트너와 나란히 서요.",
    },
  },
  drop: {
    title: { zh: "第三拍放小球", en: "Third-shot drop", ja: "サードショットドロップ", vi: "Cú drop thứ ba", es: "Tercer golpe de dejada", ko: "서드 샷 드롭" },
    desc: {
      zh: "發球方打一顆輕輕的小球（Drop），落進對方的廚房。對方只能輕輕回，發球方趁這段時間往前走。",
      en: "The serving team plays a soft drop that lands in the other kitchen. It can only be answered softly, which gives them time to move up.",
      ja: "サーブ側がやわらかいドロップを打ち、相手のキッチンに落とします。相手はやさしく返すしかないので、その間にサーブ側は前に出ます。",
      vi: "Bên giao bóng đánh một cú drop nhẹ, rơi vào bếp bên kia. Đối thủ chỉ có thể trả nhẹ lại, bên giao bóng tranh thủ lúc đó tiến lên.",
      es: "El equipo que saca juega una dejada suave que cae en la cocina rival. El rival solo puede devolverla suave, y el equipo que saca aprovecha ese tiempo para avanzar.",
      ko: "서브 팀이 부드러운 드롭샷을 쳐서 상대 키친에 떨어뜨려요. 상대는 부드럽게 받아넘길 수밖에 없어서, 그 사이에 서브 팀이 앞으로 나가요.",
    },
  },
  allUp: {
    title: { zh: "四個人都到廚房線", en: "All four at the kitchen line", ja: "4人ともキッチンラインへ", vi: "Cả bốn người ở vạch bếp", es: "Los cuatro en la línea de cocina", ko: "네 명 모두 키친 라인으로" },
    desc: {
      zh: "雙方都站在廚房線，接下來是網前的小球對打（Dink）。誰先站到網前，誰就佔上風。",
      en: "Both teams are at the kitchen line, and the dinking starts. Whoever gets to the net first has the upper hand.",
      ja: "両チームともキッチンラインに立ち、ここからはネット際のディンクの打ち合いです。先にネット前に立ったほうが有利になります。",
      vi: "Cả hai đội đều đứng ở vạch bếp, tiếp theo là màn đánh dink qua lại sát lưới. Đội nào lên lưới trước thì chiếm ưu thế.",
      es: "Los dos equipos están en la línea de cocina y empieza el intercambio de dinks junto a la red. Quien llega primero a la red tiene ventaja.",
      ko: "두 팀 모두 키친 라인에 서고, 이제 네트 앞 딩크 싸움이 시작돼요. 먼저 네트 앞을 차지한 쪽이 유리해요.",
    },
  },
  rush: {
    title: { zh: "發球後衝上網", en: "Rushing in after the serve", ja: "サーブ後にネットへ突進", vi: "Lao lên lưới sau khi giao bóng", es: "Subir corriendo tras el saque", ko: "서브 후 네트로 돌진" },
    desc: {
      zh: "發球員和隊友一發完球就往前跑。",
      en: "The server and partner run forward straight after the serve.",
      ja: "サーバーとパートナーが、サーブを打ったらすぐに前へ走り出します。",
      vi: "Người giao bóng và đồng đội vừa giao bóng xong đã chạy lên phía trước.",
      es: "El sacador y su compañero corren hacia delante nada más sacar.",
      ko: "서버와 파트너가 서브하자마자 앞으로 뛰어나가요.",
    },
  },
  feet: {
    title: { zh: "球彈在腳邊", en: "A bounce at their feet", ja: "足元でバウンド", vi: "Bóng nảy ngay chân", es: "Un bote a sus pies", ko: "발밑에서 바운드" },
    desc: {
      zh: "接發球一定要讓它落地，結果剛好彈在跑到一半的發球員腳邊。",
      en: "The return must be allowed to bounce, and it bounces right at the feet of the server, still on the move.",
      ja: "リターンは必ずバウンドさせなければなりません。そのボールが、走っている途中のサーバーのちょうど足元で弾みます。",
      vi: "Cú trả giao bóng bắt buộc phải để nảy, và nó nảy đúng ngay chân người giao bóng đang chạy dở.",
      es: "Hay que dejar botar el resto, y bota justo a los pies del sacador, que todavía está corriendo.",
      ko: "리턴은 반드시 바운드시켜야 하는데, 그 공이 달려 들어오던 서버의 발밑에서 딱 튀어 올라요.",
    },
  },
  rushNet: {
    title: { zh: "掛網", en: "Into the net", ja: "ネットにかかる", vi: "Vào lưới", es: "A la red", ko: "네트에 걸림" },
    desc: {
      zh: "邊跑邊打腳邊的球很難控制，這球打進網。發球後先留在底線，第三拍之後再上網。",
      en: "A ball at your feet on the run is hard to control, and this one goes into the net. Stay back after serving, and move up after the third shot.",
      ja: "走りながら足元のボールを打つのはコントロールが難しく、このボールはネットにかかります。サーブ後はベースラインに残り、サードショットの後に前へ出ましょう。",
      vi: "Vừa chạy vừa đánh bóng sát chân rất khó kiểm soát, và cú này vào lưới. Sau khi giao bóng hãy ở lại vạch cuối sân, sau cú thứ ba mới lên lưới.",
      es: "Una pelota a los pies mientras corres es difícil de controlar, y esta va a la red. Después de sacar, quédate en la línea de fondo y sube después del tercer golpe.",
      ko: "달리면서 발밑의 공을 치면 컨트롤이 어려워서, 이 공은 네트에 걸려요. 서브 후에는 베이스라인에 남고, 서드 샷 이후에 앞으로 나가세요.",
    },
  },
  stay: {
    title: {
      zh: "接完球留在底線",
      en: "Staying back after the return",
      ja: "リターン後もベースラインに残る",
      vi: "Trả bóng xong vẫn ở cuối sân",
      es: "Quedarse atrás tras el resto",
      ko: "리턴 후 베이스라인에 머물기",
    },
    desc: {
      zh: "接球員回完球沒有往前，一直待在底線。",
      en: "The receiver hits the return and stays at the baseline.",
      ja: "レシーバーはリターンを返した後も前に出ず、ずっとベースラインにいます。",
      vi: "Người đỡ giao bóng trả bóng xong không tiến lên, cứ ở mãi vạch cuối sân.",
      es: "El restador devuelve el resto y no avanza: se queda en la línea de fondo.",
      ko: "리시버가 리턴한 뒤 앞으로 나가지 않고 계속 베이스라인에 있어요.",
    },
  },
  drive: {
    title: { zh: "第三拍打到腳邊", en: "A third shot at the feet", ja: "サードショットが足元へ", vi: "Cú thứ ba vào chân", es: "Un tercer golpe a los pies", ko: "발밑을 노린 서드 샷" },
    desc: {
      zh: "發球方把第三拍打得又深又低，落在底線的接球員腳邊，然後趁機往前。",
      en: "The serving team drives the third shot deep and low at the receiver's feet, then moves up.",
      ja: "サーブ側はサードショットを深く低く打ってベースラインにいるレシーバーの足元に落とし、その間に前へ出ます。",
      vi: "Bên giao bóng đánh cú thứ ba vừa sâu vừa thấp, rơi ngay chân người đỡ giao bóng đang ở vạch cuối sân, rồi tranh thủ tiến lên.",
      es: "El equipo que saca juega el tercer golpe profundo y bajo, a los pies del restador en la línea de fondo, y aprovecha para avanzar.",
      ko: "서브 팀은 서드 샷을 깊고 낮게 쳐서 베이스라인에 있는 리시버의 발밑에 떨어뜨리고, 그 틈에 앞으로 나가요.",
    },
  },
  pop: {
    title: { zh: "只能挑高", en: "Forced to pop it up", ja: "浮かせるしかない", vi: "Chỉ có thể đánh bổng", es: "Obligado a levantarla", ko: "공을 띄울 수밖에" },
    desc: {
      zh: "腳邊的球很難壓低，只能回出一顆高球。",
      en: "A ball at the feet is hard to keep low, so it comes back high.",
      ja: "足元のボールは低く抑えるのが難しく、高いボールで返すしかありません。",
      vi: "Bóng sát chân rất khó ép thấp, nên chỉ trả lại được một quả bóng cao.",
      es: "Una pelota a los pies es difícil de mantener baja, así que solo sale una devolución alta.",
      ko: "발밑의 공은 낮게 깔기 어려워서 높은 공으로 넘길 수밖에 없어요.",
    },
  },
  smashed: {
    title: { zh: "被扣殺", en: "Smashed away", ja: "スマッシュされる", vi: "Bị đập bóng", es: "Rematada", ko: "스매시로 실점" },
    desc: {
      zh: "對方在網前扣殺得分。接發球後要馬上上網，跟隊友站在一起。",
      en: "The other team smashes it from the net. After returning, move up to join your partner.",
      ja: "相手がネット前からスマッシュを決めます。リターンの後はすぐに前へ出て、パートナーと並びましょう。",
      vi: "Đối thủ đập bóng ở sát lưới ghi điểm. Trả giao bóng xong phải lên lưới ngay, đứng cùng đồng đội.",
      es: "El rival remata desde la red y gana el punto. Después del resto, sube enseguida y ponte junto a tu compañero.",
      ko: "상대가 네트 앞에서 스매시로 득점해요. 리턴 후에는 바로 앞으로 나가 파트너와 나란히 서세요.",
    },
  },
} satisfies Record<string, Text>;

export const POSITION_INTRO: Bilingual = {
  zh: "雙打四個人一開始站哪裡、什麼時候往前。目標是讓自己這邊兩個人都站到廚房線。",
  en: "Where the four players start in doubles, and when to move up. The aim is to get both of you to the kitchen line.",
  ja: "ダブルスで4人が最初にどこに立ち、いつ前に出るか。目標は、自分たちの2人ともキッチンラインに立つことです。",
  vi: "Trong đánh đôi, bốn người đứng ở đâu lúc đầu và khi nào tiến lên. Mục tiêu là đưa cả hai người bên mình lên vạch bếp.",
  es: "Dónde se colocan los cuatro jugadores al empezar en dobles y cuándo avanzar. El objetivo es que los dos de tu equipo lleguen a la línea de cocina.",
  ko: "복식에서 네 명이 처음에 어디에 서고, 언제 앞으로 나가는지 알아봐요. 목표는 우리 팀 두 사람 모두 키친 라인에 서는 거예요.",
};

export const POSITION_RULES: Bilingual[] = [
  {
    zh: "發球方：兩人都站在底線後面，因為接發球一定會落地。",
    en: "Serving team: both behind the baseline, because the return must bounce.",
    ja: "サーブ側：リターンは必ずバウンドするので、2人ともベースラインの後ろに立ちます。",
    vi: "Bên giao bóng: cả hai đứng sau vạch cuối sân, vì cú trả giao bóng chắc chắn sẽ nảy.",
    es: "Equipo que saca: los dos detrás de la línea de fondo, porque el resto siempre bota.",
    ko: "서브 팀: 리턴은 반드시 바운드되니까 두 사람 모두 베이스라인 뒤에 서요.",
  },
  {
    zh: "接球方：接球員站底線，隊友直接站在廚房線。",
    en: "Receiving team: the receiver at the baseline, the partner at the kitchen line.",
    ja: "レシーブ側：レシーバーはベースライン、パートナーは最初からキッチンラインに立ちます。",
    vi: "Bên đỡ giao bóng: người đỡ giao bóng đứng ở vạch cuối sân, đồng đội đứng luôn ở vạch bếp.",
    es: "Equipo que resta: el restador en la línea de fondo, el compañero directamente en la línea de cocina.",
    ko: "리시브 팀: 리시버는 베이스라인에, 파트너는 처음부터 키친 라인에 서요.",
  },
  {
    zh: "接球員回完球馬上往前，和隊友並排。",
    en: "The receiver moves up straight after the return.",
    ja: "レシーバーはリターンを返したらすぐに前へ出て、パートナーと並びます。",
    vi: "Người đỡ giao bóng trả bóng xong thì tiến lên ngay, đứng ngang hàng với đồng đội.",
    es: "El restador avanza nada más devolver y se pone al lado de su compañero.",
    ko: "리시버는 리턴하자마자 앞으로 나가 파트너와 나란히 서요.",
  },
  {
    zh: "發球方用第三拍小球（Drop）爭取時間，再一起上網。",
    en: "The serving team buys time with a third-shot drop, then moves up together.",
    ja: "サーブ側はサードショットドロップで時間を作り、2人そろって前に出ます。",
    vi: "Bên giao bóng dùng cú drop thứ ba để câu thời gian, rồi cùng nhau lên lưới.",
    es: "El equipo que saca gana tiempo con un tercer golpe de dejada y luego sube junto.",
    ko: "서브 팀은 서드 샷 드롭으로 시간을 벌고, 두 사람이 함께 앞으로 나가요.",
  },
  {
    zh: "底線和廚房線中間最容易被打腳邊，不要停在那裡。",
    en: "Between the baseline and the kitchen line, balls land at your feet. Do not stop there.",
    ja: "ベースラインとキッチンラインの間は、いちばん足元を狙われやすい場所です。そこで止まらないようにしましょう。",
    vi: "Khoảng giữa vạch cuối sân và vạch bếp là chỗ dễ bị đánh vào chân nhất. Đừng dừng lại ở đó.",
    es: "Entre la línea de fondo y la línea de cocina es donde más fácil te tiran a los pies. No te quedes ahí.",
    ko: "베이스라인과 키친 라인 사이는 발밑을 공격당하기 가장 쉬운 곳이에요. 거기서 멈추지 마세요.",
  },
];

/** The serve and where it bounces, the same in every example. */
function serveShot() {
  const c1: V3 = [1.6, 0.74, BACK];
  const serve = arc(c1, [-1.5, r, -4.6], 2.4);
  const up1 = bounce(serve, 0.55, 0.5, 0.45);
  return { c1, serve, up1, c2: endOf(up1) };
}

function finish(segs: Segment[]) {
  const beats = sequence(WIND_UP, segs);
  return { beats, duration: beatEnd(beats[beats.length - 1]) + 0.4 };
}

const BASE = { pathColor: "#ffffff", fullPath: false } satisfies Partial<Rally>;

/** The serving team stays back, the receiver moves up, a drop lets the servers follow. */
function buildCorrect(): Rally {
  const { c1, serve, up1, c2 } = serveShot();
  const land2: V3 = [0.9, r, 5.3];
  const ret = arc(c2, land2, 2.8);
  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  const dropLand: V3 = [-0.5, r, -1.3];
  const drop = arc(c3, dropLand, 2.1);
  const up3 = bounce(drop, 0.45, 0.5, 0.4);
  const c4 = endOf(up3);
  const dink = arc(c4, [0.7, r, 1.2], 1.25);
  const up4 = bounce(dink, 0.45, 0.5, 0.4);
  const c5 = endOf(up4);
  const dink2 = arc(c5, [-0.9, r, -1.1], 1.25);
  const up5 = bounce(dink2, 0.45, 0.5, 0.5);

  const tServe = WIND_UP;
  const tReturn = tServe + serve.duration + up1.duration;
  const tThird = tReturn + ret.duration + up2.duration;
  const tFourth = tThird + drop.duration + up3.duration;
  const tFifth = tFourth + dink.duration + up4.duration;
  const { beats, duration } = finish([serve, up1, ret, up2, drop, up3, dink, up4, dink2, up5]);

  return {
    ...BASE,
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tServe, TEXT.open),
      step(tServe, tReturn, TEXT.serve),
      step(tReturn, tThird, TEXT.returnUp),
      step(tThird, tFourth, TEXT.drop),
      step(tFourth, duration, TEXT.allUp, "ok"),
    ],
    markers: [{ step: 3, pos: [dropLand[0], 0, dropLand[2]], kind: "bounce", label: {
      zh: "落進廚房",
      en: "Lands in the kitchen",
      ja: "キッチンに落ちる",
      vi: "Rơi vào bếp",
      es: "Cae en la cocina",
      ko: "키친에 떨어짐",
    } }],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3), hitKey("near", tFifth, c5, "dink")],
      far: [
        still(0, START.receiver),
        hitKey("far", tReturn, c2),
        still(Math.min(tReturn + 1.9, tFourth - 0.4), [-1.3, 0, -LINE]),
        hitKey("far", tFourth, c4, "dink"),
      ],
    },
    partners: {
      near: [still(0, START.partner), still(tThird, START.partner), still(tThird + 2.2, [-1.4, 0, LINE])],
      far: [still(0, START.receiverPartner)],
    },
  };
}

/** The serving team charges in and the return bounces at their feet. */
function buildRush(): Rally {
  const { c1, serve, up1, c2 } = serveShot();
  const land2: V3 = [1.2, r, 3.7];
  const ret = arc(c2, land2, 2.6);
  // It skids low off the bounce, right where the server is arriving.
  const up2 = bounce(ret, 0.45, 0.5, 0.2);
  const c3 = endOf(up2);
  const onNet: V3 = [0.7, 0.55, 0.04];
  const shot = arc(c3, onNet, 0.95);
  const drop = fall(onNet, [shot.v0[0] * 0.1, 0, 0.6]);

  const tServe = WIND_UP;
  const tReturn = tServe + serve.duration + up1.duration;
  const tLand2 = tReturn + ret.duration;
  const tHit = tLand2 + up2.duration;
  const { beats, duration } = finish([serve, up1, ret, up2, shot, drop]);

  return {
    ...BASE,
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tServe, TEXT.open),
      // The landing is over in a blink, so its step starts as the ball comes down.
      step(tServe, tLand2 - 0.5, TEXT.rush),
      step(tLand2 - 0.5, tHit, TEXT.feet),
      step(tHit, duration, TEXT.rushNet, "fault"),
    ],
    markers: [
      { step: 2, pos: [land2[0], 0, land2[2]], kind: "bounce", label: { zh: "腳邊", en: "At the feet", ja: "足元", vi: "Ngay chân", es: "A los pies", ko: "발밑" } },
      { step: 3, pos: [onNet[0], 0, 0.35], kind: "fault", label: TEXT.rushNet.title },
    ],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tHit, c3, "dink")],
      far: [still(0, START.receiver), hitKey("far", tReturn, c2), still(tReturn + 1.9, [-1.3, 0, -LINE])],
    },
    partners: {
      near: [still(0, START.partner), still(tServe + 0.2, START.partner), still(tLand2, [-1.4, 0, 3.8])],
      far: [still(0, START.receiverPartner)],
    },
  };
}

/** The receiver stays at the baseline: a drive at the feet, a pop-up, a smash. */
function buildStayBack(): Rally {
  const { c1, serve, up1, c2 } = serveShot();
  const land2: V3 = [0.9, r, 5.3];
  const ret = arc(c2, land2, 2.8);
  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  const driveLand: V3 = [-1.3, r, -(halfL - 0.7)];
  const drive = arc(c3, driveLand, 1.3);
  const up3 = bounce(drive, 0.5, 0.5, 0.18);
  const c4 = endOf(up3);
  const c5: V3 = [-1.1, 2.3, 3.1];
  const pop = arc(c4, c5, 3.8);
  const smashLand: V3 = [0.5, r, -3.6];
  const smash = arc(c5, smashLand, 0);
  const away = bounce(smash, 0.5, 0.5, 0.6);

  const tServe = WIND_UP;
  const tReturn = tServe + serve.duration + up1.duration;
  const tThird = tReturn + ret.duration + up2.duration;
  const tPop = tThird + drive.duration + up3.duration;
  const tSmash = tPop + pop.duration;
  const { beats, duration } = finish([serve, up1, ret, up2, drive, up3, pop, smash, away]);

  return {
    ...BASE,
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tServe, TEXT.open),
      step(tServe, tReturn, TEXT.serve),
      step(tReturn, tThird, TEXT.stay),
      step(tThird, tPop, TEXT.drive),
      step(tPop, tSmash, TEXT.pop),
      step(tSmash, duration, TEXT.smashed, "fault"),
    ],
    markers: [
      { step: 3, pos: [driveLand[0], 0, driveLand[2]], kind: "bounce", label: { zh: "腳邊", en: "At the feet", ja: "足元", vi: "Ngay chân", es: "A los pies", ko: "발밑" } },
      { step: 5, pos: [smashLand[0], 0, smashLand[2]], kind: "fault", label: {
        zh: "扣殺得分",
        en: "Smash winner",
        ja: "スマッシュで得点",
        vi: "Đập bóng ghi điểm",
        es: "Remate ganador",
        ko: "스매시 득점",
      } },
    ],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3, "drive"), still(tThird + 2, [1.3, 0, LINE])],
      far: [still(0, START.receiver), hitKey("far", tReturn, c2), still(tReturn + 1, [-1.4, 0, -BACK]), hitKey("far", tPop, c4, "dink")],
    },
    partners: {
      near: [still(0, START.partner), still(tThird, START.partner), hitKey("near", tSmash, c5, "smash")],
      far: [still(0, START.receiverPartner)],
    },
  };
}

export const POSITION_DEMOS: Demo[] = [
  { id: "correct", label: {
    zh: "正確站位：第三拍後全員上網",
    en: "Right: all up after the third shot",
    ja: "正しい位置：サードショット後に全員前へ",
    vi: "Đúng: cả bốn lên lưới sau cú thứ ba",
    es: "Bien: todos arriba tras el tercer golpe",
    ko: "올바른 위치: 서드 샷 후 모두 앞으로",
  }, tone: "ok", build: buildCorrect },
  { id: "rush", label: {
    zh: "站錯：發球後衝上網",
    en: "Wrong: rushing in after serving",
    ja: "間違い：サーブ後にネットへ突進",
    vi: "Sai: lao lên lưới sau khi giao bóng",
    es: "Mal: subir corriendo tras sacar",
    ko: "잘못된 위치: 서브 후 돌진",
  }, tone: "fault", build: buildRush },
  { id: "stayBack", label: {
    zh: "站錯：接發球後留在底線",
    en: "Wrong: receiver stays back",
    ja: "間違い：リターン後もベースラインに残る",
    vi: "Sai: trả giao bóng xong vẫn ở cuối sân",
    es: "Mal: el restador se queda atrás",
    ko: "잘못된 위치: 리시버가 뒤에 남음",
  }, tone: "fault", build: buildStayBack },
];
