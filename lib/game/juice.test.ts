import { describe, expect, it } from "vitest";
import { GameClock } from "./clock";
import { COMBO_STEP, LEVELS, LIVES, multFor, Practice, WINNER, type Tune } from "./practice";
import type { Swipe } from "./shot";

const H = 800;
const drive: Swipe = { dx: 0, dy: -0.35 * H, ms: 130, h: H };
const smash: Swipe = { dx: 0, dy: 200, ms: 90, h: H };
/** An opponent who never misses and digs out every power shot, for tests that count points exactly. */
const STEADY: Tune = { ...LEVELS.normal, err: [0, 0], save: 1 };

/** Plays `rallies` returns, each swung `late` seconds after the ideal moment. */
function play(p: Practice, rallies: number, late = 0) {
  let t = 0;
  p.begin(0);
  p.update(0);
  for (let i = 0; i < rallies; i++) {
    while (!(p.contact && p.hitter === "far")) p.update((t += 1 / 60));
    const at = p.contact.at + late;
    while (t + 1 / 60 < at) p.update((t += 1 / 60));
    p.swipe(p.ball(at)[1] > 1.8 ? smash : drive, at);
    p.update((t = at));
  }
}

describe("game clock", () => {
  it("runs with the page, stops for a hold and runs slow for slow motion", () => {
    const c = new GameClock();
    c.tick(10);
    c.tick(10.1);
    expect(c.now).toBeCloseTo(0.1);
    c.hold(10.1, 0.05);
    c.tick(10.15);
    expect(c.now).toBeCloseTo(0.1);
    c.slow(10.15, 0.5, 1);
    c.tick(10.25);
    expect(c.now).toBeCloseTo(0.15);
    c.tick(11.5);
    c.tick(11.6);
    expect(c.now).toBeGreaterThan(0.2);
  });

  it("maps a pointer event's time onto game time", () => {
    const c = new GameClock();
    c.tick(5);
    c.tick(5.05);
    expect(c.at(5.07)).toBeCloseTo(0.07);
  });
});

describe("combo scoring", () => {
  it("steps the multiplier up every few perfect hits, to three", () => {
    expect(multFor(0)).toBe(1);
    expect(multFor(COMBO_STEP - 1)).toBe(1);
    expect(multFor(COMBO_STEP)).toBe(2);
    expect(multFor(COMBO_STEP * 2)).toBe(3);
    expect(multFor(99)).toBe(3);
  });

  it("scores perfect returns double and builds a combo", () => {
    const p = new Practice(7);
    play(p, 4);
    expect(p.perfects).toBe(p.streak);
    // 2 + 2 + 2×2 + 2×2 once the combo kicks in, for the returns that went in.
    expect(p.score).toBeGreaterThan(p.streak * 2 - 1);
    expect(p.best).toBe(p.score);
    expect(p.fx.length).toBe(4);
    expect(p.fx.every((f) => f.grade === "perfect")).toBe(true);
  });

  it("scores a merely good return one point and keeps no combo", () => {
    const p = new Practice(7, STEADY);
    play(p, 3, 0.1);
    expect(p.perfects).toBe(0);
    expect(p.score).toBe(p.streak);
  });

  it("keeps the score when a rally is lost, but not the combo", () => {
    const p = new Practice(7, STEADY);
    play(p, 4);
    const score = p.score;
    let t = p.contact?.at ?? 0;
    for (let i = 0; i < 60 * 8 && p.lives === LIVES; i++) p.update((t += 1 / 60));
    expect(p.lives).toBe(LIVES - 1);
    expect(p.score).toBe(score);
    expect(p.perfects).toBe(0);
    expect(p.streak).toBe(0);
  });
});

describe("three lives", () => {
  /** Lets every ball go by until the game is over, or `seconds` pass. */
  function idle(p: Practice, from: number, seconds: number) {
    let t = from;
    for (let i = 0; i < 60 * seconds && !p.over; i++) p.update((t += 1 / 60));
    return t;
  }

  it("ends the game after the third ball is lost, and serves no more", () => {
    const p = new Practice(3);
    p.begin(0);
    p.update(0);
    const t = idle(p, 0, 30);
    expect(p.over).toBe(true);
    expect(p.lives).toBe(0);
    // Nothing comes after: no new ball, no further loss.
    idle(p, t, 5);
    expect(p.contact).toBe(null);
    expect(p.lives).toBe(0);
  });

  it("counts the game's best moments for the results", () => {
    const p = new Practice(7);
    play(p, 4);
    expect(p.stats.perfect).toBe(p.perfects);
    expect(p.stats.combo).toBe(p.perfects);
    expect(p.stats.rally).toBe(p.streak);
  });

  it("starts a new game fresh", () => {
    const p = new Practice(3);
    p.begin(0);
    p.update(0);
    const t = idle(p, 0, 30);
    p.begin(t);
    expect(p.over).toBe(false);
    expect(p.lives).toBe(LIVES);
    expect(p.score).toBe(0);
    expect(p.stats).toEqual({ perfect: 0, combo: 0, rally: 0, winners: 0, specials: 0 });
  });

  it("ends early when the player quits, letting the ball in play go", () => {
    const p = new Practice(7);
    play(p, 2);
    p.end();
    expect(p.over).toBe(true);
    let t = p.shotAt;
    for (let i = 0; i < 60 * 5; i++) p.update((t += 1 / 60));
    expect(p.lives).toBe(LIVES);
    expect(p.contact).toBe(null);
  });
});

describe("pause", () => {
  it("stands game time still until resumed", () => {
    const c = new GameClock();
    c.tick(1);
    c.tick(1.05);
    c.pause();
    c.tick(1.1);
    c.tick(1.15);
    expect(c.now).toBeCloseTo(0.05);
    c.resume();
    c.tick(1.2);
    expect(c.now).toBeCloseTo(0.1);
  });
});

describe("opponent", () => {
  /** Plays perfect returns for `seconds` against `tune`, and counts what happened. */
  function rallies(tune: Tune, seed: number, seconds = 120) {
    const p = new Practice(seed, tune);
    let t = 0;
    p.begin(0);
    p.update(0);
    let hard = 0;
    while (!p.over && t < seconds) {
      p.update((t += 1 / 60));
      const c = p.contact;
      if (c && p.hitter === "far" && !p.swung && t >= c.at) {
        if (p.shot?.kind === "smash" || p.shot?.kind === "drive") hard++;
        p.swipe(p.ball(t)[1] > 1.8 ? smash : drive, t);
      }
    }
    return { p, hard };
  }

  it("never misses when told not to", () => {
    expect(rallies(STEADY, 5).p.stats.winners).toBe(0);
  });

  it("misses under pressure, and the point is yours", () => {
    const { p } = rallies(LEVELS.easy, 5);
    expect(p.stats.winners).toBeGreaterThan(0);
    expect(p.score).toBeGreaterThanOrEqual(p.stats.winners * WINNER);
  });

  it("misses less and attacks more as it gets harder", () => {
    const sum = (level: "easy" | "hard") => [1, 2, 3, 4].map((s) => rallies(LEVELS[level], s)).reduce((a, r) => ({ winners: a.winners + r.p.stats.winners, hard: a.hard + r.hard }), { winners: 0, hard: 0 });
    const easy = sum("easy");
    const hard = sum("hard");
    expect(hard.winners).toBeLessThan(easy.winners);
    expect(hard.hard).toBeGreaterThan(easy.hard);
  });
});

describe("doubles", () => {
  /** Plays perfect returns of every ball that comes to you, and counts who took each ball on your side. */
  function doubles(seed: number, seconds = 90, tune: Tune = STEADY) {
    const p = new Practice(seed, tune);
    p.setMode("doubles");
    let t = 0;
    p.begin(0);
    p.update(0);
    const took = { near: 0, nearMate: 0 };
    let ignored = 0;
    let lastShot = null as unknown;
    while (!p.over && t < seconds) {
      p.update((t += 1 / 60));
      if (p.shot !== lastShot && p.contact && p.hitter === "far") {
        lastShot = p.shot;
        took[p.receiver === "near" ? "near" : "nearMate"] += 1;
        // A swipe at a ball your partner is taking does nothing.
        if (p.receiver === "nearMate" && p.swipe(drive, p.contact.at) === "ignored") ignored += 1;
      }
      const c = p.contact;
      if (c && p.toYou && !p.swung && t >= c.at) p.swipe(p.ball(t)[1] > 1.8 ? smash : drive, t);
    }
    return { p, took, ignored };
  }

  it("puts four players on court, each in their own half", () => {
    const p = new Practice(1);
    p.setMode("doubles");
    expect(p.seats).toHaveLength(4);
    expect(p.pos.near[0]).toBeGreaterThan(0);
    expect(p.pos.nearMate[0]).toBeLessThan(0);
    p.setMode("singles");
    expect(p.seats).toEqual(["near", "far"]);
    expect(p.pos.near[0]).toBe(0);
  });

  it("shares the balls on your side with your partner, who returns theirs", () => {
    const { p, took, ignored } = doubles(3);
    expect(took.near).toBeGreaterThan(3);
    expect(took.nearMate).toBeGreaterThan(3);
    expect(ignored).toBe(took.nearMate);
    // Against an opponent who never misses, with you never missing either, no ball is lost.
    expect(p.lives).toBe(LIVES);
    expect(p.stats.rally).toBe(took.near);
  });

  it("wins points off the opponents' errors after your partner's shots too", () => {
    const { p } = doubles(4, 120, LEVELS.easy);
    expect(p.stats.winners).toBeGreaterThan(0);
  });
});

describe("landing preview", () => {
  it("shows where a swipe in progress would land, only while a ball is coming to you", () => {
    const p = new Practice(7, STEADY);
    let t = 0;
    p.begin(0);
    p.update(0);
    p.aim(drive);
    expect(p.preview).toBeNull();
    while (!p.toYou) p.update((t += 1 / 60));
    p.aim({ dx: 0, dy: -2, ms: 30, h: H });
    expect(p.preview).toBeNull(); // the finger has hardly moved
    p.aim(drive);
    expect(p.preview?.outcome).toBe("in");
    expect(p.preview!.pos[2]).toBeLessThan(0);
    const at = p.contact!.at;
    p.swipe(drive, at);
    p.update(at + 1 / 60);
    expect(p.preview).toBeNull();
  });

  it("agrees with where a perfectly timed hit lands", () => {
    const p = new Practice(9, STEADY);
    let t = 0;
    p.begin(0);
    p.update(0);
    while (!p.toYou) p.update((t += 1 / 60));
    const at = p.contact!.at;
    while (t < at) p.update((t += 1 / 60));
    const soft: Swipe = { dx: 30, dy: -0.07 * H, ms: 220, h: H };
    p.aim(soft);
    const said = p.preview!.pos;
    p.swipe(soft, at);
    expect(p.aimMark!.pos[0]).toBeCloseTo(said[0], 1);
    expect(p.aimMark!.pos[2]).toBeCloseTo(said[2], 1);
  });
});
