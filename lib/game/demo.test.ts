import { describe, expect, it } from "vitest";
import { LEVELS, LIVES, Practice } from "./practice";

/** Runs the start screen's rally for `seconds` of game time, counting what happens. */
function watch(p: Practice, seconds: number, from = 0) {
  let t = from;
  const seen = { nearHits: 0, farHits: 0, specials: 0, loud: 0, crowd: 0, longest: 0 };
  let hitter = p.hitter;
  let run = 0;
  let shot = p.shot;
  while (t < from + seconds) {
    p.update((t += 1 / 60));
    if (p.shot !== shot) {
      shot = p.shot;
      if (p.hitter === "near") seen.nearHits++;
      else {
        seen.farHits++;
        run = hitter === "near" ? run + 1 : 1;
      }
      seen.longest = Math.max(seen.longest, run);
      hitter = p.hitter;
    }
    for (const f of p.fx.splice(0)) if (f.special) seen.specials++;
    for (const s of p.sounds.splice(0)) {
      if (s.type === "crowd") seen.crowd++;
      else if (s.strength > 0.5) seen.loud++;
    }
  }
  return { ...seen, t };
}

describe("the start screen's rally", () => {
  it("plays itself: both sides hit, with rallies of several shots", () => {
    const p = new Practice();
    p.attract(0, 4);
    const seen = watch(p, 90);
    expect(seen.nearHits).toBeGreaterThan(20);
    expect(seen.farHits).toBeGreaterThan(20);
    expect(seen.longest).toBeGreaterThan(3);
  });

  it("never ends, scores nothing and costs no balls", () => {
    const p = new Practice();
    p.attract(0, 9);
    watch(p, 240);
    expect(p.over).toBe(false);
    expect(p.lives).toBe(LIVES);
    expect(p.score).toBe(0);
    expect(p.stats.winners).toBe(0);
    // A ball is always on its way, or about to be.
    expect(p.shot).not.toBe(null);
  });

  it("shows off power shots now and then", () => {
    const p = new Practice();
    p.attract(0, 2);
    expect(watch(p, 240).specials).toBeGreaterThan(2);
  });

  it("is quiet: soft hits, no crowd", () => {
    const p = new Practice();
    p.attract(0, 3);
    const seen = watch(p, 120);
    expect(seen.loud).toBe(0);
    expect(seen.crowd).toBe(0);
  });

  it("asks nothing of the player: no ball is yours to hit, and a swipe does nothing", () => {
    const p = new Practice();
    p.attract(0, 5);
    let t = 0;
    let checked = 0;
    while (t < 60) {
      p.update((t += 1 / 60));
      expect(p.toYou).toBe(false);
      if (p.contact && p.receiver === "near" && checked < 5) {
        checked++;
        expect(p.swipe({ dx: 0, dy: -280, ms: 130, h: 800 }, p.contact.at)).toBe("ignored");
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("gives way to a real game, fresh", () => {
    const p = new Practice();
    p.attract(0, 6);
    const { t } = watch(p, 30);
    p.begin(t, 1, LEVELS.normal);
    expect(p.demo).toBe(false);
    expect(p.tune).toBe(LEVELS.normal);
    expect(p.score).toBe(0);
    expect(p.power).toBe(0);
    expect(p.lives).toBe(LIVES);
    expect(p.special).toBe(null);
    // The first ball of the game comes to you.
    let now = t;
    while (!p.toYou && now < t + 5) p.update((now += 1 / 60));
    expect(p.toYou).toBe(true);
  });
});
