import type { RallyPlan } from "./match";
import { gameAt, newGame, type Game } from "./scoring";
import type { Bilingual } from "./zones";

export type Scenario = {
  id: string;
  label: Bilingual;
  blurb: Bilingual;
  start: () => Game;
  /** The rallies to play, in order. Without them, rallies are random until someone wins. */
  rallies?: RallyPlan[];
};

export const SCENARIOS: Scenario[] = [
  {
    id: "opening",
    label: { zh: "開局 0–0–2", en: "Opening 0–0–2", ja: "試合開始 0–0–2", vi: "Mở đầu 0–0–2", es: "Inicio 0–0–2" },
    blurb: {
      zh: "從開局看起：先發球的隊伍只有一位發球員，得分後兩人換位，輸了就換對方發。",
      en: "From the first serve: the team that serves first has only one server, partners swap after each point, and a lost rally hands the serve over.",
      ja: "最初のサーブから見ていきます。最初にサーブするチームはサーバーが1人だけです。得点したら2人で位置を入れ替わり、ラリーを失ったら相手のサーブになります。",
      vi: "Xem từ đầu trận: đội giao bóng trước chỉ có một người giao bóng; ghi điểm thì hai người đổi chỗ, thua pha bóng thì đổi giao bóng sang đối phương.",
      es: "Desde el primer saque: el equipo que saca primero solo tiene un sacador; si gana el punto, los compañeros cambian de lado, y si lo pierde, el saque pasa al rival.",
    },
    start: newGame,
    rallies: [
      { winner: "A", ending: "out" },
      { winner: "A", ending: "winner", smash: true },
      { winner: "B", ending: "net" },
      { winner: "B", ending: "winner" },
      { winner: "A", ending: "out" },
      { winner: "A", ending: "net", shots: 1 },
    ],
  },
  {
    id: "servers",
    label: { zh: "1 號、2 號發球員", en: "First and second server", ja: "1番目・2番目のサーバー", vi: "Người giao bóng số 1, số 2", es: "Primer y segundo sacador" },
    blurb: {
      zh: "發球方輸一球，換隊友發；兩個人都輸了，才換對方發球。",
      en: "When the serving team loses a rally, the partner serves. Only when both have lost does the serve go over.",
      ja: "サーブ側がラリーを失うと、パートナーがサーブします。2人とも失って初めて、相手のサーブになります。",
      vi: "Bên giao bóng thua một pha thì đồng đội giao tiếp; cả hai đều thua thì mới đổi giao bóng sang đối phương.",
      es: "Si el equipo que saca pierde un punto, saca el compañero. Solo cuando los dos han perdido pasa el saque al rival.",
    },
    start: () => gameAt({ A: 5, B: 3 }, "B"),
    rallies: [
      { winner: "A", ending: "winner" },
      { winner: "B", ending: "out" },
      { winner: "B", ending: "winner" },
      { winner: "A", ending: "out", shots: 1 },
      { winner: "B", ending: "net" },
      { winner: "A", ending: "winner" },
    ],
  },
  {
    id: "gamePoint",
    label: { zh: "賽末點：要贏 2 分", en: "Game point: win by 2", ja: "ゲームポイント：2点差で勝ち", vi: "Điểm quyết định: phải hơn 2 điểm", es: "Punto de juego: gana por 2" },
    blurb: {
      zh: "10 比 9 的賽末點。拿到 11 分還不夠，要領先 2 分才算贏。",
      en: "Game point at 10–9. Reaching 11 is not enough: you have to lead by 2.",
      ja: "10–9のゲームポイントです。11点に届くだけでは足りず、2点リードして初めて勝ちになります。",
      vi: "Điểm quyết định ở 10–9. Đạt 11 điểm vẫn chưa đủ, phải dẫn 2 điểm mới thắng.",
      es: "Punto de juego con 10–9. Llegar a 11 no basta: tienes que sacar 2 de ventaja.",
    },
    start: () => gameAt({ A: 10, B: 9 }, "A"),
    rallies: [
      { winner: "B", ending: "winner" },
      { winner: "B", ending: "out" },
      { winner: "B", ending: "net" },
      { winner: "B", ending: "winner" },
      { winner: "A", ending: "out" },
      { winner: "B", ending: "winner", smash: true },
    ],
  },
  {
    id: "full",
    label: { zh: "完整一局", en: "A whole game", ja: "1ゲームまるごと", vi: "Trọn một ván", es: "Un juego completo" },
    blurb: {
      zh: "從 0–0–2 打到有人贏，每一球都是隨機的。",
      en: "From 0–0–2 until somebody wins, with every rally left to chance.",
      ja: "0–0–2から勝敗が決まるまで。どのラリーもランダムです。",
      vi: "Từ 0–0–2 cho đến khi có đội thắng, mỗi pha bóng đều ngẫu nhiên.",
      es: "De 0–0–2 hasta que alguien gana, con cada punto al azar.",
    },
    start: newGame,
  },
];

export const SCENARIO_BY_ID: Record<string, Scenario> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
