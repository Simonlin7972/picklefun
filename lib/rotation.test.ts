import { describe, expect, it } from "vitest";
import { addPlayer, begin, freeCourt, lineup, parseNames, record, removePlayer, setLevel, startSession, stats, swap, toggleRest, upcoming, type Level, type Pair, type Session } from "./rotation";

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

describe("mixer: everyone plays with everyone", () => {
  const names = (n: number) => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));

  /** Plays `games` games on one court, the next lineup each time, returning the night. */
  function night(n: number, games: number) {
    let s = startSession(names(n), 11, "night", T, { mode: "mixer" });
    for (let g = 0; g < games; g++) s = record(begin(s, `m${g}`, lineup(s)!), null);
    return s;
  }

  it("starts with the first four as typed, and pairs 1–2 against 3–4", () => {
    const s = startSession(NAMES, 11, "night", T, { mode: "mixer" });
    expect(lineup(s)).toMatchObject({ A: ["p1", "p2"], B: ["p3", "p4"], firstServing: "A", streak: 0 });
  });

  it("pairs everyone with everyone in the fewest games for 5 to 9 people, keeping games played even", () => {
    // Fewest games for every pair to partner once is n(n−1)/4, rounded up; 9 takes one game more.
    const fewest: Record<number, number> = { 5: 5, 6: 8, 7: 11, 8: 14, 9: 19 };
    for (const [n, games] of Object.entries(fewest).map(([n, g]) => [Number(n), g])) {
      const s = night(n, games);
      const partnered = new Set(s.games.flatMap((g) => [g.A, g.B].map((p) => [...p].sort().join())));
      expect(partnered.size, `${n} people`).toBe((n * (n - 1)) / 2);
      const played = stats(s).map((p) => p.played);
      expect(Math.max(...played) - Math.min(...played), `${n} people`).toBeLessThanOrEqual(1);
    }
  });

  it("never sits anyone out more than two games in a row or repeats a partner early, 5 to 12 people", () => {
    for (let n = 5; n <= 12; n++) {
      const s = night(n, 12);
      const sat: Record<string, number> = {};
      for (const g of s.games) {
        const on = [...g.A, ...g.B];
        for (const p of s.players) {
          sat[p.id] = on.includes(p.id) ? 0 : (sat[p.id] ?? 0) + 1;
          expect(sat[p.id], `${n} people`).toBeLessThanOrEqual(Math.ceil((n - 4) / 4) + 1);
        }
      }
      // While there are partners left to have, no one has the same partner twice.
      const firstGames = s.games.slice(0, Math.min(12, Math.floor((n - 1) / 2)));
      const pairs = firstGames.flatMap((g) => [g.A, g.B].map((p) => [...p].sort().join()));
      expect(new Set(pairs).size, `${n} people`).toBe(pairs.length);
    }
  });

  it("runs several courts at once, courts finishing when their games end, with games played kept close", () => {
    for (const [n, courts] of [
      [9, 2],
      [10, 2],
      [12, 2],
      [13, 3],
      [16, 3],
      [20, 4],
    ]) {
      let s = startSession(names(n), 11, "night", T, { mode: "mixer", courts });
      let seed = n * 31 + courts;
      const ends: Record<string, number> = {};
      let now = 0;
      for (let id = 0; now < 180; ) {
        while (freeCourt(s) && lineup(s)) {
          seed = (seed * 48271) % 2147483647;
          ends[`m${id}`] = now + 10 + (seed % 9); // a game takes 10 to 18 minutes
          s = begin(s, `m${id++}`, lineup(s)!, { scored: false });
        }
        expect(new Set(s.onCourt.map((g) => g.court)).size).toBe(s.onCourt.length);
        expect(s.onCourt.length).toBeLessThanOrEqual(courts);
        const done = s.onCourt.reduce((a, g) => (ends[g.matchId] < ends[a.matchId] ? g : a));
        now = ends[done.matchId];
        s = record(s, null, done.matchId);
      }
      const t = stats(s).map((p) => p.played + s.onCourt.filter((g) => [...g.A, ...g.B].includes(p.id)).length);
      expect(Math.max(...t) - Math.min(...t), `${n} people, ${courts} courts`).toBeLessThanOrEqual(2);
    }
  });

  it("says when the best next game repeats a partner, so the next court to finish can be waited for", () => {
    let s = startSession(names(8), 11, "night", T, { mode: "mixer", courts: 2 });
    s = begin(s, "m1", lineup(s)!);
    s = begin(s, "m2", lineup(s)!);
    // Only the four just off court 1 are free: they have three ways to pair up, then must repeat.
    for (let i = 3; i <= 5; i++) {
      s = record(s, null, s.onCourt.find((g) => g.court === 1)!.matchId);
      s = begin(s, `m${i}`, lineup(s)!);
    }
    s = record(s, null, "m5");
    expect(lineup(s)!.repeats).toBeGreaterThan(0);
    s = record(s, null, "m2"); // with all eight free, new partners again
    expect(lineup(s)!.repeats).toBe(0);
  });

  it("shows the next four while every court is busy, and never someone already playing", () => {
    let s = startSession(names(9), 11, "night", T, { mode: "mixer", courts: 2 });
    s = begin(s, "m1", lineup(s)!);
    s = begin(s, "m2", lineup(s)!, { scored: false });
    expect(s.onCourt.map((g) => g.court)).toEqual([1, 2]);
    expect(freeCourt(s)).toBeNull();
    expect(lineup(s)).toBeNull(); // only one person is free
    s = record(s, "A", "m2");
    const next = lineup(s)!;
    const busy = s.onCourt.flatMap((g) => [...g.A, ...g.B]);
    expect([...next.A, ...next.B].some((id) => busy.includes(id))).toBe(false);
    expect(freeCourt(s)).toBe(2);
    expect(s.games.at(-1)).toMatchObject({ matchId: "m2", court: 2, winner: "A" });
  });

  it("lists the games after the next one without changing the night", () => {
    const s = startSession(NAMES, 11, "night", T, { mode: "mixer" });
    const later = upcoming(s, 3);
    expect(later).toHaveLength(3);
    expect(s.games).toHaveLength(0);
    // Played out for real, the night goes the same way.
    let t = s;
    const real = [];
    for (let i = 0; i < 4; i++) {
      real.push(lineup(t)!);
      t = record(begin(t, `m${i}`, lineup(t)!), null);
    }
    expect(later).toEqual(real.slice(1));
  });

  it("counts a latecomer as having played as few as anyone, so they come on soon but not every game", () => {
    let s = night(8, 6); // everyone has played 3
    s = addPlayer(s, "Late");
    const late = s.players.at(-1)!;
    expect(late.base).toBe(3);
    const on: boolean[] = [];
    for (let g = 0; g < 6; g++) {
      const l = lineup(s)!;
      on.push([...l.A, ...l.B].includes(late.id));
      s = record(begin(s, `x${g}`, l), null);
    }
    expect(on.slice(0, 3)).toContain(true);
    expect(on.filter(Boolean).length).toBeLessThanOrEqual(4);
  });

  it("lets two free people swap, but not anyone on court, and drops the hand-set lineup once it starts", () => {
    let s = startSession(NAMES, 11, "night", T, { mode: "mixer", courts: 2 });
    s = swap(s, "p2", "p5");
    expect(lineup(s)!.A).toEqual(["p1", "p5"]);
    s = begin(s, "m1", lineup(s)!);
    expect(s.manual).toBeNull();
    expect(swap(s, "p1", "p6")).toBe(s);
    expect(toggleRest(s, "p1")).toBe(s);
  });

  it("lets someone on court go home after their game", () => {
    let s = startSession(NAMES, 11, "night", T, { mode: "mixer" });
    s = begin(s, "m1", lineup(s)!);
    s = removePlayer(s, "p1");
    expect(s.waiting).toContain("p1");
    s = record(s, "B", "m1");
    expect(s.waiting).not.toContain("p1");
    expect(stats(s).find((p) => p.id === "p1")).toMatchObject({ left: true, played: 1, won: 0, partners: 1 });
  });
});

describe("levels", () => {
  const levels = (names: string[], of: (i: number) => Level) => Object.fromEntries(names.map((n, i) => [n, of(i)]));

  it("splits four players coming on into even teams, in either way of taking turns", () => {
    // Two strong (A, B) and two new (C, D): not A·B against C·D.
    const lv = levels(["A", "B", "C", "D"], (i) => (i < 2 ? 3 : 1));
    for (const mode of ["winnerStays", "mixer"] as const) {
      const s = startSession(["A", "B", "C", "D"], 11, "night", T, { mode, levels: lv });
      const l = lineup(s)!;
      expect([pairName(s, l.A), pairName(s, l.B)].sort(), mode).not.toEqual(["AB", "CD"]);
    }
  });

  it("keeps new and strong players apart more often in a mixer, without anyone playing less", () => {
    const names = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    const lv = levels(names, (i) => (i % 2 ? 1 : 3)); // new and strong, alternating as they arrived
    const both = (withLevels: boolean) => {
      let s = startSession(names, 11, "night", T, { mode: "mixer", levels: withLevels ? lv : undefined });
      let mixed = 0;
      for (let g = 0; g < 20; g++) {
        const l = lineup(s)!;
        const ls = [...l.A, ...l.B].map((id) => lv[name(s, id)]);
        if (Math.min(...ls) !== Math.max(...ls)) mixed++;
        s = record(begin(s, `m${g}`, l), null);
      }
      const played = stats(s).map((p) => p.played);
      return { mixed, spread: Math.max(...played) - Math.min(...played) };
    };
    const off = both(false);
    const on = both(true);
    // Half new, half strong: partners still have to change, so about 18 of 20 games mix them without
    // levels and about 10 with.
    expect(on.mixed).toBeLessThanOrEqual(off.mixed * 0.6);
    expect(on.spread).toBeLessThanOrEqual(1);
  });

  it("takes levels at the start, for latecomers, and changed during the night", () => {
    let s = startSession(["A", "B", "C", "D"], 11, "night", T, { levels: { A: 3 } });
    expect(s.players.map((p) => p.level)).toEqual([3, undefined, undefined, undefined]);
    s = addPlayer(s, "Late", 1);
    expect(s.players.at(-1)!.level).toBe(1);
    s = setLevel(s, "p2", 1);
    expect(s.players[1].level).toBe(1);
  });
});
