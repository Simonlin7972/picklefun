import { COURT } from "./court";
import type { V3 } from "./trajectory";

/** Team A plays on the near side (z > 0), team B on the far side. */
export type Team = "A" | "B";
/** A team's two players. */
export type Slot = 0 | 1;

export type ScoreEvent =
  | { kind: "start" }
  /** A game picked up partway through, to show one situation. */
  | { kind: "setup" }
  /** The serving team won the rally and scored. */
  | { kind: "point"; team: Team }
  /** The first server lost the rally, so the partner serves. */
  | { kind: "secondServer"; team: Team }
  /** The serving team has used up its servers, so the serve goes to `to`. */
  | { kind: "sideOut"; to: Team; opening: boolean }
  | { kind: "win"; team: Team };

/** A doubles game with side-out scoring: only the serving team can score. */
export type Game = {
  score: Record<Team, number>;
  serving: Team;
  /** 1 or 2: which of the serving team's two service turns this is. */
  serverNumber: 1 | 2;
  /** The player on the serving team who is serving. */
  server: Slot;
  /** Which player of each team stands on that team's right-hand court. */
  right: Record<Team, Slot>;
  winner: Team | null;
  /** The score that wins, with a two-point lead: 11 in the lessons, 7 for a short game. */
  winAt: number;
  /** True until the first side out: the team that serves first gets only one server. */
  firstTurn: boolean;
  /** What the last rally changed, for the explanation. */
  event: ScoreEvent;
};

export const WIN_AT = 11;
export const WIN_BY = 2;

export const otherTeam = (t: Team): Team => (t === "A" ? "B" : "A");
const otherSlot = (s: Slot): Slot => (s === 0 ? 1 : 0);

/**
 * The game opens at 0-0-2: the first serving team gets only one server, the player who
 * starts in its right-hand court. `right` names who starts on the right for each team.
 */
export function newGame(serving: Team = "A", right: Record<Team, Slot> = { A: 0, B: 0 }, winAt: number = WIN_AT): Game {
  return {
    score: { A: 0, B: 0 },
    serving,
    serverNumber: 2,
    server: right[serving],
    right: { ...right },
    winner: null,
    winAt,
    firstTurn: true,
    event: { kind: "start" },
  };
}

/**
 * A game at the given score, with the serve just won back by `serving`. Each team's
 * starting right-hand player is back on the right whenever that team's score is even.
 */
export function gameAt(score: Record<Team, number>, serving: Team, winAt: number = WIN_AT): Game {
  const right: Record<Team, Slot> = { A: score.A % 2 === 0 ? 0 : 1, B: score.B % 2 === 0 ? 0 : 1 };
  return { score, serving, serverNumber: 1, server: right[serving], right, winner: null, winAt, firstTurn: false, event: { kind: "setup" } };
}

export function rallyWon(g: Game, winner: Team): Game {
  if (g.winner) return g;
  if (winner === g.serving) {
    const score = { ...g.score, [winner]: g.score[winner] + 1 };
    const won = score[winner] >= g.winAt && score[winner] - score[otherTeam(winner)] >= WIN_BY;
    return {
      ...g,
      score,
      // The same server keeps serving, from the other side: the partners swap courts.
      right: { ...g.right, [winner]: otherSlot(g.right[winner]) },
      winner: won ? winner : null,
      event: won ? { kind: "win", team: winner } : { kind: "point", team: winner },
    };
  }
  if (g.serverNumber === 1) {
    // Nobody moves; the partner serves from the court they are already in.
    return { ...g, serverNumber: 2, server: otherSlot(g.server), event: { kind: "secondServer", team: g.serving } };
  }
  const to = otherTeam(g.serving);
  // After a side out, whoever stands in the right-hand court serves first.
  return {
    ...g,
    serving: to,
    serverNumber: 1,
    server: g.right[to],
    firstTurn: false,
    event: { kind: "sideOut", to, opening: g.firstTurn },
  };
}

/** The score as it is called out: serving team, receiving team, server number. */
export const callOf = (g: Game): [number, number, 1 | 2] => [g.score[g.serving], g.score[otherTeam(g.serving)], g.serverNumber];

export const serverOnRight = (g: Game): boolean => g.right[g.serving] === g.server;

/** The serve goes diagonally, so a server in the right court serves to the player in the other right court. */
export function receiverOf(g: Game): Slot {
  const receiving = otherTeam(g.serving);
  return serverOnRight(g) ? g.right[receiving] : otherSlot(g.right[receiving]);
}

export type Role = "server" | "serverPartner" | "receiver" | "receiverPartner";

export function roleOf(g: Game, team: Team, slot: Slot): Role {
  if (team === g.serving) return slot === g.server ? "server" : "serverPartner";
  return slot === receiverOf(g) ? "receiver" : "receiverPartner";
}

const { halfL, nvz } = COURT;

/** How far from the net each role stands as the serve is hit. */
const DEPTH: Record<Role, number> = {
  server: halfL + 0.55,
  // Both stay back: the return has to bounce before the serving side may hit it.
  serverPartner: halfL + 0.35,
  receiver: halfL + 0.35,
  // Already at the kitchen line, since this player does not have to wait for a bounce.
  receiverPartner: nvz + 0.45,
};

/** +1 for the near team, -1 for the far team: the two sides mirror each other. */
export const sideOf = (team: Team) => (team === "A" ? 1 : -1);

export function standOf(g: Game, team: Team, slot: Slot): V3 {
  const side = sideOf(team);
  const onRight = g.right[team] === slot;
  // The near team faces -z, so its right-hand court is at +x.
  return [(onRight ? 1 : -1) * side * 1.55, 0, side * DEPTH[roleOf(g, team, slot)]];
}

/** The service court the serve must land in, as a rectangle on the floor. */
export function targetCourt(g: Game): { x: number; z: number; w: number; d: number } {
  const receiving = otherTeam(g.serving);
  const [x] = standOf(g, receiving, receiverOf(g));
  return {
    x: (Math.sign(x) * COURT.halfW) / 2,
    z: (sideOf(receiving) * (halfL + nvz)) / 2,
    w: COURT.halfW,
    d: halfL - nvz,
  };
}

/** Players are named A and B on the near team, C and D on the far team, so names never clash with server numbers. */
export const playerName = (team: Team, slot: Slot): string => (team === "A" ? ["A", "B"] : ["C", "D"])[slot];

export const PLAYERS: { team: Team; slot: Slot }[] = [
  { team: "A", slot: 0 },
  { team: "A", slot: 1 },
  { team: "B", slot: 0 },
  { team: "B", slot: 1 },
];
