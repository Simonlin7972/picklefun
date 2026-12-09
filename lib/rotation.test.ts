import { describe, expect, it } from "vitest";
import { addPlayer, begin, lineup, parseNames, record, removePlayer, startSession, stats, swap, toggleRest, type Pair, type Session } from "./rotation";

const T = "2026-12-10T12:00:00.000Z";
const NAMES = ["A", "B", "C", "D", "E", "F", "G", "H"];

const name = (s: Session, id: string) => s.players.find((p) => p.id === id)!.name;
const pairName = (s: Session, p: Pair) => p.map((id) => name(s, id)).sort().join("");

/** Plays the next game, with the pair named `won` winning (or null for a stopped game). */
function play(s: Session, won: string | null, matchId = `m${s.games.length + 1}`) {
  const l = lineup(s)!;
  const started = begin(s, matchId, l);
  const winner = won === null ? null : pairName(s, l.A) === won ? "A" : pairName(s, l.B) === won ? "B" : undefined;
  if (winner === undefined) throw new Error(`${won} is not on court: ${pairName(s, l.A)} v ${pairName(s, l.B)}`);
  return { lineup: [pairName(s, l.A), pairName(s, l.B)].sort(), session: record(started, winner) };
}

describe("taking turns on one court", () => {
  it("follows the worked example in docs/rotation-plan.md §4", () => {
    const winners = ["AB", "AB", "DH", "DH", "BC", "EH", "EH", "BF", "AE", "AE"];
    const expected = [
      ["AB", "CD"],
      ["AB", "EF"],
      ["CG", "DH"],
      ["AE", "DH"],
      ["BC", "FG"],
      ["BC", "EH"],
      ["AD", "EH"],
      ["BF", "CG"],
      ["AE", "BF"],
      ["AE", "DH"],
    ];
    let s = startSession(NAMES, 11, "night", T);
    winners.forEach((w, i) => {
      const r = play(s, w);
      expect(r.lineup, `game ${i + 1}`).toEqual(expected[i]);
      s = r.session;
    });
  });

  it("lets the pair coming on serve, and starts fresh pairs with no streak", () => {
    let s = startSession(NAMES, 11, "night", T);
    expect(lineup(s)).toMatchObject({ firstServing: "A", streak: 0 });
    s = play(s, "AB").session;
    expect(lineup(s)).toMatchObject({ firstServing: "B", streak: 1 });
    expect(pairName(s, lineup(s)!.A)).toBe("AB");
  });

  it("never keeps anyone on for more than two games or off for more than three, over a long night", () => {
    let s = startSession(NAMES, 11, "night", T);
    const onStreak: Record<string, number> = {};
    const offStreak: Record<string, number> = {};
    let seed = 7;
    for (let g = 0; g < 200; g++) {
      const l = lineup(s)!;
      const on = [...l.A, ...l.B];
      for (const p of s.players) {
        const playing = on.includes(p.id);
        onStreak[p.id] = playing ? (onStreak[p.id] ?? 0) + 1 : 0;
        offStreak[p.id] = playing ? 0 : (offStreak[p.id] ?? 0) + 1;
        expect(onStreak[p.id]).toBeLessThanOrEqual(2);
        expect(offStreak[p.id]).toBeLessThanOrEqual(3);
      }
      seed = (seed * 48271) % 2147483647;
      s = record(begin(s, `m${g}`, l), seed % 2 ? "A" : "B");
    }
    const played = stats(s).map((p) => p.played);
    expect(Math.max(...played) - Math.min(...played)).toBeLessThanOrEqual(15);
  });

  it("sends both pairs to the queue when a game is stopped", () => {
    let s = startSession(NAMES, 11, "night", T);
    s = play(s, "AB").session;
    const stopped = play(s, null).session;
    expect(stopped.holder).toBeNull();
    expect(stopped.games.at(-1)!.winner).toBeNull();
    // Those waiting come on; the stopped pairs queue behind them, challengers first.
    expect(stopped.waiting.map((id) => name(stopped, id))).toEqual(["G", "H", "C", "D", "E", "F", "A", "B"]);
  });

  it("adds latecomers to the back and skips resting players without losing their place", () => {
    let s = startSession(["A", "B", "C", "D", "E"], 7, "night", T);
    s = addPlayer(s, "Late");
    expect(s.waiting.map((id) => name(s, id))).toEqual(["A", "B", "C", "D", "E", "Late"]);
    s = toggleRest(s, "p2");
    expect([...lineup(s)!.A, ...lineup(s)!.B].map((id) => name(s, id))).toEqual(["A", "C", "D", "E"]);
    s = toggleRest(s, "p2");
    expect(pairName(s, lineup(s)!.A)).toBe("AB");
  });

  it("lets someone go home: from the queue, from the staying pair, or after the game they are in", () => {
    let s = startSession(NAMES, 11, "night", T);
    s = play(s, "AB").session;
    // A holder leaves: the partner waits at the front of the queue.
    const gone = removePlayer(s, "p1");
    expect(gone.holder).toBeNull();
    expect(name(gone, gone.waiting[0])).toBe("B");
    expect(stats(gone).find((p) => p.name === "A")).toMatchObject({ left: true, played: 1, won: 1 });

    // Someone on court now leaves once the game is filed.
    const l = lineup(s)!;
    let during = begin(s, "m2", l);
    during = removePlayer(during, "p5");
    const after = record(during, "B");
    expect(after.waiting).not.toContain("p5");
    expect(after.holder?.pair ?? []).not.toContain("p5");
  });

  it("lets two people swap: in the next game, or with someone waiting, and keeps that lineup as set", () => {
    let s = startSession(NAMES, 11, "night", T);
    const pairs = () => [pairName(s, lineup(s)!.A), pairName(s, lineup(s)!.B)].sort();
    // B and C trade places: A plays with C against B and D.
    s = swap(s, "p2", "p3");
    expect(pairs()).toEqual(["AC", "BD"]);
    // E comes in for D, and D takes E's place in the queue.
    s = swap(s, "p4", "p5");
    expect(pairs()).toEqual(["AC", "BE"]);
    expect(s.waiting.map((id) => name(s, id)).slice(0, 5)).toEqual(["A", "C", "B", "E", "D"]);
    s = play(s, "AC").session;
    expect(s.manual).toBeNull();

  });

  it("keeps the pair staying on, and keeps a hand-set challenger pair even if they were partners last game", () => {
    let s = startSession(NAMES, 11, "night", T);
    s = play(s, "AB").session; // C and D lose; E and F are up next
    expect(swap(s, "p1", "p5")).toBe(s);
    s = swap(s, "p5", "p3"); // C comes in for E
    s = swap(s, "p6", "p4"); // D comes in for F
    expect(lineup(s)).toMatchObject({ A: ["p1", "p2"], B: ["p3", "p4"], firstServing: "B", streak: 1 });
  });

  it("drops a hand-set lineup once someone in it rests or leaves", () => {
    let s = startSession(NAMES, 11, "night", T);
    s = swap(s, "p2", "p5");
    expect(pairName(s, lineup(s)!.A)).toBe("AE");
    s = toggleRest(s, "p5");
    expect([...lineup(s)!.A, ...lineup(s)!.B]).not.toContain("p5");
  });

  it("needs four free players", () => {
    const s = startSession(["A", "B", "C", "D"], 11, "night", T);
    expect(lineup(s)).not.toBeNull();
    expect(lineup(toggleRest(s, "p4"))).toBeNull();
  });

  it("reads typed names one per line or comma, numbering repeats", () => {
    expect(parseNames("小明\n阿華, Simon、 \n小明", (n) => n.trim())).toEqual(["小明", "阿華", "Simon", "小明 2"]);
  });
});
