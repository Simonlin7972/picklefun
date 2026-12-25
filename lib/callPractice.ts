import { callOf, gameAt, newGame, otherTeam, rallyWon, type Game } from "./scoring";

/**
 * The score-calling practice inside the scoring article: a call, who won the rally, and four
 * calls to choose the next one from. The questions are fixed rather than drawn at random, so
 * the page is the same on the server and in the browser, and a round always covers a point,
 * a second server and both kinds of side out.
 */
export type CallQuestion = {
  /** The call before the rally, as "4-2-1". */
  before: string;
  /** Whether the serving side won the rally. */
  servingWon: boolean;
  options: string[];
  correct: string;
  why: "point" | "secondServer" | "sideOut" | "openingSideOut";
};

type Call = [number, number, number];
const text = (c: Call) => c.join("-");

/** Three calls beginners commonly give instead of the right one, starting the list at a different mistake each time. */
function options(before: Game, after: Game, turn: number): string[] {
  const [a, b, n] = callOf(after);
  const other = n === 1 ? 2 : 1;
  const wrong: Call[] = [callOf(before), [b, a, n], [a, b, other], [a + 1, b, n], [a, b + 1, n], [b, a, other]];
  const right = text([a, b, n]);
  const rotated = wrong.map((_, i) => text(wrong[(i + turn) % wrong.length]));
  const picked = [...new Set(rotated)].filter((c) => c !== right).slice(0, 3);
  // In number order, so where the right one sits gives nothing away.
  return [right, ...picked].sort((x, y) => x.localeCompare(y, "en", { numeric: true }));
}

/** S: the serving side wins the rally; R: the receiving side does. */
function round(start: Game, rallies: string): CallQuestion[] {
  let game = start;
  return [...rallies].map((r, turn) => {
    const servingWon = r === "S";
    const next = rallyWon(game, servingWon ? game.serving : otherTeam(game.serving));
    const { event } = next;
    const question: CallQuestion = {
      before: text(callOf(game)),
      servingWon,
      options: options(game, next, turn),
      correct: text(callOf(next)),
      why: event.kind === "sideOut" ? (event.opening ? "openingSideOut" : "sideOut") : event.kind === "secondServer" ? "secondServer" : "point",
    };
    game = next;
    return question;
  });
}

/** From the opening 0-0-2, then from the middle of a game. */
export const CALL_ROUNDS: CallQuestion[][] = [round(newGame(), "RSSRSRSR"), round(gameAt({ A: 6, B: 4 }, "A"), "RSRSSRRS")];
