import type { Team } from "./scoring";
import type { Bilingual } from "./zones";
import { TEAM_COLOR } from "./tokens";

/** The two teams' names and colours, the same in the 3D lessons and on the scoreboard. */
export const TEAM: Record<Team, { name: Bilingual; color: string }> = {
  A: { name: { zh: "橘隊", en: "Orange", ja: "オレンジ", vi: "Đội Cam", es: "Naranja", ko: "오렌지 팀" }, color: TEAM_COLOR.a },
  B: { name: { zh: "藍隊", en: "Blue", ja: "ブルー", vi: "Đội Xanh", es: "Azul", ko: "블루 팀" }, color: TEAM_COLOR.b },
};
