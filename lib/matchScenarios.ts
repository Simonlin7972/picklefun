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
    label: { zh: "開局 0–0–2", en: "Opening 0–0–2" },
    blurb: {
      zh: "從開局看起：先發球的隊伍只有一位發球員，得分後兩人換位，輸了就換對方發。",
      en: "From the first serve: the team that serves first has only one server, partners swap after each point, and a lost rally hands the serve over.",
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
    label: { zh: "1 號、2 號發球員", en: "First and second server" },
    blurb: {
      zh: "發球方輸一球，換隊友發；兩個人都輸了，才換對方發球。",
      en: "When the serving team loses a rally, the partner serves. Only when both have lost does the serve go over.",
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
    label: { zh: "賽末點：要贏 2 分", en: "Game point: win by 2" },
    blurb: {
      zh: "10 比 9 的賽末點。拿到 11 分還不夠，要領先 2 分才算贏。",
      en: "Game point at 10–9. Reaching 11 is not enough: you have to lead by 2.",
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
    label: { zh: "完整一局", en: "A whole game" },
    blurb: {
      zh: "從 0–0–2 打到有人贏，每一球都是隨機的。",
      en: "From 0–0–2 until somebody wins, with every rally left to chance.",
    },
    start: newGame,
  },
];

export const SCENARIO_BY_ID: Record<string, Scenario> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
