import { otherTeam, receiverOf, roleOf, type Game, type Role, type Slot, type Team } from "@/lib/scoring";
import { playerName, type Setup } from "@/lib/scoreboard";
import { TEAM } from "@/lib/teams";
import type { Text } from "@/lib/i18n";
import { alpha, COLOR, COURT, PALETTE } from "@/lib/tokens";
import { useLang } from "../useLang";
import { PLAY } from "./copy/play";
import { teamName, textIn } from "./i18n";

export const TEAM_COLOR: Record<Team, string> = { A: TEAM.A.color, B: TEAM.B.color };

// The park court from the 3D lessons: royal blue, a paler kitchen, on green.
const PAINT = { surround: COURT.surround, court: COURT.surface, kitchen: COURT.kitchen, line: COURT.line, target: COURT.target };

// The court seen from above, net upright in the middle: 44 ft long, 20 ft wide, drawn 6 units to the foot.
const U = 6;
const PAD = 14;
const L = 44 * U;
const W = 20 * U;
const NVZ = 7 * U;
/** The picture's width to height, so a box can be sized to it with no space around. */
export const COURT_RATIO = `${L + PAD * 2} / ${W + PAD * 2}`;

/** Name tags in the same colours as the player tags over the 3D court. */
const TAG: Record<Role, { fill: string; text: string; ring: string | null; role: Text | null }> = {
  server: { fill: COLOR.accent, text: COLOR.onAccent, ring: null, role: PLAY.server },
  receiver: { fill: PALETTE.white, text: COLOR.onAccent, ring: null, role: PLAY.receiver },
  serverPartner: { fill: alpha(COLOR.page, 0.8), text: PALETTE.white, ring: alpha(PALETTE.white, 0.15), role: null },
  receiverPartner: { fill: alpha(COLOR.page, 0.8), text: PALETTE.white, ring: alpha(PALETTE.white, 0.15), role: null },
};

const ONE: Slot[] = [0];
const BOTH: Slot[] = [0, 1];

/** True when a team's right-hand court is the bottom half: the team on the left faces right. */
const rightIsBottom = (onLeft: boolean) => onLeft;

/** Where a player stands as the serve is hit, in the middle of their service court. */
function spot(onLeft: boolean, onRight: boolean): [number, number] {
  const x = onLeft ? 9 * U : L - 9 * U;
  const bottom = onRight === rightIsBottom(onLeft);
  return [PAD + x, PAD + (bottom ? 0.75 : 0.25) * W];
}

/** A rough width for a tag, since SVG text cannot be measured before it is drawn. */
const textWidth = (text: string, size: number) =>
  Array.from(text).reduce((w, ch) => w + (/[⺀-￿]/.test(ch) ? size : size * 0.6), 0);

const short = (name: string) => (Array.from(name).length > 6 ? `${Array.from(name).slice(0, 5).join("")}…` : name);

/**
 * Who serves, who receives and where all four stand. "Right" and "left" are as each
 * player sees it facing the net, which is why the serve crosses the court diagonally.
 */
export function CourtMini({ game, setup, leftTeam }: { game: Game; setup: Setup; leftTeam: Team }) {
  const lang = useLang();
  const t = textIn(lang);
  const receiving = otherTeam(game.serving);
  const receiver = receiverOf(game);
  const at = (team: Team, slot: Slot) => spot(team === leftTeam, game.right[team] === slot);
  const from = at(game.serving, game.server);
  const to = at(receiving, receiver);

  // The service court the serve must land in.
  const receiverOnLeft = receiving === leftTeam;
  const targetBottom = (game.right[receiving] === receiver) === rightIsBottom(receiverOnLeft);
  const target = { x: receiverOnLeft ? 0 : L / 2 + NVZ, y: targetBottom ? W / 2 : 0, w: L / 2 - NVZ, h: W / 2 };

  const side = (team: Team, slot: Slot) => t(game.right[team] === slot ? PLAY.right : PLAY.left);
  const other = (slot: Slot) => (1 - slot) as Slot;
  const label = t(setup.singles ? PLAY.courtLabelSingles : PLAY.courtLabel, {
    a: teamName(setup.teamNames.A, "A", lang),
    a1: playerName(setup, "A", game.right.A),
    a2: playerName(setup, "A", other(game.right.A)),
    b: teamName(setup.teamNames.B, "B", lang),
    b1: playerName(setup, "B", game.right.B),
    b2: playerName(setup, "B", other(game.right.B)),
    server: playerName(setup, game.serving, game.server),
    side: side(game.serving, game.server),
    receiver: playerName(setup, receiving, receiver),
  });

  return (
    <svg viewBox={`0 0 ${L + PAD * 2} ${W + PAD * 2}`} role="img" aria-label={label} className="h-full w-full">
      <rect width={L + PAD * 2} height={W + PAD * 2} rx={14} fill={PAINT.surround} />
      <g transform={`translate(${PAD} ${PAD})`}>
        <rect width={L} height={W} fill={PAINT.court} />
        <rect x={L / 2 - NVZ} width={NVZ * 2} height={W} fill={PAINT.kitchen} />
        <rect {...{ x: target.x, y: target.y, width: target.w, height: target.h }} fill={PAINT.target} opacity={0.3} />
        <g fill="none" stroke={PAINT.line} strokeWidth={1.5}>
          <rect width={L} height={W} />
          <line x1={0} y1={W / 2} x2={L / 2 - NVZ} y2={W / 2} />
          <line x1={L / 2 + NVZ} y1={W / 2} x2={L} y2={W / 2} />
          <line x1={L / 2 - NVZ} y1={0} x2={L / 2 - NVZ} y2={W} />
          <line x1={L / 2 + NVZ} y1={0} x2={L / 2 + NVZ} y2={W} />
        </g>
        <line x1={L / 2} y1={-6} x2={L / 2} y2={W + 6} stroke={COURT.net} strokeWidth={3} strokeLinecap="round" />
      </g>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={PAINT.target} strokeWidth={2.5} strokeDasharray="6 5" strokeLinecap="round" />
      {(["A", "B"] as Team[]).flatMap((team) =>
        // Singles has one player a side: the first name of each team.
        (setup.singles ? ONE : BOTH).map((slot) => {
          const [x, y] = at(team, slot);
          const playerRole = roleOf(game, team, slot);
          const tag = TAG[playerRole];
          const name = short(playerName(setup, team, slot));
          const role = tag.role ? t(setup.singles && playerRole === "server" ? PLAY.serverSingles : tag.role, { n: game.serverNumber }) : "";
          const size = 10.5;
          const roleSize = 9.5;
          const w = 23 + textWidth(name, size) + (role ? 4 + textWidth(role, roleSize) : 0);
          // A long name slides inwards rather than running off the edge of the picture.
          const cx = Math.min(Math.max(x, w / 2 + 2), L + PAD * 2 - w / 2 - 2);
          return (
            <g key={`${team}${slot}`} transform={`translate(${cx} ${y})`}>
              <rect x={-w / 2} y={-10.5} width={w} height={21} rx={10.5} fill={tag.fill} stroke={tag.ring ?? "none"} strokeWidth={tag.ring ? 1.5 : 0} />
              <circle cx={-w / 2 + 10.5} cy={0} r={3.5} fill={TEAM[team].color} />
              <text x={-w / 2 + 17.5} y={3.7} fontSize={size} fontWeight={700} fill={tag.text}>
                {name}
                {role && (
                  <tspan dx={4} fontSize={roleSize} fontWeight={500}>
                    {role}
                  </tspan>
                )}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}
