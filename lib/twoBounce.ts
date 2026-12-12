import { COURT } from "./court";
import { beatEnd, hitKey, sequence, type Rally, type Step } from "./rally";
import { arc, at, bounce, endOf, type V3 } from "./trajectory";
import type { Bilingual } from "./zones";

/**
 * "legal" shows the rule followed; "receiverFault" shows the receiver volleying the serve;
 * "fault" shows the serving team volleying the return too early.
 */
export type Variant = "legal" | "receiverFault" | "fault";

export const VARIANTS: Variant[] = ["legal", "receiverFault", "fault"];

const r = COURT.ballR;
const WIND_UP = 0.5;

type Text = { title: Bilingual; desc: Bilingual };

const TEXT = {
  serve: {
    title: { zh: "發球", en: "Serve", ja: "サーブ", vi: "Giao bóng", es: "Saque", ko: "서브" },
    desc: {
      zh: "發球員下手把球發到對角的發球區。",
      en: "The server hits underhand into the diagonal service court.",
      ja: "サーバーはアンダーハンドで、対角線上のサービスコートへサーブを打ちます。",
      vi: "Người giao bóng đánh từ dưới lên, đưa bóng vào ô giao bóng chéo góc.",
      es: "El sacador saca de abajo arriba hacia el cuadro de saque en diagonal.",
      ko: "서버가 대각선 서비스 코트로 언더핸드 서브를 해요.",
    },
  },
  bounce1: {
    title: { zh: "第一次彈跳", en: "First bounce", ja: "1回目のバウンド", vi: "Lần nảy thứ nhất", es: "Primer bote", ko: "첫 번째 바운드" },
    desc: {
      zh: "接球方一定要等球落地彈起來，才能打。",
      en: "The receiving side must let the serve bounce before hitting it.",
      ja: "レシーブ側は、ボールがバウンドするのを必ず待ってから打ちます。",
      vi: "Bên đỡ giao bóng phải chờ bóng chạm đất nảy lên rồi mới được đánh.",
      es: "El equipo que resta tiene que dejar que la pelota bote antes de golpearla.",
      ko: "리시브하는 팀은 서브가 꼭 바운드된 뒤에 쳐야 해요.",
    },
  },
  returnShot: {
    title: { zh: "接發球", en: "Return of serve", ja: "リターン", vi: "Trả giao bóng", es: "Resto", ko: "서브 리턴" },
    desc: {
      zh: "接球員把球打回去。",
      en: "The receiver hits the ball back.",
      ja: "レシーバーがボールを打ち返します。",
      vi: "Người đỡ giao bóng đánh trả bóng.",
      es: "El restador devuelve la pelota.",
      ko: "리시버가 공을 받아쳐요.",
    },
  },
  bounce2: {
    title: { zh: "第二次彈跳", en: "Second bounce", ja: "2回目のバウンド", vi: "Lần nảy thứ hai", es: "Segundo bote", ko: "두 번째 바운드" },
    desc: {
      zh: "發球方也一定要等這一球落地，不能直接截擊。",
      en: "The serving side must also let this ball bounce. No volley yet.",
      ja: "サーブ側も、このボールがバウンドするのを必ず待ちます。まだボレーはできません。",
      vi: "Bên giao bóng cũng phải chờ quả này chạm đất, chưa được vô-lê ngay.",
      es: "El equipo que saca también tiene que dejar botar esta pelota. Todavía no puede volear.",
      ko: "서브 팀도 이 공이 바운드될 때까지 꼭 기다려야 해요. 아직 발리는 안 돼요.",
    },
  },
  third: {
    title: { zh: "第三拍", en: "Third shot", ja: "サードショット", vi: "Cú thứ ba", es: "Tercer golpe", ko: "서드 샷" },
    desc: {
      zh: "兩邊各彈過一次，雙彈跳規則到這裡就滿足了。",
      en: "The ball has bounced once on each side, so the two-bounce rule is now satisfied.",
      ja: "ボールが両サイドで1回ずつバウンドしたので、ここでツーバウンドルールを満たしました。",
      vi: "Bóng đã nảy một lần ở mỗi bên, đến đây là đã đáp ứng luật hai lần nảy.",
      es: "La pelota ya ha botado una vez en cada lado, así que la regla del doble bote se cumple.",
      ko: "공이 양쪽에서 한 번씩 바운드됐으니, 이제 더블 바운스 룰을 지켰어요.",
    },
  },
  volley: {
    title: { zh: "可以截擊了", en: "Volleys are now allowed", ja: "ボレーが解禁", vi: "Giờ được vô-lê", es: "Ya se puede volear", ko: "이제 발리 가능" },
    desc: {
      zh: "從這一拍起，雙方都可以在球落地前直接打（截擊 Volley），只要不站在廚房裡。",
      en: "From here on, either side may hit the ball out of the air (a volley), as long as they are not in the kitchen.",
      ja: "このショットからは、キッチンの中に立っていなければ、両チームともボールが落ちる前に直接打てます（ボレー）。",
      vi: "Từ cú này trở đi, cả hai bên đều được đánh bóng trước khi bóng chạm đất (vô-lê), miễn là không đứng trong bếp.",
      es: "A partir de aquí, cualquiera de los dos equipos puede golpear la pelota antes de que bote (una volea), siempre que no esté en la cocina.",
      ko: "이 샷부터는 키친 안에 서 있지만 않으면, 양 팀 모두 공이 떨어지기 전에 바로 칠 수 있어요(발리).",
    },
  },
  receiverFault: {
    title: { zh: "犯規：發球被直接截擊", en: "Fault: serve volleyed", ja: "フォルト：サーブをノーバウンドで返球", vi: "Lỗi: vô-lê bóng giao", es: "Falta: saque devuelto de volea", ko: "폴트: 서브를 바로 발리" },
    desc: {
      zh: "發球還沒落地，接球員就直接打回去，這一分輸掉。接發球一定要等球彈起來。",
      en: "The receiver hit the serve before it bounced and loses the rally. Always let the serve bounce first.",
      ja: "サーブがバウンドする前にレシーバーが打ってしまい、このラリーを失います。サーブは必ずバウンドさせてから打ちましょう。",
      vi: "Bóng giao chưa chạm đất mà người đỡ đã đánh trả, nên mất pha bóng này. Luôn để bóng giao nảy rồi mới đánh.",
      es: "El restador golpea el saque antes de que bote y pierde el punto. Deja siempre que el saque bote primero.",
      ko: "서브가 바운드되기 전에 리시버가 쳐서 이 랠리를 잃어요. 서브는 꼭 바운드된 뒤에 치세요.",
    },
  },
  fault: {
    title: { zh: "犯規：太早截擊", en: "Fault: volleyed too early", ja: "フォルト：ボレーが早すぎる", vi: "Lỗi: vô-lê quá sớm", es: "Falta: volea demasiado pronto", ko: "폴트: 너무 이른 발리" },
    desc: {
      zh: "接發球還沒落地，發球方就直接打，這一分輸掉。發球後先別急著往前衝。",
      en: "The serving side hit the return before it bounced and loses the rally. After serving, do not rush forward.",
      ja: "リターンがまだバウンドしていないのにサーブ側が打ってしまい、このラリーを失います。サーブの後は、あわてて前に出ないようにしましょう。",
      vi: "Cú trả giao bóng chưa chạm đất mà bên giao bóng đã đánh luôn, nên mất pha bóng này. Giao bóng xong đừng vội lao lên.",
      es: "El equipo que saca golpea el resto antes de que bote y pierde el punto. Después de sacar, no te lances hacia delante.",
      ko: "리턴이 바운드되기 전에 서브 팀이 쳐서 이 랠리를 잃어요. 서브한 뒤에 서둘러 앞으로 나가지 마세요.",
    },
  },
} satisfies Record<string, Text>;

export const TWO_BOUNCE_INTRO: Bilingual = {
  zh: "發球後，球在兩邊各要落地彈一次，之後才可以截擊。",
  en: "After the serve, the ball must bounce once on each side before anyone may volley.",
  ja: "サーブの後、ボールは両サイドで1回ずつバウンドしなければならず、それまではボレーできません。",
  vi: "Sau khi giao bóng, bóng phải nảy một lần ở mỗi bên, sau đó mới được vô-lê.",
  es: "Después del saque, la pelota tiene que botar una vez en cada lado; solo entonces se puede volear.",
  ko: "서브 후에는 공이 양쪽에서 한 번씩 바운드돼야 발리할 수 있어요.",
};

export function buildTwoBounce(variant: Variant): Rally {
  // Shots 1 and 2 are the same in both variants.
  const c1: V3 = [1.6, 0.74, COURT.halfL + 0.3];
  const land1: V3 = [-1.4, r, -4.2];
  const serve = arc(c1, land1, 2.4);
  const up1 = bounce(serve, 0.55, 0.5, 0.4);
  const c2 = endOf(up1);
  const land2: V3 = [0.9, r, 4.6];
  const ret = arc(c2, land2, 2.6);

  const tServe = WIND_UP;
  const tLand1 = tServe + serve.duration;
  const tReturn = tLand1 + up1.duration;
  const tLand2 = tReturn + ret.duration;

  const step = (t0: number, t1: number, text: Text, tone?: Step["tone"]): Step => ({ t0, t1, ...text, tone });
  const firstBounce = { step: 1, pos: [land1[0], 0, land1[2]] as V3, kind: "bounce" as const, label: TEXT.bounce1.title };

  if (variant === "receiverFault") {
    // A deep serve, and a receiver standing in the court who takes it out of the air at
    // about waist height, a step in front of where it would have landed.
    const deep = arc(c1, [-1.4, r, -6.0], 2.4);
    const early = deep.duration - 0.14;
    const c2Early = at(deep, early);
    const tFault = tServe + early;
    const illegal = arc(c2Early, [1.2, r, 4.4], 2.2);
    const out = bounce(illegal, 0.5, 0.5);
    const beats = sequence(tServe, [{ ...deep, duration: early }, illegal, out]);
    const duration = beatEnd(beats[beats.length - 1]) + 0.3;
    return {
      beats,
      duration,
      hold: c1,
      steps: [step(0, tFault, TEXT.serve), step(tFault, duration, TEXT.receiverFault, "fault")],
      markers: [{ step: 1, pos: c2Early, kind: "fault", label: TEXT.receiverFault.title }],
      players: {
        near: [hitKey("near", tServe, c1, "serve")],
        far: [hitKey("far", tFault, c2Early, "volley")],
      },
      pathColor: "#ffffff",
      fullPath: false,
    };
  }

  if (variant === "fault") {
    // The server charges forward and volleys the return just before it lands.
    const early = ret.duration - 0.12;
    const c3 = at(ret, early);
    const tFault = tReturn + early;
    const illegal = arc(c3, [-1.0, r, -4.5], 1.6);
    const out = bounce(illegal, 0.5, 0.5);
    const beats = sequence(tServe, [serve, up1, { ...ret, duration: early }, illegal, out]);
    const duration = beatEnd(beats[beats.length - 1]) + 0.3;
    return {
      beats,
      duration,
      hold: c1,
      steps: [
        step(0, tLand1, TEXT.serve),
        step(tLand1, tReturn, TEXT.bounce1),
        step(tReturn, tFault, TEXT.returnShot),
        step(tFault, duration, TEXT.fault, "fault"),
      ],
      markers: [firstBounce, { step: 3, pos: c3, kind: "fault", label: TEXT.fault.title }],
      players: {
        near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tFault, c3, "volley")],
        far: [hitKey("far", tReturn, c2)],
      },
      pathColor: "#ffffff",
      fullPath: false,
    };
  }

  const up2 = bounce(ret, 0.55, 0.5, 0.5);
  const c3 = endOf(up2);
  // The receiver has moved up to the kitchen line and volleys the third shot.
  const c4: V3 = [-0.5, 1.05, -2.7];
  const third = arc(c3, c4, 1.7);
  const volley = arc(c4, [1.7, r, 3.4], 1.45);
  const out = bounce(volley, 0.5, 0.5);

  const tThird = tLand2 + up2.duration;
  const tVolley = tThird + third.duration;
  const beats = sequence(tServe, [serve, up1, ret, up2, third, volley, out]);
  const duration = beatEnd(beats[beats.length - 1]) + 0.3;

  return {
    beats,
    duration,
    hold: c1,
    steps: [
      step(0, tLand1, TEXT.serve),
      step(tLand1, tReturn, TEXT.bounce1),
      step(tReturn, tLand2, TEXT.returnShot),
      step(tLand2, tThird, TEXT.bounce2),
      step(tThird, tVolley, TEXT.third),
      step(tVolley, duration, TEXT.volley, "ok"),
    ],
    markers: [
      firstBounce,
      { step: 3, pos: [land2[0], 0, land2[2]], kind: "bounce", label: TEXT.bounce2.title },
      { step: 5, pos: c4, kind: "ok", label: { zh: "截擊，合法", en: "Legal volley", ja: "ボレー（ルール内）", vi: "Vô-lê hợp lệ", es: "Volea legal", ko: "정상 발리" } },
    ],
    players: {
      near: [hitKey("near", tServe, c1, "serve"), hitKey("near", tThird, c3, "dink")],
      far: [hitKey("far", tReturn, c2), hitKey("far", tVolley, c4)],
    },
    pathColor: "#ffffff",
    fullPath: false,
  };
}
