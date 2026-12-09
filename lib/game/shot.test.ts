import { describe, expect, it } from "vitest";
import { COURT } from "../court";
import { Practice } from "./practice";
import { contactOn, gradeOf, solveShot, spoil, swipeToIntent, type Swipe } from "./shot";

const H = 800;
const up = (len: number, ms: number, dx = 0): Swipe => ({ dx, dy: -Math.sqrt(Math.max(len * len * H * H - dx * dx, 0)), ms, h: H });

describe("swipe to intent", () => {
  it("reads a tap as a block", () => {
    expect(swipeToIntent({ dx: 3, dy: -4, ms: 80, h: H }).kind).toBe("block");
  });

  it("reads a short, slow flick as a dink into the kitchen", () => {
    const i = swipeToIntent(up(0.07, 220));
    expect(i.kind).toBe("dink");
    expect(i.depth).toBeLessThan(COURT.nvz);
    expect(i.clearance).toBeLessThan(0.6);
  });

  it("reads a long, fast swipe as a deep, flat drive", () => {
    const i = swipeToIntent(up(0.45, 100));
    expect(i.kind).toBe("drive");
    expect(i.depth).toBeGreaterThan(5.5);
    expect(i.clearance).toBeLessThan(0.6);
  });

  it("reads a long, slow swipe as a lob", () => {
    expect(swipeToIntent(up(0.45, 600)).kind).toBe("lob");
  });

  it("reads a swipe down as a smash, and the swipe's angle as aim to the right", () => {
    expect(swipeToIntent({ dx: 10, dy: 200, ms: 90, h: H }).kind).toBe("smash");
    expect(swipeToIntent(up(0.3, 150, 120)).aim).toBeGreaterThan(0.3);
  });
});

describe("timing", () => {
  it("grades by distance from the ideal moment", () => {
    expect(gradeOf(0.03)).toBe("perfect");
    expect(gradeOf(-0.12)).toBe("good");
    expect(gradeOf(-0.2)).toBe("early");
    expect(gradeOf(0.2)).toBe("late");
    expect(gradeOf(0.4)).toBeNull();
  });

  it("pulls early hits left and pushes late ones right and short", () => {
    const i = swipeToIntent(up(0.3, 150));
    expect(spoil(i, 0)).toEqual(i);
    expect(spoil(i, -0.25).aim).toBeLessThan(i.aim);
    const late = spoil(i, 0.25);
    expect(late.aim).toBeGreaterThan(i.aim);
    expect(late.depth).toBeLessThan(i.depth);
  });
});

describe("shots", () => {
  it("drops a dink from the baseline into the far kitchen", () => {
    const shot = solveShot([0, 0.5, 5.5], swipeToIntent(up(0.07, 220)), -1);
    expect(shot.outcome).toBe("in");
    expect(shot.land[2]).toBeLessThan(0);
    expect(shot.land[2]).toBeGreaterThan(-COURT.nvz);
  });

  it("lands a drive deep and in", () => {
    const shot = solveShot([0.5, 0.9, 5.5], swipeToIntent(up(0.4, 110)), -1);
    expect(shot.outcome).toBe("in");
    expect(shot.land[2]).toBeLessThan(-4.5);
  });

  it("puts a low smash into the net", () => {
    const shot = solveShot([0, 0.6, 5.5], swipeToIntent({ dx: 0, dy: 200, ms: 90, h: H }), -1);
    expect(shot.outcome).toBe("net");
    expect(shot.land[2]).toBeGreaterThan(0);
  });

  it("sends a wide aim out", () => {
    const shot = solveShot([2, 0.9, 5.5], { kind: "drive", depth: 6, aim: 0.6, clearance: 0.3 }, -1);
    expect(shot.outcome).toBe("out");
  });

  it("meets a ground ball after its bounce at a playable height", () => {
    const shot = solveShot([0, 0.8, -5.5], { kind: "drive", depth: 5, aim: 0, clearance: 0.6 }, 1);
    const c = contactOn(shot);
    expect(c.volley).toBe(false);
    expect(c.t).toBeGreaterThan(shot.landT);
    expect(c.pos[1]).toBeGreaterThan(0.3);
    expect(c.pos[1]).toBeLessThan(1.3);
  });
});

describe("practice rally", () => {
  it("returns a well-timed shot and counts it", () => {
    const p = new Practice(7);
    p.begin(0);
    p.update(0);
    let t = 0;
    for (let rally = 0; rally < 4; rally++) {
      // Wait for the partner's ball to arrive, then swing right on time.
      while (!(p.contact && p.hitter === "far")) p.update((t += 1 / 60));
      const at = p.contact.at;
      while (t + 1 / 60 < at) p.update((t += 1 / 60));
      const ball = p.ball(at);
      // High balls are smashed; the rest are driven back.
      const s: Swipe = ball[1] > 1.8 ? { dx: 0, dy: 200, ms: 90, h: H } : up(0.35, 130);
      expect(p.swipe(s, at)).toBe("hit");
      p.update((t = at));
    }
    expect(p.streak).toBeGreaterThanOrEqual(3);
  });

  it("loses the streak when the ball is left alone", () => {
    const p = new Practice(3);
    let t = 0;
    p.begin(0);
    p.update(0);
    for (let i = 0; i < 60 * 6; i++) p.update((t += 1 / 60));
    expect(p.feedback?.grade).toBe("miss");
    expect(p.streak).toBe(0);
  });
});
