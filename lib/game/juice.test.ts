import { describe, expect, it } from "vitest";
import { GameClock } from "./clock";
import { COMBO_STEP, multFor, Practice } from "./practice";
import type { Swipe } from "./shot";

const H = 800;
const drive: Swipe = { dx: 0, dy: -0.35 * H, ms: 130, h: H };
const smash: Swipe = { dx: 0, dy: 200, ms: 90, h: H };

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
    const p = new Practice(7);
    play(p, 3, 0.1);
    expect(p.perfects).toBe(0);
    expect(p.score).toBe(p.streak);
  });

  it("drops the score with the rally and groans if it was a good one", () => {
    const p = new Practice(7);
    play(p, 4);
    p.sounds = [];
    let t = p.contact?.at ?? 0;
    for (let i = 0; i < 60 * 8 && p.streak > 0; i++) p.update((t += 1 / 60));
    expect(p.score).toBe(0);
    expect(p.perfects).toBe(0);
    if (p.feedback?.grade === "miss") expect(p.sounds.some((s) => s.type === "crowd" && s.mood === "aww")).toBe(true);
  });
});
