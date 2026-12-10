import type { Team } from "./scoring";
import type { Bilingual } from "./zones";

/** The two teams' names and colours, the same in the 3D lessons and on the scoreboard. */
export const TEAM: Record<Team, { name: Bilingual; color: string }> = {
  A: { name: { zh: "橘隊", en: "Orange", ja: "オレンジ", vi: "Đội Cam", es: "Naranja" }, color: "#f0673a" },
  B: { name: { zh: "藍隊", en: "Blue", ja: "ブルー", vi: "Đội Xanh", es: "Azul" }, color: "#1f9aa6" },
};
