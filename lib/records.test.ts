import { describe, expect, it } from "vitest";
import { begin, lineup, record, startSession } from "./rotation";
import { backupText, mergeRecords, nightOf, renameInRecords, pairRecords, playerRecords, readBackup, resultsOf, type Night } from "./records";
import { defaultSetup, enterScore, startMatch, type Match } from "./scoreboard";

const T = "2026-12-11T12:00:00.000Z";

function match(id: string, at: string, A: [string, string], B: [string, string], score: { A: number; B: number }): Match {
  const setup = { ...defaultSetup(), players: { A, B } };
  return enterScore(startMatch(setup, at, id), score, at);
}

describe("records", () => {
  it("keeps a rotation night by names, and counts a scored rotation game once", () => {
    let s = startSession(["Amy", "Bob", "Cat", "Dan"], 11, "night1", T, { mode: "mixer" });
    s = record(begin(s, "g1", lineup(s)!), "A");
    s = record(begin(s, "g2", lineup(s)!), null);
    const night = nightOf(s, T)!;
    expect(night.games).toHaveLength(2);
    expect(night.games[0].A.every((n) => ["Amy", "Bob", "Cat", "Dan"].includes(n))).toBe(true);
    expect(nightOf(startSession(["a", "b", "c", "d"], 11, "x", T), T)).toBeNull();

    // g1 was also scored on the phone: the match counts, the night's copy does not.
    const scored = match("g1", T, night.games[0].A, night.games[0].B, { A: 11, B: 5 });
    const results = resultsOf([scored], [night]);
    expect(results.map((r) => r.id)).toEqual(["g1"]); // g2 had no winner
  });

  it("counts each named player's games and wins, and pairs who played together", () => {
    const history = [
      match("m1", "2026-12-01T10:00:00Z", ["Amy", "Bob"], ["Cat", "Dan"], { A: 11, B: 7 }),
      match("m2", "2026-12-02T10:00:00Z", ["Amy", "Bob"], ["Cat", "Dan"], { A: 11, B: 9 }),
      match("m3", "2026-12-03T10:00:00Z", ["Amy", "Cat"], ["Bob", "Dan"], { A: 4, B: 11 }),
      match("m4", "2026-12-04T10:00:00Z", ["A", "B"], ["C", "D"], { A: 11, B: 0 }), // nobody named
    ];
    const players = playerRecords(resultsOf(history, []));
    expect(players.map((p) => `${p.name} ${p.won}/${p.played}`)).toEqual(["Bob 3/3", "Amy 2/3", "Dan 1/3", "Cat 0/3"]);
    expect(pairRecords(resultsOf(history, [])).map((p) => `${p.names.join("+")} ${p.won}/${p.played}`)).toEqual(["Amy+Bob 2/2", "Cat+Dan 0/2"]);
  });

  it("reads back its own backup and adds it without losing or doubling anything", () => {
    const m1 = match("m1", "2026-12-01T10:00:00Z", ["Amy", "Bob"], ["Cat", "Dan"], { A: 11, B: 7 });
    const m2 = match("m2", "2026-12-02T10:00:00Z", ["Amy", "Bob"], ["Cat", "Dan"], { A: 11, B: 9 });
    const night: Night = { id: "n1", startedAt: T, endedAt: T, mode: "mixer", courts: 2, games: [] };
    const file = backupText({ history: [m1, m2], friends: [{ name: "Amy", lastAt: T, times: 3, level: 3 }], nights: [night] }, T);
    const back = readBackup(file)!;
    expect(back.history.map((m) => m.id)).toEqual(["m1", "m2"]);
    expect(readBackup("{}")).toBeNull();
    expect(readBackup("not json")).toBeNull();

    const here = { history: [m2], friends: [{ name: "Amy", lastAt: "2026-12-20T00:00:00Z", times: 1 }], nights: [] };
    const { records, added } = mergeRecords(here, back);
    expect(records.history.map((m) => m.id)).toEqual(["m2", "m1"]);
    expect(records.friends).toEqual([{ name: "Amy", lastAt: "2026-12-20T00:00:00Z", times: 3, level: 3 }]);
    expect(added).toEqual({ matches: 1, friends: 0, nights: 1 });
  });
  it("carries a rename into past matches and nights, and lets two people swap names", () => {
    const m1 = match("m1", T, ["Amy", "Bob"], ["Cat", "Dan"], { A: 11, B: 5 });
    const m2 = match("m2", T, ["Eve", "Fay"], ["Gus", "Hal"], { A: 11, B: 9 });
    const night: Night = { id: "n1", startedAt: T, endedAt: T, mode: "mixer", courts: 1, games: [{ id: "g1", A: ["Amy", "Cat"], B: ["Bob", "Dan"], winner: "B" }] };
    const out = renameInRecords({ history: [m1, m2], nights: [night] }, { Amy: "Bob", Bob: "Amy", constructor: "x" });
    expect(out.history[0].setup.players).toEqual({ A: ["Bob", "Amy"], B: ["Cat", "Dan"] });
    expect(out.history[0].final).toEqual({ A: 11, B: 5 });
    expect(out.history[1]).toBe(m2);
    expect(out.nights[0].games[0]).toMatchObject({ A: ["Bob", "Cat"], B: ["Amy", "Dan"], winner: "B" });
    expect(playerRecords(resultsOf(out.history, out.nights)).find((p) => p.name === "Bob")).toMatchObject({ played: 2, won: 1 });
  });
  it("ranks by win rate, and puts those with too few games after everyone ranked", () => {
    const at = (n: number) => `2026-12-0${n}T12:00:00.000Z`;
    const history = [
      match("1", at(1), ["Amy", "Bob"], ["Cat", "Dan"], { A: 11, B: 3 }),
      match("2", at(2), ["Amy", "Cat"], ["Bob", "Dan"], { A: 3, B: 11 }),
      match("3", at(3), ["Amy", "Dan"], ["Bob", "Cat"], { A: 11, B: 3 }),
      match("4", at(4), ["Eve", "Amy"], ["Bob", "Cat"], { A: 11, B: 3 }),
    ];
    // Eve won her only game: 100%, but below everyone with three or more.
    expect(playerRecords(resultsOf(history, [])).map((p) => `${p.name} ${p.won}/${p.played}`)).toEqual(["Amy 3/4", "Dan 2/3", "Bob 2/4", "Cat 0/4", "Eve 1/1"]);
  });
});
