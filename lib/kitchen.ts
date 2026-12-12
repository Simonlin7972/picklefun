import { COURT } from "./court";
import { beatEnd, hitKey, sequence, YOU_AND_OPPONENT, type Demo, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const r = COURT.ballR;
const { nvz } = COURT;
const WIND_UP = 0.5;

type Text = { title: Bilingual; desc: Bilingual };
const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
const feet = (stand: V3): V3 => [stand[0], 0, stand[2]];

export const KITCHEN_INTRO: Bilingual = {
  zh: "廚房是球網兩側各 2.13 公尺的區域。規則只有一條：碰到廚房（包含廚房線）的時候，不能截擊。",
  en: "The kitchen is the 7 ft zone on each side of the net. It has one rule: you may not volley while touching it, and the kitchen line counts as part of it.",
  ja: "キッチンは、ネットの両側それぞれ2.13 mのエリアです。ルールはひとつだけです。キッチン（キッチンラインを含む）に触れているときは、ボレーできません。",
  vi: "Bếp là khu vực rộng 2.13 m ở mỗi bên lưới. Chỉ có một luật: khi đang chạm vào bếp (kể cả vạch bếp), bạn không được vô-lê.",
  es: "La cocina es la zona de 2.13 m a cada lado de la red. Tiene una sola regla: mientras la estés tocando (línea de cocina incluida), no puedes volear.",
  ko: "키친(논발리존)은 네트 양쪽으로 각각 2.13m인 구역이에요. 규칙은 하나뿐이에요. 키친(키친 라인 포함)에 닿아 있을 때는 발리를 할 수 없어요.",
};

export const KITCHEN_RULES: Bilingual[] = [
  {
    zh: "截擊（Volley）是指球落地前直接打。",
    en: "A volley is a ball hit out of the air, before it bounces.",
    ja: "ボレーとは、ボールがバウンドする前に直接打つことです。",
    vi: "Vô-lê là đánh bóng trực tiếp trước khi bóng chạm đất.",
    es: "Una volea es golpear la pelota antes de que bote.",
    ko: "발리는 공이 바운드되기 전에 바로 치는 거예요.",
  },
  {
    zh: "廚房線算廚房的一部分，踩線截擊也犯規。",
    en: "The kitchen line is part of the kitchen, so volleying with a foot on the line is a fault.",
    ja: "キッチンラインはキッチンの一部なので、ラインを踏んでボレーするのもフォルトです。",
    vi: "Vạch bếp là một phần của bếp, nên giẫm vạch mà vô-lê cũng là lỗi.",
    es: "La línea de cocina forma parte de la cocina, así que volear pisando la línea también es falta.",
    ko: "키친 라인도 키친의 일부라서, 라인을 밟고 발리해도 폴트예요.",
  },
  {
    zh: "截擊後被慣性帶進廚房也犯規，就算球已經死了也一樣。",
    en: "It is also a fault if your momentum carries you into the kitchen after a volley, even once the ball is dead.",
    ja: "ボレーの後、勢いでキッチンに入ってしまうのもフォルトです。ボールがすでにデッドになっていても同じです。",
    vi: "Vô-lê xong mà bị quán tính kéo vào bếp cũng là lỗi, kể cả khi bóng đã chết.",
    es: "También es falta si la inercia te lleva a la cocina después de volear, aunque la pelota ya esté muerta.",
    ko: "발리한 뒤 그 기세로 키친에 들어가도 폴트예요. 공이 이미 데드가 된 뒤라도 마찬가지예요.",
  },
  {
    zh: "球拍、帽子、任何身上的東西掉進廚房，也算碰到。",
    en: "Your paddle, hat or anything else you carry counts too if it lands in the kitchen.",
    ja: "パドルや帽子など、身につけているものがキッチンに落ちても、触れたことになります。",
    vi: "Vợt, mũ hay bất cứ thứ gì trên người rơi vào bếp cũng tính là chạm.",
    es: "Si la pala, la gorra o cualquier cosa que lleves cae en la cocina, también cuenta como tocarla.",
    ko: "패들, 모자 등 몸에 지닌 물건이 키친에 떨어져도 닿은 것으로 봐요.",
  },
  {
    zh: "球落地之後，隨時可以進廚房打。",
    en: "Once the ball has bounced, you may step in and hit it.",
    ja: "ボールがバウンドした後なら、いつでもキッチンに入って打てます。",
    vi: "Sau khi bóng đã nảy, bạn có thể vào bếp đánh bất cứ lúc nào.",
    es: "Cuando la pelota ya ha botado, puedes entrar en la cocina a golpearla cuando quieras.",
    ko: "공이 바운드된 뒤라면 언제든 키친에 들어가서 칠 수 있어요.",
  },
  {
    zh: "沒在截擊時，可以隨意站在廚房裡。要截擊之前，雙腳要先回到線後。",
    en: "When you are not volleying you may stand in the kitchen freely. Before you volley, both feet must be back behind the line.",
    ja: "ボレーをしていないときは、キッチンの中に自由に立てます。ボレーする前に、両足をラインの後ろに戻しましょう。",
    vi: "Khi không vô-lê, bạn có thể đứng trong bếp thoải mái. Trước khi vô-lê, cả hai chân phải lùi về sau vạch.",
    es: "Si no estás voleando, puedes quedarte dentro de la cocina sin problema. Antes de volear, los dos pies tienen que volver detrás de la línea.",
    ko: "발리하지 않을 때는 키친 안에 자유롭게 서 있어도 돼요. 발리하기 전에는 두 발을 먼저 라인 뒤로 돌려놓아야 해요.",
  },
];

const FEED: Text = {
  title: { zh: "對手擊球", en: "Opponent hits", ja: "相手が打つ", vi: "Đối thủ đánh", es: "El rival golpea", ko: "상대의 타구" },
  desc: {
    zh: "球直接飛向你，還沒落地。",
    en: "The ball comes straight at you and has not bounced.",
    ja: "ボールがバウンドせずに、まっすぐあなたに飛んできます。",
    vi: "Bóng bay thẳng về phía bạn, chưa chạm đất.",
    es: "La pelota viene directa hacia ti y todavía no ha botado.",
    ko: "공이 바운드 없이 나에게 곧장 날아와요.",
  },
};

/** The opponent's shot from mid-court, the same in every volley example. */
const feedFrom: V3 = [-0.5, 0.9, -5.5];

/** A volley by the near player with the ball met at `contactZ`, and what the feet do afterwards. */
function volleyDemo(contactZ: number, verdict: Text, tone: "ok" | "fault", momentum?: Text): Rally {
  const contact: V3 = [0.6, 1.1, contactZ];
  const feed = arc(feedFrom, contact, 1.6);
  const volley = arc(contact, [-1.5, r, -4.5], 1.5);
  const out = bounce(volley, 0.5, 0.5);
  const beats = sequence(WIND_UP, [feed, volley, out]);
  const tVolley = beats[1].t0;
  const duration = beatEnd(beats[2]) + 0.4;
  const hit = hitKey("near", tVolley, contact);
  // In the momentum example the player's follow-through carries them over the line.
  const tStep = tVolley + 0.55;
  const carried: V3 = [hit.stand[0], 0, nvz - 0.75];
  return {
    beats,
    duration,
    hold: feedFrom,
    steps: momentum
      ? [step(0, tVolley, FEED), step(tVolley, tStep, verdict), step(tStep, duration, momentum, "fault")]
      : [step(0, tVolley, FEED), step(tVolley, duration, verdict, tone)],
    markers: momentum
      ? [{ step: 2, pos: carried, kind: "fault", label: momentum.title }]
      : [{ step: 1, pos: feet(hit.stand), kind: tone, label: verdict.title }],
    players: {
      near: momentum ? [hit, { t: tVolley + 0.75, stand: carried }] : [hit],
      far: [hitKey("far", WIND_UP, feedFrom)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A soft ball that bounces in the kitchen: the player steps in, hits it, and steps back out. */
function bouncedDemo(): Rally {
  const from: V3 = [-0.3, 0.7, -2.5];
  const land: V3 = [0.5, r, 0.7];
  const dink = arc(from, land, 1.25);
  const up = bounce(dink, 0.7, 0.5, 0.33);
  const contact = endOf(up);
  const reply = arc(contact, [-0.4, r, -1.0], 1.2);
  const out = bounce(reply, 0.6, 0.5);
  const beats = sequence(WIND_UP, [dink, up, reply, out]);
  const [tDink, tLand, tHit] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[3]) + 0.9;
  const ready: V3 = [0.4, 0, nvz + 0.45];
  const hit = hitKey("near", tHit, contact);
  const tBack = tHit + 0.5;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand, {
        title: { zh: "對手放小球", en: "Opponent plays it short", ja: "相手がドロップ", vi: "Đối thủ đánh drop", es: "El rival hace una dejada", ko: "상대의 짧은 공" },
        desc: {
          zh: "球輕輕過網，落進你的廚房。",
          en: "The ball drops softly over the net into your kitchen.",
          ja: "ボールがふわりとネットを越えて、あなたのキッチンに落ちます。",
          vi: "Bóng nhẹ nhàng qua lưới, rơi vào bếp của bạn.",
          es: "La pelota pasa suave por encima de la red y cae en tu cocina.",
          ko: "공이 살짝 네트를 넘어 내 키친에 떨어져요.",
        },
      }),
      step(tLand, tHit, {
        title: { zh: "球在廚房落地", en: "The ball bounces in the kitchen", ja: "キッチンでバウンド", vi: "Bóng nảy trong bếp", es: "La pelota bota en la cocina", ko: "키친에서 바운드" },
        desc: {
          zh: "球一落地，你就可以進廚房。",
          en: "As soon as it bounces, you may step in.",
          ja: "ボールがバウンドしたら、すぐにキッチンに入ってかまいません。",
          vi: "Bóng vừa chạm đất là bạn có thể vào bếp.",
          es: "En cuanto bota, puedes entrar en la cocina.",
          ko: "공이 바운드되면 바로 키친에 들어가도 돼요.",
        },
      }),
      step(
        tHit,
        tBack,
        {
          title: { zh: "進廚房打，合法", en: "Step in and hit: legal", ja: "キッチンに入って打つ：OK", vi: "Vào bếp đánh: hợp lệ", es: "Entrar y golpear: válido", ko: "키친에 들어가서 치기: 정상" },
          desc: {
            zh: "這不是截擊，所以站在廚房裡打完全沒問題。",
            en: "This is not a volley, so hitting it from inside the kitchen is fine.",
            ja: "これはボレーではないので、キッチンの中に立って打っても問題ありません。",
            vi: "Đây không phải vô-lê, nên đứng trong bếp đánh hoàn toàn không sao.",
            es: "Esto no es una volea, así que golpear desde dentro de la cocina está permitido.",
            ko: "발리가 아니니까 키친 안에 서서 쳐도 전혀 문제없어요.",
          },
        },
        "ok",
      ),
      step(
        tBack,
        duration,
        {
          title: { zh: "退回線後", en: "Step back out", ja: "ラインの後ろへ戻る", vi: "Lùi về sau vạch", es: "Vuelve detrás de la línea", ko: "라인 뒤로 물러나기" },
          desc: {
            zh: "打完馬上退出廚房。留在裡面的話，下一球就不能截擊。",
            en: "Get back behind the line right away. If you stay in, you cannot volley the next ball.",
            ja: "打ったらすぐキッチンから出ましょう。中に残っていると、次の球をボレーできません。",
            vi: "Đánh xong hãy ra khỏi bếp ngay. Nếu còn ở trong, bạn không được vô-lê quả tiếp theo.",
            es: "Sal de la cocina justo después de golpear. Si te quedas dentro, no puedes volear la siguiente.",
            ko: "치고 나면 바로 키친에서 나오세요. 안에 남아 있으면 다음 공을 발리할 수 없어요.",
          },
        },
        "ok",
      ),
    ],
    markers: [
      { step: 1, pos: [land[0], 0, land[2]], kind: "bounce", label: { zh: "落地", en: "Bounce", ja: "バウンド", vi: "Nảy", es: "Bote", ko: "바운드" } },
      { step: 2, pos: feet(hit.stand), kind: "ok", label: { zh: "合法", en: "Legal", ja: "OK", vi: "Hợp lệ", es: "Válido", ko: "정상" } },
    ],
    players: {
      near: [{ t: tDink, stand: ready }, hit, { t: tHit + 1.1, stand: ready }],
      far: [hitKey("far", tDink, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

export const KITCHEN_DEMOS: Demo[] = [
  {
    id: "behind",
    label: { zh: "線後截擊", en: "Volley behind the line", ja: "ラインの後ろでボレー", vi: "Vô-lê sau vạch", es: "Volea tras la línea", ko: "라인 뒤에서 발리" },
    tone: "ok",
    build: () =>
      volleyDemo(
        1.75,
        {
          title: {
            zh: "線後截擊，合法",
            en: "Volley from behind the line: legal",
            ja: "ラインの後ろでボレー：OK",
            vi: "Vô-lê sau vạch: hợp lệ",
            es: "Volea tras la línea: válida",
            ko: "라인 뒤에서 발리: 정상",
          },
          desc: {
            zh: "雙腳都在廚房線後面，可以截擊。球拍伸到廚房上空沒關係，重點是腳。",
            en: "Both feet are behind the kitchen line, so the volley is legal. Reaching over the kitchen with your paddle is fine: it is your feet that matter.",
            ja: "両足がキッチンラインの後ろにあるので、ボレーできます。パドルがキッチンの上に出ても問題ありません。大事なのは足です。",
            vi: "Cả hai chân đều ở sau vạch bếp nên được vô-lê. Vợt vươn ra phía trên bếp cũng không sao, quan trọng là chân.",
            es: "Tienes los dos pies detrás de la línea de cocina, así que puedes volear. Que la pala pase por encima de la cocina no importa: lo que cuenta son los pies.",
            ko: "두 발이 모두 키친 라인 뒤에 있으니 발리할 수 있어요. 패들이 키친 위로 넘어가도 괜찮아요. 중요한 건 발이에요.",
          },
        },
        "ok",
      ),
  },
  {
    id: "inside",
    label: { zh: "站在廚房截擊", en: "Volley in the kitchen", ja: "キッチン内でボレー", vi: "Vô-lê khi đứng trong bếp", es: "Volea dentro de la cocina", ko: "키친 안에서 발리" },
    tone: "fault",
    build: () =>
      volleyDemo(
        0.6,
        {
          title: {
            zh: "犯規：在廚房裡截擊",
            en: "Fault: volleyed in the kitchen",
            ja: "フォルト：キッチン内でボレー",
            vi: "Lỗi: vô-lê trong bếp",
            es: "Falta: volea dentro de la cocina",
            ko: "폴트: 키친 안에서 발리",
          },
          desc: {
            zh: "腳踩在廚房裡（或廚房線上）時，球沒落地就打，這一分輸掉。",
            en: "You hit the ball out of the air with a foot in the kitchen or on its line, so you lose the rally.",
            ja: "足がキッチンの中（またはキッチンライン上）にあるときに、ボールがバウンドする前に打ったので、このラリーは失点です。",
            vi: "Chân đang ở trong bếp (hoặc trên vạch bếp) mà đánh bóng khi bóng chưa chạm đất, nên bạn mất pha này.",
            es: "Golpeaste la pelota sin que botara con un pie dentro de la cocina (o sobre su línea), así que pierdes el punto.",
            ko: "발이 키친 안(또는 키친 라인 위)에 있을 때 공이 바운드되기 전에 쳤으니, 이 랠리는 실점이에요.",
          },
        },
        "fault",
      ),
  },
  {
    id: "momentum",
    label: { zh: "慣性衝進廚房", en: "Carried in by momentum", ja: "勢いでキッチンへ", vi: "Quán tính lao vào bếp", es: "Llevado por la inercia", ko: "기세에 밀려 키친으로" },
    tone: "fault",
    build: () =>
      volleyDemo(
        1.75,
        {
          title: { zh: "線後截擊", en: "Volley from behind the line", ja: "ラインの後ろでボレー", vi: "Vô-lê sau vạch", es: "Volea tras la línea", ko: "라인 뒤에서 발리" },
          desc: {
            zh: "擊球當下腳在線後，到這裡還沒問題。",
            en: "At contact both feet are behind the line. So far, so good.",
            ja: "打つ瞬間は、足がラインの後ろにあります。ここまでは問題ありません。",
            vi: "Lúc chạm bóng, chân ở sau vạch. Đến đây vẫn ổn.",
            es: "En el momento del golpe, los pies están detrás de la línea. Hasta aquí, todo bien.",
            ko: "치는 순간에는 두 발이 라인 뒤에 있어요. 여기까지는 문제없어요.",
          },
        },
        "fault",
        {
          title: {
            zh: "犯規：慣性帶進廚房",
            en: "Fault: momentum into the kitchen",
            ja: "フォルト：勢いでキッチンへ",
            vi: "Lỗi: quán tính kéo vào bếp",
            es: "Falta: la inercia te mete en la cocina",
            ko: "폴트: 기세에 밀려 키친으로",
          },
          desc: {
            zh: "截擊之後煞不住，踩進了廚房。就算球已經落地、這一球已經結束，還是犯規。",
            en: "You could not stop after the volley and stepped into the kitchen. It is a fault even if the ball has already landed and the rally is over.",
            ja: "ボレーの後に止まりきれず、キッチンに踏み込んでしまいました。ボールがすでに落ちてラリーが終わっていても、フォルトです。",
            vi: "Vô-lê xong không dừng kịp nên giẫm vào bếp. Dù bóng đã chạm đất và pha bóng đã kết thúc, vẫn là lỗi.",
            es: "No pudiste frenar después de la volea y pisaste la cocina. Aunque la pelota ya haya caído y el punto haya terminado, es falta.",
            ko: "발리한 뒤 멈추지 못하고 키친에 발을 디뎠어요. 공이 이미 떨어져 랠리가 끝났더라도 폴트예요.",
          },
        },
      ),
  },
  {
    id: "bounced",
    label: { zh: "球落地後進廚房", en: "Step in after the bounce", ja: "バウンド後にキッチンへ", vi: "Vào bếp sau khi bóng nảy", es: "Entrar tras el bote", ko: "바운드 후 키친으로" },
    tone: "ok",
    build: bouncedDemo,
  },
];
