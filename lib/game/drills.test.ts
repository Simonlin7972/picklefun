import { describe, expect, it } from "vitest";
import { COURT } from "../court";
import { DRILL_IDS, DRILLS, Drills, starsFor, type Call, type DrillId } from "./drills";
import { LEVELS } from "./practice";
import type { Swipe } from "./shot";

const H = 800;
const STEP = 1 / 60;
const tap: Swipe = { dx: 0, dy: -10, ms: 90, h: H };
const drive: Swipe = { dx: 0, dy: -0.35 * H, ms: 130, h: H };
/** A soft, short swipe: a dink into the kitchen. */
const dink = (dx = 0): Swipe => ({ dx, dy: -0.1 * H, ms: 220, h: H });
/** A swipe of `len` (share of the screen) leaning `deg` degrees across to the diagonal court, from the right (+x) or the left. */
const slant = (fromRight: boolean, len: number, deg: number): Swipe => {
  const a = (deg * Math.PI) / 180;
  return { dx: (fromRight ? -1 : 1) * Math.sin(a) * len * H, dy: -Math.cos(a) * len * H, ms: 150, h: H };
};
/** A deep serve slanted wide across to the diagonal court. */
const serve = (fromRight: boolean): Swipe => slant(fromRight, 0.42, 25);

type Bot = (p: Drills, volley: boolean) => Swipe | "wait";

/** Plays a drill to the end, swiping on time with whatever `bot` picks; returns every ruling made. */
function run(id: DrillId, bot: Bot, seed = 7): { p: Drills; calls: Call[] } {
  const p = new Drills();
  let t = 0;
  p.play(id, 0, seed);
  const calls: Call[] = [];
  let seen = 0;
  while (!p.over && t < 400) {
    p.update((t += STEP));
    if (p.call && p.call.id !== seen) {
      seen = p.call.id;
      calls.push(p.call);
    }
    const c = p.contact;
    if (c && p.toYou && !p.swung && t >= c.at) {
      const s = bot(p, c.volley);
      if (s !== "wait") p.swipe(s, t);
    }
  }
  return { p, calls };
}

describe("drills", () => {
  it("serves ten from alternate courts, and well-aimed deep serves earn three stars", () => {
    const sides: number[] = [];
    const { p, calls } = run("serve", (p) => {
      sides.push(Math.sign(p.pos.near[0]));
      return serve(p.pos.near[0] > 0);
    });
    expect(p.over).toBe(true);
    expect(p.tries).toBe(10);
    expect(sides.slice(0, 4)).toEqual([1, -1, 1, -1]);
    expect(calls.every((c) => c.code === "serve" && c.ok && c.verdict)).toBe(true);
    expect(starsFor("serve", p.count)).toBe(3);
  });

  it("takes any serve from a slight lean to a firm slant across, timed a little off", () => {
    for (const deg of [10, 18, 28]) {
      const p = new Drills();
      let t = 0;
      p.play("serve", 0, 5);
      let off = -0.1;
      while (!p.over && t < 200) {
        p.update((t += STEP));
        const c = p.contact;
        if (c && p.toYou && !p.swung && t >= c.at + off) {
          p.swipe(slant(p.pos.near[0] > 0, 0.3, deg), t);
          off = -off;
        }
      }
      expect(p.count, `${deg}°`).toBeGreaterThanOrEqual(10);
    }
  });

  it("calls a serve straight ahead the wrong court, and scores it nothing", () => {
    const { p, calls } = run("serve", () => ({ dx: 0, dy: -0.36 * H, ms: 150, h: H }));
    expect(p.count).toBe(0);
    expect(calls.some((c) => c.verdict?.code === "wrongCourt")).toBe(true);
  });

  it("calls a short serve into the kitchen", () => {
    const { calls } = run("serve", () => dink());
    expect(calls.some((c) => c.verdict?.code === "kitchen" || c.verdict?.code === "kitchenLine")).toBe(true);
  });

  it("at the double bounce, offers the return in the air first, and volleying it is a fault", () => {
    let offered = 0;
    const { p, calls } = run("bounce", (p, volley) => {
      if (p.pos.near[2] > COURT.halfL) return serve(p.pos.near[0] > 0);
      if (volley) offered += 1;
      return drive;
    });
    expect(offered).toBeGreaterThan(5);
    expect(calls.filter((c) => c.code === "bounce").length).toBeGreaterThan(5);
    expect(p.made).toBeLessThan(3);
  });

  it("at the double bounce, letting the return bounce first counts", () => {
    const { p } = run("bounce", (p, volley) => {
      if (p.pos.near[2] > COURT.halfL && p.contact?.volley && !p.shot?.segs[1]) return serve(p.pos.near[0] > 0);
      return volley ? "wait" : drive;
    });
    expect(starsFor("bounce", p.count)).toBe(3);
  });

  it("counts a third ball only when it drops into their kitchen", () => {
    const soft = run("third", (p) => (p.pos.near[2] > COURT.halfL && !p.shot?.segs[1] ? serve(p.pos.near[0] > 0) : dink()));
    const hard = run("third", (p) => (p.pos.near[2] > COURT.halfL && !p.shot?.segs[1] ? serve(p.pos.near[0] > 0) : drive));
    expect(starsFor("third", soft.p.count)).toBeGreaterThanOrEqual(2);
    expect(hard.p.count).toBe(0);
    expect(hard.calls.some((c) => c.code === "notKitchen")).toBe(true);
  });

  it("runs the dink duel to fifteen in a row with soft dinks, and on drives loses its three balls", () => {
    const soft = run("dink", () => dink());
    expect(soft.p.over).toBe(true);
    expect(soft.p.count).toBe(DRILLS.dink.stars[2]);
    expect(soft.p.lives).toBeGreaterThan(0);
    const hard = run("dink", () => drive);
    expect(hard.p.lives).toBe(0);
    expect(hard.p.count).toBe(0);
  });

  it("lands a natural short flick, a quarter of the screen, in the kitchen at the dinks", () => {
    const { p } = run("dink", () => ({ dx: 0, dy: -0.24 * H, ms: 160, h: H }));
    expect(p.count).toBe(15);
  });

  it("at the wall, a ball dropping into the kitchen volleyed is a fault, let bounce it is fine", () => {
    const rash = run("wall", () => tap);
    expect(rash.calls.some((c) => c.code === "kitchen")).toBe(true);
    const wise = run("wall", (p, volley) => (volley && Math.abs(p.contact!.pos[2]) < COURT.nvz + 0.22 ? "wait" : volley ? tap : dink()));
    expect(wise.calls.some((c) => c.code === "kitchen")).toBe(false);
    expect(starsFor("wall", wise.p.count)).toBeGreaterThanOrEqual(2);
  });

  it("gives every drill a goal that can be reached", () => {
    for (const id of DRILL_IDS) {
      const s = DRILLS[id].stars;
      expect(s[0]).toBeLessThan(s[1]);
      expect(s[1]).toBeLessThan(s[2]);
    }
  });

  it("plays every challenge as singles against the same steady opponent, whatever the practice was set to", () => {
    const p = new Drills();
    p.setMode("doubles");
    p.begin(0, 1, LEVELS.hard);
    for (const id of DRILL_IDS) {
      p.play(id, 0, 3);
      expect(p.mode, id).toBe("singles");
    }
    // Played after a hard doubles practice or an easy singles one, a challenge goes the same way.
    const after = (mode: "singles" | "doubles", level: keyof typeof LEVELS) => {
      const q = new Drills();
      q.setMode(mode);
      q.begin(0, 1, LEVELS[level]);
      q.play("dink", 0, 9);
      let t = 0;
      while (!q.over && t < 120) {
        q.update((t += STEP));
        const c = q.contact;
        if (c && q.toYou && !q.swung && t >= c.at) q.swipe(dink(), t);
      }
      return [q.count, q.tries, q.lives];
    };
    expect(after("doubles", "hard")).toEqual(after("singles", "easy"));
  });

  it("goes back to the arcade game when a practice starts", () => {
    const p = new Drills();
    p.play("serve", 0, 1);
    p.begin(1, 1);
    expect(p.drill).toBeNull();
    expect(p.lives).toBe(3);
  });
});
