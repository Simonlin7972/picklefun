import { describe, expect, it } from "vitest";
import type { Call } from "./drills";
import { Match, type MatchSpec } from "./match";
import type { Swipe } from "./shot";

const H = 800;
const STEP = 1 / 60;
/** A steady drive down the middle. */
const drive: Swipe = { dx: 0, dy: -0.35 * H, ms: 130, h: H };
/** A deep serve slanted across to the diagonal court, from the right (+x) or the left. */
const serve = (fromRight: boolean): Swipe => {
  const a = (25 * Math.PI) / 180;
  return { dx: (fromRight ? -1 : 1) * Math.sin(a) * 0.42 * H, dy: -Math.cos(a) * 0.42 * H, ms: 150, h: H };
};
/** A serve straight ahead, into the wrong court. */
const straight: Swipe = { dx: 0, dy: -0.42 * H, ms: 150, h: H };

/** What to do with a ball coming to you: a swipe, or wait (for the bounce after a chance to volley). */
type Bot = (m: Match, volley: boolean, serving: boolean) => Swipe | "wait";

/** A good player: serves across, always lets a ball bounce, drives it back. */
const steady: Bot = (m, volley, serving) => (serving ? serve(m.pos[m.receiver][0] > 0) : volley ? "wait" : drive);

function run(spec: MatchSpec, bot: Bot, seed = 3, limit = 1500) {
  const m = new Match();
  let t = 0;
  m.startMatch(spec, 0, seed);
  const calls: Call[] = [];
  const scores: string[] = [];
  let seen = 0;
  let point = 0;
  while (!m.over && t < limit) {
    m.update((t += STEP));
    if (m.call && m.call.id !== seen) {
      seen = m.call.id;
      calls.push(m.call);
    }
    if (m.pointNo !== point) {
      point = m.pointNo;
      scores.push(m.called.join("-"));
    }
    const c = m.contact;
    if (c && m.toYou && !m.swung && t >= c.at) {
      const s = bot(m, c.volley, m.tossed);
      if (s !== "wait") m.swipe(s, t);
    }
  }
  return { m, calls, scores, t };
}

describe("match", () => {
  it("plays a whole singles game to 7, won by two, with the score called in two numbers", () => {
    const { m, scores } = run({ to: 7, mode: "singles", level: "easy" }, steady);
    expect(m.over).toBe(true);
    const { A, B } = m.board.score;
    expect(Math.max(A, B)).toBeGreaterThanOrEqual(7);
    expect(Math.abs(A - B)).toBeGreaterThanOrEqual(2);
    expect(m.board.winner).toBe(A > B ? "A" : "B");
    expect(scores[0]).toBe("0-0");
    expect(scores.every((s) => s.split("-").length === 2)).toBe(true);
    expect(m.tally.points).toBe(scores.length);
  });

  it("plays doubles to 11 from 0-0-2, three numbers called", () => {
    const { m, scores } = run({ to: 11, mode: "doubles", level: "easy" }, steady, 5, 3000);
    expect(m.over).toBe(true);
    expect(scores[0]).toBe("0-0-2");
    expect(scores.every((s) => s.split("-").length === 3)).toBe(true);
    expect(Math.max(m.board.score.A, m.board.score.B)).toBeGreaterThanOrEqual(11);
  });

  it("serves from the right on the server's even score and the left on an odd one", () => {
    const m = new Match();
    let t = 0;
    m.startMatch({ to: 7, mode: "singles", level: "easy" }, 0, 3);
    const seen: { server: number; right: boolean }[] = [];
    let point = 0;
    while (!m.over && t < 900) {
      m.update((t += STEP));
      if (m.pointNo !== point) {
        point = m.pointNo;
        const g = m.board;
        const x = m.pos[m.server][0];
        // The near side's right is +x, the far side's -x.
        seen.push({ server: g.score[g.serving], right: (g.serving === "A" ? x : -x) > 0 });
      }
      const c = m.contact;
      if (c && m.toYou && !m.swung && t >= c.at) {
        const s = steady(m, c.volley, m.tossed);
        if (s !== "wait") m.swipe(s, t);
      }
    }
    expect(seen.length).toBeGreaterThan(5);
    expect(seen.every((s) => s.right === (s.server % 2 === 0))).toBe(true);
  });

  it("calls a serve into the wrong court a fault, explained the first time only", () => {
    const { m, calls } = run({ to: 7, mode: "singles", level: "easy" }, (m, volley, serving) => (serving ? straight : volley ? "wait" : drive), 3, 900);
    const mine = calls.filter((c) => c.code === "serve" && !c.them);
    expect(mine.length).toBeGreaterThan(1);
    expect(mine[0].verdict?.code).toBe("wrongCourt");
    expect(mine[0].brief).toBe(false);
    expect(mine.slice(1).every((c) => c.brief)).toBe(true);
    expect(m.tally.faults.serve).toBe(mine.length);
    expect(m.tally.servesIn).toBe(0);
    // Never able to win a point on its own serve, the near side never scores.
    expect(m.board.score.A).toBe(0);
  });

  it("calls a volley of the return or the third ball a two-bounce fault", () => {
    const { calls, m } = run({ to: 7, mode: "singles", level: "easy" }, (m, volley, serving) => (serving ? serve(m.pos[m.receiver][0] > 0) : drive), 4, 600);
    const bounce = calls.filter((c) => c.code === "bounce");
    expect(bounce.length).toBeGreaterThan(0);
    expect(m.tally.faults.bounce).toBe(bounce.length);
  });

  it("lets the opponent fault a serve now and then, against them", () => {
    let theirs = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) theirs += run({ to: 11, mode: "singles", level: "easy" }, steady, seed, 2000).m.tally.theirFaults;
    expect(theirs).toBeGreaterThan(0);
  });

  it("is played as the real thing: no power shots, no multiplier", () => {
    const { m } = run({ to: 7, mode: "singles", level: "normal" }, steady);
    expect(m.stats.specials).toBe(0);
    expect(m.power).toBe(0);
    expect(m.score).toBe(0);
  });

  it("goes back to the practice game and the levels with no match left behind", () => {
    const m = new Match();
    m.startMatch({ to: 7, mode: "doubles", level: "hard" }, 0, 1);
    m.begin(1, 2);
    expect(m.match).toBe(null);
    m.startMatch({ to: 7, mode: "singles", level: "hard" }, 2, 1);
    m.play("serve", 3, 1);
    expect(m.match).toBe(null);
    expect(m.drill).toBe("serve");
  });
});
