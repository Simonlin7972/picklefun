import { describe, expect, it } from "vitest";
import type { Team } from "./scoring";
import { abortMatch, activeTimeout, addRally, archive, callTimeout, cancelTimeout, defaultSetup, endTimeout, enterScore, forget, lineup, load, parseHistory, rename, replay, scoreProblem, setFirstServing, startMatch, timeoutsLeft, undoRally, type Match } from "./scoreboard";
import { calledScore } from "./scoring";

const T = "2026-12-10T02:00:00.000Z";
const T2 = "2026-12-10T02:20:00.000Z";
const ROTATION: Team[] = ["A", "A", "B", "B", "A", "A", "A", "B", "B", "B", "A", "A"];
const played = (winners: Team[], m: Match = startMatch(defaultSetup(), T, "m1")) => winners.reduce((acc, w) => addRally(acc, w, T2), m);

describe("scoreboard matches", () => {
  it("undoes the whole rally, not just a point (EVT-01, EVT-02, EVT-03)", () => {
    const fresh = startMatch(defaultSetup(), T, "m1");
    expect(replay(undoRally(played(["A"]), T2))).toEqual(replay(fresh));
    expect(replay(undoRally(played(ROTATION.slice(0, 3)), T2))).toEqual(replay(played(ROTATION.slice(0, 2))));
    const back = replay(undoRally(played(ROTATION.slice(0, 5)), T2));
    expect([back.score, back.serving, back.server, back.serverNumber]).toEqual([{ A: 2, B: 1 }, "B", 0, 1]);
  });

  it("finishes on the winning rally and reopens when it is undone (EVT-04)", () => {
    const won = played(Array<Team>(11).fill("A"));
    expect(won.status).toBe("completed");
    expect(won.endedAt).toBe(T2);
    expect(replay(won).winner).toBe("A");
    // No more rallies once it is over.
    expect(addRally(won, "B", T2)).toBe(won);
    const reopened = undoRally(won, T2);
    expect(reopened.status).toBe("running");
    expect(reopened.endedAt).toBeNull();
    expect(replay(reopened).score).toEqual({ A: 10, B: 0 });
  });

  it("keeps a stopped match without a winner", () => {
    const stopped = abortMatch(played(["A", "A"]), T2);
    expect(stopped.status).toBe("aborted");
    expect(addRally(stopped, "A", T2)).toBe(stopped);
    expect(replay(stopped).winner).toBeNull();
  });

  it("files a match into the history, dropping one that never started", () => {
    const empty = { current: startMatch(defaultSetup(), T, "m0"), history: [] };
    expect(archive(empty, T2)).toEqual({ current: null, history: [] });
    const filed = archive({ current: played(["A"]), history: [] }, T2);
    expect(filed.history.map((m) => [m.id, m.status])).toEqual([["m1", "aborted"]]);
  });

  it("deletes one match from the history and leaves the one on screen", () => {
    const current = played(["B"]);
    const history = [{ ...played(["A"]), id: "h1" }, { ...played(["A", "A"]), id: "h2" }];
    const after = forget({ current, history }, "h1");
    expect(after.history.map((m) => m.id)).toEqual(["h2"]);
    expect(after.current).toBe(current);
    expect(forget({ current, history }, "missing").history).toHaveLength(2);
  });

  it("plays a 7-point match and loads older saves as 11-point games", () => {
    const short = played(["A", "A", "A", "A", "A", "A", "A"], startMatch({ ...defaultSetup(), winAt: 7 }, T, "m7"));
    expect(replay(short).winner).toBe("A");
    expect(short.status).toBe("completed");

    const old = played(["A"]);
    const json = JSON.stringify({ schemaVersion: 1, current: old, history: [] }).replace(',"winAt":11', "");
    expect(json).not.toContain("winAt");
    const store = new Map([["picklefun-score", json]]);
    globalThis.localStorage = { getItem: (k: string) => store.get(k) ?? null } as Storage;
    expect(load().current?.setup.winAt).toBe(11);
  });

  it("takes a final score typed in after the game, and lets it be corrected", () => {
    const T0 = "2026-12-10T12:00:00.000Z";
    let m = startMatch(defaultSetup(), T0, "typed");
    m = addRally(m, "A", T0);
    const done = enterScore(m, { A: 11, B: 8 }, T0);
    expect(done).toMatchObject({ status: "completed", rallies: [], final: { A: 11, B: 8 } });
    expect(replay(done)).toMatchObject({ score: { A: 11, B: 8 }, winner: "A" });
    // A typed score can be fixed; a game scored rally by rally cannot be overwritten.
    expect(replay(enterScore(done, { A: 9, B: 11 }, T0)).winner).toBe("B");
    const played = Array.from({ length: 11 }).reduce<Match>((g) => addRally(g, "A", T0), startMatch(defaultSetup(), T0, "played"));
    expect(enterScore(played, { A: 3, B: 11 }, T0)).toBe(played);
    // A tie is refused; an odd score is only a warning.
    expect(enterScore(m, { A: 10, B: 10 }, T0)).toBe(m);
    expect(scoreProblem({ A: 11, B: 10 }, 11)).toMatchObject({ block: false });
    expect(scoreProblem({ A: 14, B: 12 }, 11)).toBeNull();
    expect(scoreProblem({ A: 7, B: 3 }, 7)).toBeNull();
    expect(scoreProblem({ A: 15, B: 11 }, 11)).toMatchObject({ block: false });
    // It stays in the history like any other finished match.
    expect(archive({ current: done, history: [] }, T0).history[0].final).toEqual({ A: 11, B: 8 });
  });

  it("lets the other team serve first until the first rally, and names be fixed any time", () => {
    const T0 = "2026-12-10T12:00:00.000Z";
    let m = startMatch(defaultSetup(), T0, "quick");
    m = setFirstServing(m, "B");
    expect(replay(m).serving).toBe("B");
    m = addRally(m, "B", T0);
    expect(setFirstServing(m, "A")).toBe(m);
    m = rename(m, { teamNames: { A: "", B: "週三" }, players: { A: ["小明", ""], B: ["", ""] } });
    expect(m.setup.teamNames).toEqual({ A: "橘隊", B: "週三" });
    expect(m.setup.players.A).toEqual(["小明", defaultSetup().players.A[1]]);
    expect(replay(m).score.B).toBe(1);
  });

  it("plays to 15 and 21 with a two-point lead", () => {
    const to15 = startMatch({ ...defaultSetup(), winAt: 15 }, T, "m15");
    // A serves and wins 14 in a row; B takes the serve (A's opening turn has one server) and ties it.
    const tied = played([...Array<Team>(14).fill("A"), "B", ...Array<Team>(14).fill("B")], to15);
    expect(replay(tied).score).toEqual({ A: 14, B: 14 });
    expect(tied.status).toBe("running");
    // A wins the serve back from both of B's servers, then two points.
    const sixteen = played(["A", "A", "A", "A"], tied);
    expect(replay(sixteen).score).toEqual({ A: 16, B: 14 });
    expect(sixteen.status).toBe("completed");
    const to21 = played(Array<Team>(21).fill("A"), startMatch({ ...defaultSetup(), winAt: 21 }, T, "m21"));
    expect(replay(to21).winner).toBe("A");
  });

  it("plays singles: one name a side, a two-number call, no second server", () => {
    const setup = { ...defaultSetup(), singles: true };
    expect(lineup(setup, "A")).toEqual([setup.players.A[0]]);
    const m = startMatch(setup, T, "s1");
    expect(calledScore(replay(m))).toEqual([0, 0]);
    // The server loses the rally: the serve goes straight over.
    const sideOut = replay(played(["B"], m));
    expect([sideOut.serving, sideOut.score]).toEqual(["B", { A: 0, B: 0 }]);
    expect(calledScore(sideOut)).toEqual([0, 0]);
    // The server stands by their own score: odd on the left.
    const one = replay(played(["A"], m));
    expect(calledScore(one)).toEqual([1, 0]);
    expect(one.right.A).toBe(1);
    // A singles match survives a save and a reload.
    expect(parseHistory([played(["A"], m)])[0].setup.singles).toBe(true);
  });

  it("allows two time-outs a team at 11 and 15, three at 21, and takes back one called by mistake", () => {
    const m = played(["A", "A"]);
    const once = callTimeout(m, "A", T2);
    expect(activeTimeout(once)?.team).toBe("A");
    expect(timeoutsLeft(once, "A")).toBe(1);
    expect(timeoutsLeft(once, "B")).toBe(2);
    // One at a time.
    expect(callTimeout(once, "B", T2)).toBe(once);
    const ended = endTimeout(once, T2);
    expect(activeTimeout(ended)).toBeNull();
    const twice = endTimeout(callTimeout(ended, "A", T2), T2);
    expect(timeoutsLeft(twice, "A")).toBe(0);
    expect(callTimeout(twice, "A", T2)).toBe(twice);
    // A mistaken one is given back.
    const mistake = cancelTimeout(callTimeout(twice, "B", T2));
    expect(timeoutsLeft(mistake, "B")).toBe(2);
    expect(timeoutsLeft(startMatch({ ...defaultSetup(), winAt: 21 }, T, "m21"), "A")).toBe(3);
    // None once the game is over, and the time-outs are kept with the match.
    const won = played(Array<Team>(11).fill("A"), twice);
    expect(callTimeout(won, "B", T2)).toBe(won);
    expect(parseHistory([won])[0].timeouts).toHaveLength(2);
  });
});
