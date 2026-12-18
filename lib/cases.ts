import { COURT } from "./court";
import { beatEnd, hitKey, sequence, YOU_AND_OPPONENT, type Demo, type Rally, type Step } from "./rally";
import { arc, bounce, endOf, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

const r = COURT.ballR;
const { halfL, halfW, nvz } = COURT;
const WIND_UP = 0.5;

type Text = { title: Bilingual; desc: Bilingual };
const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
const onCourt = (p: V3): V3 => [p[0], 0, p[2]];

export const CASES_INTRO: Bilingual = {
  zh: "比賽裡最常遇到的幾種情況。選一個看示範。",
  en: "The situations you will meet most often in a game. Pick one to watch it.",
  ja: "試合でよく出会う場面です。ひとつ選んでお手本を見てみましょう。",
  vi: "Những tình huống bạn sẽ gặp nhiều nhất trong trận. Chọn một tình huống để xem minh họa.",
  es: "Las situaciones que más vas a encontrar en un partido. Elige una para ver la demostración.",
  ko: "경기에서 가장 자주 만나는 상황들이에요. 하나를 골라 시범을 보세요.",
};

/** Serve, deep return, then a soft third shot into the kitchen so the serving side can come forward. */
function thirdShotDrop(): Rally {
  const c1: V3 = [1.6, 0.74, halfL + 0.3];
  const serve = arc(c1, [-1.4, r, -5.2], 2.4);
  const up1 = bounce(serve, 0.55, 0.5, 0.4);
  const c2 = endOf(up1);
  const ret = arc(c2, [1.0, r, 5.4], 2.8);
  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  const land3: V3 = [-0.6, r, -1.2];
  const drop = arc(c3, land3, 2.3);
  const low = bounce(drop, 0.5, 0.4);
  const beats = sequence(WIND_UP, [serve, up1, ret, up2, drop, low]);
  const [tServe, tLand1, tReturn, , tThird, tLand3] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[5]) + 1.2;
  return {
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tLand1, {
        title: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" },
        desc: {
          zh: "發球方兩個人都留在底線，因為接發球一定要等它落地。",
          en: "Both players on the serving side stay back, because the return must bounce.",
          ja: "サーブ側は2人ともベースラインに残ります。リターンは必ずバウンドさせてから打たなければならないからです。",
          vi: "Cả hai người bên giao bóng đều ở lại vạch cuối sân, vì phải để cú trả giao bóng nảy rồi mới được đánh.",
          es: "Los dos jugadores del equipo que saca se quedan en la línea de fondo, porque tienen que dejar botar el resto.",
          ko: "서브 팀은 두 명 모두 베이스라인에 남아요. 리턴은 반드시 한 번 바운드된 뒤에 쳐야 하거든요.",
        },
      }),
      step(tLand1, tThird, {
        title: { zh: "接發球打深，然後上網", en: "Deep return, then come to the net", ja: "深くリターンして前へ", vi: "Trả sâu rồi lên lưới", es: "Resto profundo y a la red", ko: "리턴은 깊게, 그리고 네트로" },
        desc: {
          zh: "接球方把球回到對方底線附近，自己趁機走到廚房線。",
          en: "The receiver sends the ball deep and uses the time to walk up to the kitchen line.",
          ja: "レシーバー側はボールを相手のベースライン近くまで深く返し、その間にキッチンラインまで前に出ます。",
          vi: "Bên đỡ giao bóng đánh bóng sâu về gần vạch cuối sân đối phương, rồi tranh thủ tiến lên vạch bếp.",
          es: "El equipo restador manda la pelota cerca de la línea de fondo rival y aprovecha para subir a la línea de cocina.",
          ko: "리시버 팀은 공을 상대 베이스라인 근처까지 깊게 보내고, 그사이 키친 라인까지 걸어 올라가요.",
        },
      }),
      step(tThird, tLand3, {
        title: { zh: "第三拍放小球", en: "Third shot drop", ja: "サードショットドロップ", vi: "Cú drop thứ ba", es: "Tercer golpe de dejada", ko: "서드 샷 드롭" },
        desc: {
          zh: "發球方不硬拚，把球輕輕吊高，讓它落進對方的廚房。",
          en: "Instead of hitting hard, the serving side lifts the ball softly so it lands in the opponents' kitchen.",
          ja: "サーブ側は強打せず、ボールをふんわり浮かせて相手のキッチンに落とします。",
          vi: "Bên giao bóng không đánh mạnh mà nâng bóng nhẹ nhàng để bóng rơi vào bếp của đối thủ.",
          es: "En lugar de pegar fuerte, el equipo que saca levanta la pelota suavemente para que caiga en la cocina rival.",
          ko: "서브 팀은 세게 치는 대신 공을 부드럽게 띄워 상대 키친에 떨어뜨려요.",
        },
      }),
      step(
        tLand3,
        duration,
        {
          title: {
            zh: "球落在廚房，發球方上網",
            en: "It lands in the kitchen: move up",
            ja: "キッチンに落ちたら前へ",
            vi: "Bóng rơi vào bếp: lên lưới",
            es: "Cae en la cocina: a subir",
            ko: "키친에 떨어지면 앞으로",
          },
          desc: {
            zh: "球又低又短，對手沒辦法殺球。發球方趁這個空檔走到廚房線，雙方站成平手。",
            en: "The ball is low and short, so the opponents cannot attack it. The serving side uses that moment to reach the kitchen line, and the teams are level.",
            ja: "ボールは低くて短いので、相手はスマッシュできません。サーブ側はこのすきにキッチンラインまで出て、両チームが対等な位置に並びます。",
            vi: "Bóng vừa thấp vừa ngắn nên đối thủ không thể đập bóng. Bên giao bóng tranh thủ lúc này tiến lên vạch bếp, và hai đội đứng ngang nhau.",
            es: "La pelota va baja y corta, así que el rival no puede rematarla. El equipo que saca aprovecha ese momento para llegar a la línea de cocina y los dos equipos quedan igualados.",
            ko: "공이 낮고 짧아서 상대는 공격할 수 없어요. 서브 팀은 이 틈에 키친 라인까지 올라가고, 두 팀이 대등한 위치에 서요.",
          },
        },
        "ok",
      ),
    ],
    markers: [{ step: 3, pos: onCourt(land3), kind: "ok", label: { zh: "落在廚房", en: "In the kitchen", ja: "キッチンに落下", vi: "Rơi vào bếp", es: "En la cocina", ko: "키친에 떨어짐" } }],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3, "dink"), { t: tThird + 1.9, stand: [0.6, 0, nvz + 0.4] }],
      far: [hitKey("far", tReturn, c2), { t: tReturn + 1.9, stand: [-0.6, 0, -(nvz + 0.4)] }],
    },
    pathColor: "#ffffff",
    fullPath: false,
  };
}

/** Both players at the kitchen line, trading soft shots that bounce in the kitchen. */
function dinkRally(): Rally {
  const a: V3 = [-0.4, 0.7, -2.4];
  const land1: V3 = [0.6, r, 0.8];
  const d1 = arc(a, land1, 1.25);
  const u1 = bounce(d1, 0.7, 0.5, 0.33);
  const b = endOf(u1);
  const d2 = arc(b, [-0.7, r, -0.8], 1.2);
  const u2 = bounce(d2, 0.7, 0.5, 0.33);
  const c = endOf(u2);
  const d3 = arc(c, [-0.5, r, 0.9], 1.2);
  const u3 = bounce(d3, 0.7, 0.5, 0.33);
  const d = endOf(u3);
  const d4 = arc(d, [0.4, r, -0.9], 1.2);
  const out = bounce(d4, 0.6, 0.5);
  const beats = sequence(WIND_UP, [d1, u1, d2, u2, d3, u3, d4, out]);
  const t = beats.map((x) => x.t0);
  const duration = beatEnd(beats[7]) + 0.8;
  const nearReady: V3 = [0.4, 0, nvz + 0.45];
  const farReady: V3 = [-0.5, 0, -(nvz + 0.45)];
  return {
    beats,
    duration,
    hold: a,
    steps: [
      step(0, t[1], {
        title: { zh: "丁克", en: "Dink", ja: "ディンク", vi: "Dink", es: "Dink", ko: "딩크" },
        desc: {
          zh: "在廚房線附近輕輕把球推過網，讓它落在對方廚房。",
          en: "A soft shot from near the kitchen line that drops over the net into the opponents' kitchen.",
          ja: "キッチンライン付近から軽くネットを越えさせ、相手のキッチンに落とします。",
          vi: "Từ gần vạch bếp, đẩy bóng nhẹ qua lưới để bóng rơi vào bếp của đối thủ.",
          es: "Desde cerca de la línea de cocina, empujas la pelota suavemente por encima de la red para que caiga en la cocina rival.",
          ko: "키친 라인 근처에서 공을 살짝 밀어 네트를 넘겨 상대 키친에 떨어뜨리는 샷이에요.",
        },
      }),
      step(t[1], t[3], {
        title: {
          zh: "進廚房打彈起來的球",
          en: "Step in for the bounced ball",
          ja: "キッチンに入ってバウンドした球を打つ",
          vi: "Vào bếp đánh bóng đã nảy",
          es: "Entra a por la bola que ya botó",
          ko: "키친에 들어가서 바운드된 공 치기",
        },
        desc: {
          zh: "球落地了，所以可以踩進廚房打，一樣輕輕放回去。",
          en: "The ball has bounced, so you may step into the kitchen and dink it back.",
          ja: "ボールがバウンドしたので、キッチンに入って打ってかまいません。同じように軽く返します。",
          vi: "Bóng đã nảy, nên bạn được bước vào bếp để đánh, và vẫn đẩy nhẹ trả lại.",
          es: "La pelota ya botó, así que puedes entrar en la cocina para golpearla y devolverla igual de suave.",
          ko: "공이 바운드됐으니 키친에 들어가서 쳐도 돼요. 똑같이 살짝 돌려보내요.",
        },
      }),
      step(t[3], t[5], {
        title: { zh: "打完退回線後", en: "Back behind the line", ja: "打ったらラインの後ろへ戻る", vi: "Đánh xong lùi về sau vạch", es: "Después, vuelve detrás de la línea", ko: "치고 나서 라인 뒤로" },
        desc: {
          zh: "每打完一球就退出廚房，才來得及截擊下一球。",
          en: "After each shot, step back out so you are ready to volley the next one.",
          ja: "1球打つごとにキッチンから出ましょう。そうすれば次の球のボレーに間に合います。",
          vi: "Mỗi lần đánh xong hãy lùi ra khỏi bếp, như vậy mới kịp vô-lê quả tiếp theo.",
          es: "Después de cada golpe, sal de la cocina para llegar a tiempo de volear la siguiente.",
          ko: "한 번 칠 때마다 키친 밖으로 나와야 다음 공을 발리할 수 있어요.",
        },
      }),
      step(
        t[5],
        duration,
        {
          title: { zh: "比耐心", en: "A test of patience", ja: "我慢比べ", vi: "Thi kiên nhẫn", es: "Cuestión de paciencia", ko: "인내심 싸움" },
          desc: {
            zh: "丁克打低，對方就殺不了。誰先把球打高，誰就會被攻擊。",
            en: "A low dink cannot be attacked. Whoever pops the ball up first gives the other side the attack.",
            ja: "ディンクを低く打てば、相手はスマッシュできません。先にボールを浮かせたほうが攻撃されます。",
            vi: "Dink thấp thì đối thủ không đập được. Ai đánh bóng bổng lên trước, người đó sẽ bị tấn công.",
            es: "Si el dink va bajo, el rival no puede rematar. Quien levante la pelota primero recibe el ataque.",
            ko: "딩크를 낮게 치면 상대는 공격할 수 없어요. 먼저 공을 띄우는 쪽이 공격을 당해요.",
          },
        },
        "ok",
      ),
    ],
    markers: [{ step: 1, pos: onCourt(land1), kind: "bounce", label: {
      zh: "落在廚房",
      en: "In the kitchen",
      ja: "キッチンに落下",
      vi: "Rơi vào bếp",
      es: "En la cocina",
      ko: "키친에 떨어짐",
    } }],
    players: {
      near: [
        { t: t[0], stand: nearReady },
        hitKey("near", t[2], b),
        { t: t[2] + 0.9, stand: nearReady },
        hitKey("near", t[6], d),
        { t: t[6] + 0.9, stand: nearReady },
      ],
      far: [hitKey("far", t[0], a), hitKey("far", t[4], c), { t: t[4] + 0.9, stand: farReady }],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A hard drive that is going long: the player steps aside and lets it land out. */
function letItGo(): Rally {
  const from: V3 = [-1.0, 1.0, -5.0];
  const land: V3 = [1.8, r, halfL + 0.6];
  const drive = arc(from, land, 2.0);
  const out = bounce(drive, 0.5, 0.5);
  const beats = sequence(WIND_UP, [drive, out]);
  const tLand = beats[1].t0;
  const duration = beatEnd(beats[1]) + 0.6;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand, {
        title: { zh: "對手大力抽球", en: "Opponent drives hard", ja: "相手が強いドライブ", vi: "Đối thủ drive mạnh", es: "El rival pega un drive fuerte", ko: "상대의 강한 드라이브" },
        desc: {
          zh: "球又高又快，朝你肩膀飛來。這種球多半會出界，讓開，不要碰。",
          en: "The ball is fast and shoulder-high. Balls like this usually sail long, so step aside and do not touch it.",
          ja: "ボールが高く速く、肩のあたりに飛んできます。こういう球はたいていアウトになるので、よけて触らないようにしましょう。",
          vi: "Bóng vừa cao vừa nhanh, bay về phía vai bạn. Những quả như vậy thường ra ngoài, nên hãy tránh ra, đừng chạm vào.",
          es: "La pelota viene alta y rápida, a la altura del hombro. Estas bolas suelen irse fuera, así que apártate y no la toques.",
          ko: "공이 높고 빠르게 어깨 쪽으로 날아와요. 이런 공은 대부분 아웃이 되니, 피하고 건드리지 마세요.",
        },
      }),
      step(
        tLand,
        duration,
        {
          title: { zh: "出界，這一分你贏", en: "Out: you win the rally", ja: "アウト：このラリーはあなたの勝ち", vi: "Ra ngoài: bạn thắng pha này", es: "Fuera: ganas el punto", ko: "아웃: 이번 랠리는 내 승리" },
          desc: {
            zh: "球落在界外才算出界。落地前只要被你打到，或打到你的身體，就還是活球，甚至算你失誤。",
            en: "A ball is only out once it lands out. If you hit it first, or it hits your body, it is still live, and if it hits you, you lose the rally.",
            ja: "ボールはコートの外に落ちて初めてアウトになります。落ちる前にあなたが打ったり、体に当たったりしたら、まだインプレーで、あなたのフォルトになることもあります。",
            vi: "Bóng chỉ tính là ra ngoài khi rơi xuống ngoài sân. Trước khi bóng chạm đất, chỉ cần bạn đánh trúng hoặc bóng chạm vào người bạn, bóng vẫn còn sống, thậm chí còn tính là lỗi của bạn.",
            es: "Una pelota solo está fuera cuando cae fuera. Si la golpeas antes de que bote, o te da en el cuerpo, sigue en juego, e incluso puede ser falta tuya.",
            ko: "공은 코트 밖에 떨어져야 아웃이에요. 떨어지기 전에 내가 치거나 몸에 맞으면 아직 인플레이이고, 몸에 맞으면 내가 랠리를 잃어요.",
          },
        },
        "ok",
      ),
    ],
    markers: [{ step: 1, pos: onCourt(land), kind: "ok", label: { zh: "出界", en: "Out", ja: "アウト", vi: "Ra ngoài", es: "Fuera", ko: "아웃" } }],
    players: {
      near: [
        { t: WIND_UP, stand: [1.2, 0, 5.0] },
        { t: WIND_UP + 0.75, stand: [0.2, 0, 5.3] },
      ],
      far: [hitKey("far", WIND_UP, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A ball that lands on the sideline: it is in, and play goes on. */
function onTheLine(): Rally {
  const from: V3 = [0.5, 0.9, -5.5];
  const land: V3 = [halfW - 0.02, r, 4.0];
  const shot = arc(from, land, 2.2);
  const up = bounce(shot, 0.55, 0.5, 0.45);
  const c = endOf(up);
  const reply = arc(c, [-1.0, r, -4.5], 2.2);
  const out = bounce(reply, 0.5, 0.5);
  const beats = sequence(WIND_UP, [shot, up, reply, out]);
  const [, tLand, tHit] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[3]) + 0.4;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand, {
        title: {
          zh: "球飛向邊線",
          en: "The ball heads for the sideline",
          ja: "ボールがサイドラインへ",
          vi: "Bóng bay về phía vạch biên",
          es: "La pelota va hacia la línea lateral",
          ko: "사이드라인 쪽으로 가는 공",
        },
        desc: {
          zh: "看起來快要出界了。",
          en: "It looks as if it might go out.",
          ja: "アウトになりそうに見えます。",
          vi: "Trông như sắp ra ngoài.",
          es: "Parece que se va a ir fuera.",
          ko: "아웃될 것처럼 보여요.",
        },
      }),
      step(
        tLand,
        tHit,
        {
          title: { zh: "壓線，算界內", en: "On the line: in", ja: "ライン上ならイン", vi: "Chạm vạch: trong sân", es: "Sobre la línea: dentro", ko: "라인에 걸리면 인" },
          desc: {
            zh: "球只要碰到線就是界內。唯一的例外是發球：發球壓到廚房線算失誤。",
            en: "A ball that touches any part of a line is in. The one exception is the serve, which is a fault if it touches the kitchen line.",
            ja: "ボールが少しでもラインに触れればインです。唯一の例外はサーブで、サーブがキッチンラインに触れるとフォルトです。",
            vi: "Bóng chỉ cần chạm vạch là tính trong sân. Ngoại lệ duy nhất là giao bóng: giao bóng chạm vạch bếp là lỗi.",
            es: "Si la pelota toca la línea, está dentro. La única excepción es el saque: si toca la línea de cocina, es falta.",
            ko: "공이 라인에 조금이라도 닿으면 인이에요. 유일한 예외는 서브로, 서브가 키친 라인에 닿으면 폴트예요.",
          },
        },
        "ok",
      ),
      step(tHit, duration, {
        title: { zh: "繼續打", en: "Play on", ja: "プレー続行", vi: "Đánh tiếp", es: "Sigue el juego", ko: "계속 진행" },
        desc: {
          zh: "自己這一邊的球由自己判。看不清楚的球，要判對方好球。",
          en: "You call the lines on your own side. If you are not sure, the ball is in.",
          ja: "自分側のコートの判定は自分でします。よく見えなかった球は、相手に有利になるようインと判定しましょう。",
          vi: "Bóng bên phần sân của mình thì tự mình bắt. Quả nào nhìn không rõ thì phải xử có lợi cho đối thủ: tính là trong sân.",
          es: "Las bolas de tu lado las cantas tú. Si no la viste bien, dásela buena al rival.",
          ko: "내 쪽 라인 판정은 내가 해요. 확실하지 않으면 인으로 판정하세요.",
        },
      }),
    ],
    markers: [{ step: 1, pos: onCourt(land), kind: "ok", label: { zh: "界內", en: "In", ja: "イン", vi: "Trong sân", es: "Dentro", ko: "인" } }],
    players: {
      near: [{ t: WIND_UP, stand: [1.8, 0, 5.6] }, hitKey("near", tHit, c)],
      far: [hitKey("far", WIND_UP, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

/** A short ball the player cannot reach before it bounces a second time. */
function doubleBounce(): Rally {
  const from: V3 = [-0.5, 0.8, -3.0];
  const land1: V3 = [-1.6, r, 1.2];
  const shot = arc(from, land1, 1.5);
  const first = bounce(shot, 0.6, 0.6);
  const land2 = endOf(first);
  const second = bounce(first, 0.5, 0.6);
  const beats = sequence(WIND_UP, [shot, first, second]);
  const [, tLand1, tLand2] = beats.map((b) => b.t0);
  const duration = beatEnd(beats[2]) + 0.6;
  return {
    beats,
    duration,
    hold: from,
    steps: [
      step(0, tLand1, {
        title: { zh: "對手放短球", en: "Opponent drops it short", ja: "相手が短く落とす", vi: "Đối thủ thả bóng ngắn", es: "El rival la deja corta", ko: "상대가 짧게 떨어뜨린 공" },
        desc: {
          zh: "你站在後場，球落在網前。",
          en: "You are deep in the court and the ball lands near the net.",
          ja: "あなたは後方にいて、ボールはネット際に落ちます。",
          vi: "Bạn đứng ở cuối sân, bóng rơi sát lưới.",
          es: "Estás al fondo de la pista y la pelota cae junto a la red.",
          ko: "나는 뒤쪽에 있고, 공은 네트 근처에 떨어져요.",
        },
      }),
      step(tLand1, tLand2, {
        title: { zh: "第一跳", en: "First bounce", ja: "1回目のバウンド", vi: "Lần nảy thứ nhất", es: "Primer bote", ko: "첫 번째 바운드" },
        desc: {
          zh: "球落地一次沒關係，要在它第二次落地之前打回去。",
          en: "One bounce is fine. You must hit the ball before it bounces again.",
          ja: "1回バウンドするのは問題ありません。2回目のバウンドの前に打ち返しましょう。",
          vi: "Bóng nảy một lần không sao, bạn phải đánh trả trước khi bóng nảy lần thứ hai.",
          es: "Que bote una vez no pasa nada; tienes que devolverla antes de que bote por segunda vez.",
          ko: "한 번 바운드되는 건 괜찮아요. 두 번째로 바운드되기 전에 쳐서 넘기세요.",
        },
      }),
      step(
        tLand2,
        duration,
        {
          title: {
            zh: "第二跳：這一分輸掉",
            en: "Second bounce: you lose the rally",
            ja: "2回目のバウンド：このラリーは失点",
            vi: "Lần nảy thứ hai: bạn mất pha này",
            es: "Segundo bote: pierdes el punto",
            ko: "두 번째 바운드: 이번 랠리는 실점",
          },
          desc: {
            zh: "球在同一邊落地兩次就是失誤。所以打完球要盡量往廚房線靠，短球才救得到。",
            en: "A ball that bounces twice on one side is a fault. This is why you move up toward the kitchen line whenever you can: short balls stay in reach.",
            ja: "同じ側でボールが2回バウンドするとフォルトです。だから打ったらできるだけキッチンラインに近づきましょう。そうすれば短い球にも届きます。",
            vi: "Bóng nảy hai lần ở cùng một bên là lỗi. Vì vậy đánh xong hãy cố tiến sát vạch bếp, như thế mới cứu được bóng ngắn.",
            es: "Si la pelota bota dos veces en el mismo lado, es falta. Por eso, después de golpear, acércate todo lo que puedas a la línea de cocina: así llegas a las bolas cortas.",
            ko: "같은 쪽에서 공이 두 번 바운드되면 폴트예요. 그래서 치고 나면 최대한 키친 라인 쪽으로 다가가야 짧은 공도 받을 수 있어요.",
          },
        },
        "fault",
      ),
    ],
    markers: [
      { step: 1, pos: onCourt(land1), kind: "bounce", label: { zh: "第一跳", en: "First bounce", ja: "1回目のバウンド", vi: "Lần nảy thứ nhất", es: "Primer bote", ko: "첫 번째 바운드" } },
      { step: 2, pos: onCourt(land2), kind: "fault", label: { zh: "第二跳", en: "Second bounce", ja: "2回目のバウンド", vi: "Lần nảy thứ hai", es: "Segundo bote", ko: "두 번째 바운드" } },
    ],
    players: {
      near: [
        { t: WIND_UP + 0.3, stand: [1.5, 0, 6.2] },
        { t: tLand2 + 0.5, stand: [-0.6, 0, 3.2] },
      ],
      far: [hitKey("far", WIND_UP, from)],
    },
    pathColor: "#ffffff",
    fullPath: false,
    roles: YOU_AND_OPPONENT,
  };
}

export const CASES: Demo[] = [
  { id: "thirdDrop", label: {
    zh: "第三拍放小球",
    en: "Third shot drop",
    ja: "サードショットドロップ",
    vi: "Cú drop thứ ba",
    es: "Tercer golpe de dejada",
    ko: "서드 샷 드롭",
  }, tone: "ok", build: thirdShotDrop },
  { id: "dink", label: { zh: "丁克對打", en: "Dink rally", ja: "ディンクの打ち合い", vi: "Đôi công dink", es: "Peloteo de dinks", ko: "딩크 랠리" }, tone: "ok", build: dinkRally },
  { id: "letItGo", label: {
    zh: "出界球別碰",
    en: "Let it go out",
    ja: "アウトの球は触らない",
    vi: "Bóng ra ngoài thì đừng chạm",
    es: "Déjala ir fuera",
    ko: "아웃 공은 건드리지 않기",
  }, tone: "ok", build: letItGo },
  { id: "line", label: { zh: "壓線球", en: "On the line", ja: "ライン上の球", vi: "Bóng chạm vạch", es: "Bola en la línea", ko: "라인에 걸친 공" }, tone: "ok", build: onTheLine },
  { id: "double", label: { zh: "球跳兩次", en: "Double bounce", ja: "ツーバウンド", vi: "Bóng nảy hai lần", es: "Dos botes", ko: "두 번 바운드" }, tone: "fault", build: doubleBounce },
];
