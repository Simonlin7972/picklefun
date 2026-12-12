import { describe, expect, it } from "vitest";
import { COURT, netHeight } from "../court";
import { endOf, type V3 } from "../trajectory";
import { LEVELS, multFor, Practice, WINNER, type Tune } from "./practice";
import { ballOn, contactOn, landingsOf, swipeToIntent, type Swipe } from "./shot";
import { momentOf, POWER, POWER_MAX, SPECIAL_IDS, SPECIAL_MULT, SPECIALS, specialFor, specialShot, zigzag, type Special } from "./special";
import { REPLAY } from "./practice";

const H = 800;
const drive: Swipe = { dx: 0, dy: -0.35 * H, ms: 130, h: H };
const flick: Swipe = { dx: 10, dy: -0.06 * H, ms: 150, h: H };
const tap: Swipe = { dx: 0, dy: -4, ms: 60, h: H };
const down: Swipe = { dx: 0, dy: 200, ms: 90, h: H };
const sideways: Swipe = { dx: 0.3 * H, dy: -0.05 * H, ms: 140, h: H };
/** Long and slow: a lob. */
const loft: Swipe = { dx: 0.02 * H, dy: -0.38 * H, ms: 600, h: H };
/** Middling and slow: a drop. */
const float: Swipe = { dx: -0.02 * H, dy: -0.21 * H, ms: 400, h: H };
/** Across, back and across again on the way up the screen. */
const zig: Swipe = { dx: 0.1 * H, dy: -0.14 * H, ms: 300, h: H, path: [[0, 0], [0.1 * H, -0.03 * H], [0, -0.1 * H], [0.1 * H, -0.14 * H]] };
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
    expect(of(loft)).toBe("meteor");
    expect(of(float)).toBe("blink");
    expect(of(zig)).toBe("split");
  });

  it("in doubles turns the rocket into the team-up, and leaves the rest alone", () => {
    const of = (s: Swipe) => specialFor(s, swipeToIntent(s), { doubles: true });
    expect(of(drive)).toBe("duo");
    expect(of(flick)).toBe("ghost");
    expect(of(down)).toBe("thunder");
  });

  it("knows a zigzag from a straight or a curving swipe", () => {
    expect(zigzag(zig)).toBe(true);
    expect(zigzag({ ...drive, path: [[0, 0], [0, -0.1 * H], [0, -0.35 * H]] })).toBe(false);
    // One turn is a hook, not a zigzag.
    expect(zigzag({ ...drive, path: [[0, 0], [0.1 * H, -0.1 * H], [0, -0.3 * H], [-0.01 * H, -0.35 * H]] })).toBe(false);
    expect(zigzag(drive)).toBe(false);
  });

  it("plays the Erne out past the sideline by the kitchen, and the tweener after running back, whatever the swipe", () => {
    const erne = momentOf([COURT.halfW + 0.2, 0.7, COURT.nvz + 0.6], 0, false);
    const back = momentOf([0.5, 0.5, 6], 2.5, false);
    const plain = momentOf([0.5, 0.5, 5], 0.3, false);
    for (const s of [drive, flick, down, sideways, loft]) {
      expect(specialFor(s, swipeToIntent(s), erne)).toBe("erne");
      expect(specialFor(s, swipeToIntent(s), back)).toBe("tweener");
      expect(specialFor(s, swipeToIntent(s), plain)).not.toMatch(/erne|tweener/);
    }
    // A ball high enough to smash is not taken between the legs.
    expect(momentOf([0.5, 2, 6], 2.5, false).tweener).toBe(false);
  });

  it("has a name in every language and a colour for each", () => {
    for (const id of SPECIAL_IDS) {
      for (const lang of ["zh", "en", "ja", "vi", "es", "ko"] as const) expect(SPECIALS[id].name[lang]).toBeTruthy();
      expect(SPECIALS[id].color).toMatch(/^#[0-9a-f]{6}$/);
    }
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
  const swipes: Swipe[] = [drive, flick, tap, down, sideways, { ...sideways, dx: -sideways.dx }, loft, float, zig];

  it.each(SPECIAL_IDS)("%s always goes in, from anywhere on your side", (special) => {
    for (const from of [...froms, [COURT.halfW + 0.3, 0.7, COURT.nvz + 0.5] as V3, [-COURT.halfW - 0.3, 0.6, COURT.nvz + 1] as V3])
      for (const s of [drive, sideways, { ...sideways, dx: -sideways.dx }, loft]) {
        const shot = specialShot(special, from, s, [0, 0, -5.4]);
        expect(shot.outcome, `${special} from ${from}`).toBe("in");
        expect(shot.land[2]).toBeLessThan(0);
        expect(Math.abs(shot.land[0])).toBeLessThanOrEqual(COURT.halfW);
        expect(-shot.land[2]).toBeLessThanOrEqual(COURT.halfL);
        // Every flight before the landing clears the net, except the post shot, which goes round it.
        const flights = shot.segs.slice(0, shot.flights ?? 1);
        if (special !== "post")
          for (const f of flights) {
            if (f.v0[2] === 0 || f.p0[2] <= 0) continue;
            const tn = -f.p0[2] / f.v0[2];
            if (tn <= 0 || tn >= f.duration) continue;
            const y = f.p0[1] + f.v0[1] * tn - 0.5 * 9.81 * tn * tn;
            const x = f.p0[0] + f.v0[0] * tn;
            expect(y, `${special} over the net from ${from}`).toBeGreaterThan(netHeight(x));
          }
        // The receiver meets it after it lands.
        expect(contactOn(shot).t).toBeGreaterThanOrEqual(shot.landT - 1e-6);
      }
  });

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

describe("the new power shots", () => {
  const them: V3 = [0, 0, -5.4];

  it("send the meteor sky-high and down steep into a far corner", () => {
    const shot = specialShot("meteor", [0, 0.8, 5], loft, them);
    const f = shot.segs[0];
    const peak = f.p0[1] + f.v0[1] ** 2 / (2 * 9.81);
    expect(peak).toBeGreaterThan(5.5);
    expect(-shot.land[2]).toBeGreaterThan(COURT.halfL - 1);
    const dead = shot.segs[1];
    expect(dead.p0[1] + dead.v0[1] ** 2 / (2 * 9.81)).toBeLessThan(1);
  });

  it("blink the ball from one side of the court to the other just past the net", () => {
    const shot = specialShot("blink", [0.5, 0.7, 5], float, them);
    expect(shot.warp).toBeDefined();
    const w = shot.warp!;
    expect(Math.sign(w.from[0])).toBe(-Math.sign(w.to[0]));
    expect(w.from[2]).toBeLessThan(0);
    // Before the blink it is on its way to one side, after it at the other, and it lands there.
    expect(ballOn(shot, w.t - 0.001)[0]).toBeCloseTo(w.from[0], 1);
    expect(ballOn(shot, w.t + 0.001)[0]).toBeCloseTo(w.to[0], 1);
    expect(Math.sign(shot.land[0])).toBe(Math.sign(w.to[0]));
    expect(landingsOf(shot)[0]).toBeCloseTo(shot.landT);
  });

  it("split the ball into three that land apart, only the real one in the shot", () => {
    const shot = specialShot("split", [0, 0.8, 5], zig, them);
    expect(shot.decoys).toHaveLength(2);
    const lands = [shot.land, ...shot.decoys!.map((d) => endOf(d.segs[0]))];
    for (let i = 0; i < lands.length; i++)
      for (let j = i + 1; j < lands.length; j++) expect(Math.hypot(lands[i][0] - lands[j][0], lands[i][2] - lands[j][2])).toBeGreaterThan(1.5);
    // They split off the real ball where it is.
    for (const d of shot.decoys!) expect(Math.hypot(...(d.segs[0].p0.map((v, i) => v - ballOn(shot, d.at)[i]) as V3))).toBeLessThan(1e-6);
  });

  it("volley the Erne down across into the far kitchen corner", () => {
    const shot = specialShot("erne", [COURT.halfW + 0.3, 0.7, COURT.nvz + 0.5], drive, them);
    expect(-shot.land[2]).toBeLessThan(COURT.nvz + 1.2);
    expect(Math.sign(shot.land[0])).toBe(-1);
  });
});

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
    ["meteor", loft],
    ["blink", float],
    ["split", zig],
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
    // The meteor is in the air longest.
    settle(p, t, 6);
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

describe("the team-up in doubles", () => {
  it("brings your partner over to swing alongside, and wins the point", () => {
    const p = new Practice(5, STEADY);
    p.setMode("doubles");
    const t = unleash(p, drive);
    expect(p.special).toBe("duo");
    const mate = (["near", "nearMate"] as const).find((x) => p.stunts[x]?.kind === "dash");
    expect(mate).toBeDefined();
    expect(p.keys[mate!][0].t).toBeCloseTo(t, 3);
    settle(p, t);
    expect(p.feedback?.grade).toBe("winner");
  });
});

describe("a power point played again", () => {
  it("knocks the opponent down, then replays the shot slowed before the next ball", () => {
    const p = new Practice(5, STEADY);
    p.replays = true;
    let t = unleash(p, drive);
    const struck = p.shotAt;
    while (!p.replay && t < 30) p.update((t += 1 / 60));
    const r = p.replay!;
    expect(r.special).toBe("rocket");
    expect(Object.values(p.stunts).some((s) => s?.kind === "fall")).toBe(true);
    expect(r.from).toBeLessThanOrEqual(struck);
    expect(r.end - r.start).toBeCloseTo((r.to - r.from) / REPLAY.speed);
    // While it plays the ball is where it was, slowed, and no ball comes to you.
    while (t < r.start + 0.4) p.update((t += 1 / 60));
    const shown = p.replayAt(t)!;
    expect(shown).toBeGreaterThanOrEqual(r.from);
    expect(p.ball(t)).toEqual(ballOn(r.shot, shown - r.shotAt));
    expect(p.contact && p.toYou).toBeFalsy();
    while (t < r.end + REPLAY.after + 0.5 && !(p.contact && p.toYou)) p.update((t += 1 / 60));
    expect(p.contact && p.toYou).toBeTruthy();
    expect(p.replay).toBe(null);
  });

  it("can be skipped with a tap", () => {
    const p = new Practice(5, STEADY);
    p.replays = true;
    let t = unleash(p, drive);
    while (!p.replay && t < 30) p.update((t += 1 / 60));
    const r = p.replay!;
    while (t < r.start + 0.2) p.update((t += 1 / 60));
    p.skipReplay(t);
    expect(p.replayAt(t + 0.01)).toBe(null);
    const end = t + REPLAY.after + 1;
    while (t < end && !(p.contact && p.toYou)) p.update((t += 1 / 60));
    expect(p.contact && p.toYou).toBeTruthy();
  });

  it("is off unless the page asks for it", () => {
    const p = new Practice(5, STEADY);
    settle(p, unleash(p, drive));
    expect(p.replay).toBe(null);
  });
});
