import { describe, expect, it } from "vitest";
import { calledScore, callOf, newGame, newSinglesGame, rallyWon, receiverOf, serverOnRight, type Game, type Team } from "./scoring";

/** One line per state, in the columns of the scoreboard PRD's rotation table (§12.1). */
const row = (g: Game) => {
  const name = (t: Team, slot: number) => `${t}${slot + 1}`;
  const receiving: Team = g.serving === "A" ? "B" : "A";
  return [
    `${g.score.A}:${g.score.B}`,
    `${g.serving}/${name(g.serving, g.server)}`,
    `#${g.serverNumber}`,
    serverOnRight(g) ? "右" : "左",
    callOf(g).join("-"),
    `接:${name(receiving, receiverOf(g))}`,
  ].join(" ");
};

const play = (g: Game, winners: Team[]) => winners.reduce(rallyWon, g);

describe("conventional doubles side-out scoring", () => {
  it("follows the PRD rotation table rally by rally (ENG-01, ENG-04)", () => {
    const expected = [
      "0:0 A/A1 #2 右 0-0-2 接:B1",
      "1:0 A/A1 #2 左 1-0-2 接:B2",
      "2:0 A/A1 #2 右 2-0-2 接:B1",
      "2:0 B/B1 #1 右 0-2-1 接:A1",
      "2:1 B/B1 #1 左 1-2-1 接:A2",
      "2:1 B/B2 #2 右 1-2-2 接:A1",
      "2:1 A/A1 #1 右 2-1-1 接:B2",
      "3:1 A/A1 #1 左 3-1-1 接:B1",
      "3:1 A/A2 #2 右 3-1-2 接:B2",
      "3:1 B/B2 #1 右 1-3-1 接:A2",
      "3:2 B/B2 #1 左 2-3-1 接:A1",
      "3:2 B/B1 #2 右 2-3-2 接:A2",
      "3:2 A/A2 #1 右 3-2-1 接:B1",
    ];
    const winners: Team[] = ["A", "A", "B", "B", "A", "A", "A", "B", "B", "B", "A", "A"];
    let g = newGame();
    const rows = [row(g)];
    for (const w of winners) {
      g = rallyWon(g, w);
      rows.push(row(g));
    }
    expect(rows).toEqual(expected);
  });

  it("sides out at once when the first serving team loses the opening rally (ENG-02)", () => {
    expect(row(rallyWon(newGame(), "B"))).toBe("0:0 B/B1 #1 右 0-0-1 接:A1");
  });

  it("opens with whichever team and players were chosen (ENG-03)", () => {
    const g = newGame("B", { A: 0, B: 1 });
    expect(row(g)).toBe("0:0 B/B2 #2 右 0-0-2 接:A1");
    // B's only server loses: the serve goes to whoever is on A's right.
    expect(row(rallyWon(g, "A"))).toBe("0:0 A/A1 #1 右 0-0-1 接:B2");
  });

  it("ends at 11 with a two-point lead (ENG-07)", () => {
    const g: Game = { ...newGame(), score: { A: 10, B: 9 }, serverNumber: 1, firstTurn: false };
    const won = rallyWon(g, "A");
    expect(won.score).toEqual({ A: 11, B: 9 });
    expect(won.winner).toBe("A");
    // No rally counts once the game is over.
    expect(rallyWon(won, "B")).toBe(won);
  });

  it("plays on past 11 until someone leads by two, with no cap (ENG-08, ENG-09, ENG-11)", () => {
    const at = (A: number, B: number, serving: Team): Game => ({ ...newGame(serving), score: { A, B }, serverNumber: 1, firstTurn: false });
    expect(rallyWon(at(10, 10, "A"), "A").winner).toBeNull();
    expect(play(at(10, 10, "A"), ["A", "A"]).winner).toBe("A");
    expect(play(at(11, 12, "A"), ["A", "A"]).winner).toBeNull();
    expect(play(at(11, 12, "A"), ["A", "A", "A"]).winner).toBe("A");
    const long = play(at(20, 20, "B"), ["B", "B"]);
    expect(long.score).toEqual({ A: 20, B: 22 });
    expect(long.winner).toBe("B");
  });

  it("plays a 7-point game to 7 with a two-point lead", () => {
    const at = (A: number, B: number): Game => ({ ...newGame("A", { A: 0, B: 0 }, 7), score: { A, B }, serverNumber: 1, firstTurn: false });
    expect(rallyWon(at(6, 5), "A").winner).toBe("A");
    expect(rallyWon(at(6, 6), "A").winner).toBeNull();
    expect(play(at(7, 6), ["A"]).winner).toBe("A");
    // The lessons' default is still 11.
    expect(newGame().winAt).toBe(11);
  });

  it("never scores for the receiving team (ENG-10)", () => {
    const g: Game = { ...newGame(), score: { A: 10, B: 10 }, serverNumber: 1, firstTurn: false };
    expect(rallyWon(g, "B").score).toEqual({ A: 10, B: 10 });
  });
});

describe("singles side-out scoring", () => {
  it("serves from the right on an even score and the left on an odd one, the receiver diagonally across", () => {
    let g = newSinglesGame("A", 11);
    expect(calledScore(g)).toEqual([0, 0]);
    expect(serverOnRight(g)).toBe(true);
    expect(receiverOf(g)).toBe(0);
    g = rallyWon(g, "A");
    expect(calledScore(g)).toEqual([1, 0]);
    expect(serverOnRight(g)).toBe(false);
    expect(receiverOf(g)).toBe(0);
    g = rallyWon(g, "A");
    expect(serverOnRight(g)).toBe(true);
  });

  it("hands the serve straight over when the receiver wins, with no second server", () => {
    let g = newSinglesGame("A", 11);
    g = rallyWon(g, "A");
    g = rallyWon(g, "B");
    expect(g.serving).toBe("B");
    expect(g.serverNumber).toBe(1);
    expect(g.event).toEqual({ kind: "sideOut", to: "B", opening: false });
    // B has 0, even: from the right.
    expect(serverOnRight(g)).toBe(true);
    expect(calledScore(g)).toEqual([0, 1]);
    g = rallyWon(g, "B");
    expect(calledScore(g)).toEqual([1, 1]);
    expect(serverOnRight(g)).toBe(false);
    // The receiver loses nothing by winning a rally: the score stays, the serve changes.
    g = rallyWon(g, "A");
    expect(g.score).toEqual({ A: 1, B: 1 });
    expect(g.serving).toBe("A");
    expect(serverOnRight(g)).toBe(false);
  });

  it("is won at 7 or 11 only by two clear, playing on past 10-10", () => {
    let g = newSinglesGame("A", 7);
    g = play(g, Array(6).fill("A"));
    g = play(g, ["B", ...Array(6).fill("B")]);
    expect(g.score).toEqual({ A: 6, B: 6 });
    g = rallyWon(g, "B");
    expect(g.winner).toBe(null);
    expect(g.score).toEqual({ A: 6, B: 7 });
    // A wins the serve back, then scores: 7-7, and 8-7 is only one clear.
    g = play(g, ["A", "A"]);
    expect(g.score).toEqual({ A: 7, B: 7 });
    g = rallyWon(g, "A");
    expect(g.score).toEqual({ A: 8, B: 7 });
    expect(g.winner).toBe(null);
    g = rallyWon(g, "A");
    expect(g.winner).toBe("A");
    expect(g.event).toEqual({ kind: "win", team: "A" });
    expect(rallyWon(g, "B")).toBe(g);
  });

  it("leaves doubles calling three numbers", () => {
    expect(calledScore(newGame("A"))).toEqual([0, 0, 2]);
  });
});
