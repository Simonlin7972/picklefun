import { describe, expect, it } from "vitest";
import { COURT, netHeight } from "../court";
import { endOf, type V3 } from "../trajectory";
import { LEVELS, multFor, Practice, WINNER, type Tune } from "./practice";
import { ballOn, contactOn, landingsOf, swipeToIntent, type Swipe } from "./shot";
import { POWER, POWER_MAX, SPECIAL_MULT, specialFor, specialShot, type Special } from "./special";

const H = 800;
const drive: Swipe = { dx: 0, dy: -0.35 * H, ms: 130, h: H };
const flick: Swipe = { dx: 10, dy: -0.06 * H, ms: 150, h: H };
const tap: Swipe = { dx: 0, dy: -4, ms: 60, h: H };
const down: Swipe = { dx: 0, dy: 200, ms: 90, h: H };
const sideways: Swipe = { dx: 0.3 * H, dy: -0.05 * H, ms: 140, h: H };
/** An opponent who never misses, so only power shots win points. */
const STEADY: Tune = { ...LEVELS.normal, err: [0, 0], save: 0 };

describe("which power shot a swipe makes", () => {
  it("maps each kind of swipe onto its power shot", () => {
    const of = (s: Swipe) => specialFor(s, swipeToIntent(s));
    expect(of(down)).toBe("thunder");
    expect(of(drive)).toBe("rocket");
    expect(of(flick)).toBe("ghost");
    expect(of(tap)).toBe("ghost");
    expect(of(sideways)).toBe("post");
    expect(of({ ...sideways, dx: -sideways.dx })).toBe("post");
  });
});

describe("power shots", () => {
  const froms: V3[] = [
    [0, 0.5, 5.6],
    [1.8, 0.9, 4.5],
    [-2.2, 0.35, 6],
    [0.4, 1.6, 2.4],
    [-1, 2.3, 3.2],
    [2.6, 0.6, 2.3],
  ];
  const swipes: Swipe[] = [drive, flick, tap, down, sideways, { ...sideways, dx: -sideways.dx }];

  it("always go in, from anywhere on your side", () => {
    for (const from of froms)
      for (const s of swipes) {
        const special = specialFor(s, swipeToIntent(s));
        const shot = specialShot(special, from, s, [0, 0, -5.4]);
        expect(shot.outcome, `${special} from ${from}`).toBe("in");
        expect(shot.land[2]).toBeLessThan(0);
        expect(Math.abs(shot.land[0])).toBeLessThanOrEqual(COURT.halfW);
      }
  });

  it("send the rocket deep into a corner", () => {
    const shot = specialShot("rocket", [0, 0.8, 5], drive, [0, 0, -5.4]);
    expect(-shot.land[2]).toBeGreaterThan(COURT.halfL - 1);
    expect(Math.abs(shot.land[0])).toBeGreaterThan(COURT.halfW - 1);
  });

  it("let the ghost drop die where it lands", () => {
    const shot = specialShot("ghost", [0, 0.6, 3], flick, [0, 0, -5.4]);
    const bounceUp = shot.segs[1];
    const peak = bounceUp.p0[1] + bounceUp.v0[1] ** 2 / (2 * 9.81);
    expect(peak).toBeLessThan(0.15);
    expect(-shot.land[2]).toBeLessThan(COURT.nvz + 0.5);
  });

  it("send thunder up off the court and out of reach", () => {
    const shot = specialShot("thunder", [0, 2.2, 3], down, [0, 0, -5.4]);
    const kick = shot.segs[1];
    const after = endOf(kick);
    expect(after[2]).toBeLessThan(-COURT.halfL);
  });

  it("steer around the post: outside it, below the top of the net, then back in", () => {
    for (const s of [sideways, { ...sideways, dx: -sideways.dx }]) {
      const shot = specialShot("post", [0.5, 0.7, 4], s);
      const by = endOf(shot.segs[0]);
      expect(Math.abs(by[0])).toBeGreaterThan(COURT.postX);
      expect(by[1]).toBeLessThan(netHeight(by[0]));
      expect(by[2]).toBeCloseTo(0);
      expect(Math.sign(by[0])).toBe(Math.sign(s.dx));
      // The landings start after the whole steered flight, and the receiver meets it after that.
      expect(landingsOf(shot)[0]).toBeCloseTo(shot.landT);
      expect(contactOn(shot).t).toBeGreaterThan(shot.landT);
      expect(ballOn(shot, shot.landT)[1]).toBeCloseTo(COURT.ballR, 2);
    }
  });
});

/** Waits for the next ball coming to you and swings at it `late` seconds off the ideal moment. */
function hitNext(p: Practice, t: number, s: Swipe = drive, late = 0): number {
  let n = 0;
  while (!(p.contact && p.toYou && !p.swung) && n++ < 60 * 20) p.update((t += 1 / 60));
  const at = p.contact!.at + late;
  while (t + 1 / 60 < at) p.update((t += 1 / 60));
  p.swipe(s, at);
  p.update((t = at));
  return t;
}

/** Runs the game until the ball is dead and a point has been decided, or a new ball comes. */
function settle(p: Practice, t: number, seconds = 4): number {
  const end = t + seconds;
  while (t < end && !(p.contact && p.toYou)) p.update((t += 1 / 60));
  return t;
}

describe("the power meter", () => {
  it("fills a bar for three returns in a row, more for perfect ones", () => {
    const p = new Practice(3, STEADY);
    p.begin(0);
    let t = 0;
    for (let i = 0; i < 3; i++) t = hitNext(p, t, drive, 0.1);
    expect(p.power).toBeCloseTo(POWER.hit * 3);
    t = hitNext(p, t, drive, 0);
    expect(p.power).toBeCloseTo(POWER.hit * 4 + POWER.perfect);
    expect(p.charged).toBe(false);
  });

  it("loses a bar with each ball lost", () => {
    const p = new Practice(3, STEADY);
    p.begin(0);
    let t = 0;
    for (let i = 0; i < 4; i++) t = hitNext(p, t, drive, 0.1);
    const before = p.power;
    expect(before).toBeCloseTo(POWER.hit * 4);
    while (!(p.contact && p.toYou)) p.update((t += 1 / 60));
    // Let it go by.
    while (p.lives === 3) p.update((t += 1 / 60));
    expect(p.power).toBeCloseTo(Math.max(0, before - POWER.lose));
  });
});

/** Fills the meter with perfect returns and plays the power shot `s`. */
function unleash(p: Practice, s: Swipe): number {
  p.begin(0);
  let t = 0;
  let n = 0;
  while (!p.charged && n++ < 20) t = hitNext(p, t, drive, 0);
  expect(p.charged).toBe(true);
  return hitNext(p, t, s, 0.12);
}

describe("unleashing a power shot", () => {
  const kinds: [Special, Swipe][] = [
    ["rocket", drive],
    ["ghost", flick],
    ["thunder", down],
    ["post", sideways],
  ];

  it.each(kinds)("%s spends the meter and wins the point at three times a winner", (special, s) => {
    const p = new Practice(5, STEADY);
    const t = unleash(p, s);
    expect(p.power).toBe(0);
    expect(p.special).toBe(special);
    expect(p.feedback?.special).toBe(special);
    expect(p.stats.specials).toBe(1);
    const score = p.score;
    const mult = multFor(p.perfects);
    settle(p, t);
    expect(p.feedback?.grade).toBe("winner");
    expect(p.feedback?.special).toBe(special);
    expect(p.score - score).toBe(WINNER * mult * SPECIAL_MULT);
    expect(p.lives).toBe(3);
    // A fresh ball comes, and the meter starts again from empty.
    expect(p.special).toBe(null);
    expect(p.contact && p.toYou).toBeTruthy();
  });

  it("is ignored by bad timing: an early swipe still goes in", () => {
    const p = new Practice(5, STEADY);
    p.begin(0);
    let t = 0;
    while (!p.charged) t = hitNext(p, t, drive, 0);
    hitNext(p, t, drive, -0.25);
    expect(p.shot?.outcome).toBe("in");
  });

  it("can be dug out by a strong opponent, as a high soft ball you can put away", () => {
    const p = new Practice(5, { ...STEADY, save: 1 });
    let t = unleash(p, drive);
    while (!(p.hitter === "far" && p.contact) && t < 60) p.update((t += 1 / 60));
    expect(p.feedback?.grade).toBe("saved");
    expect(p.special).toBe(null);
    expect(p.shot?.kind).toBe("lob");
    expect(p.contact?.pos[1]).toBeGreaterThan(1.5);
  });

  it("is saved about as often as each level says", () => {
    for (const level of ["easy", "normal", "hard"] as const) {
      let saved = 0;
      const n = 60;
      for (let i = 0; i < n; i++) {
        const p = new Practice(100 + i, { ...LEVELS[level], err: [0, 0] });
        let t = unleash(p, drive);
        const end = t + 4;
        while (t < end && p.feedback?.grade !== "saved" && p.feedback?.grade !== "winner") p.update((t += 1 / 60));
        if (p.feedback?.grade === "saved") saved++;
      }
      const want = LEVELS[level].save;
      expect(Math.abs(saved / n - want), level).toBeLessThan(0.15);
    }
  });

  it("stops at full, waiting for the next hit", () => {
    const p = new Practice(5, STEADY);
    p.begin(0);
    let t = 0;
    // Four perfect returns are more than a full meter.
    for (let i = 0; i < 4; i++) t = hitNext(p, t, drive, 0);
    expect(p.power).toBe(POWER_MAX);
    expect(p.charged).toBe(true);
  });
});
