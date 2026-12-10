import { describe, expect, it } from "vitest";
import { contactFor, RIG, type Facing } from "./athlete";
import { createMotion, stepMotion, toLocal, type Motion, type Targets } from "./motion";
import type { PlayerKey } from "./rally";
import type { V3 } from "./trajectory";

const DT = 1 / 60;
const LEG = RIG.thigh + RIG.shin;

type Frame = { t: number; pos: V3; keys: PlayerKey[] | null; ball: V3 | null };

/** Runs a player through `frames`, handing each frame's targets and the motion state to `check`. */
function run(frames: Frame[], facing: Facing, check: (g: Targets, m: Motion, i: number) => void, m = createMotion(0.3)) {
  frames.forEach((f, i) => check(stepMotion(m, { ...f, facing, dt: DT }), m, i));
  return m;
}

const frames = (seconds: number, at: (t: number) => Omit<Frame, "t">): Frame[] =>
  Array.from({ length: Math.round(seconds / DT) }, (_, i) => ({ t: i * DT, ...at(i * DT) }));

/** Each hip joint's distance to its ankle target. */
function legLengths(g: Targets): number[] {
  return g.feet.map((f, i) => {
    const side = (i === 0 ? -1 : 1) * RIG.hipX;
    const hx = g.pelvis[0] + side * Math.cos(g.hips);
    const hz = g.pelvis[2] - side * Math.sin(g.hips);
    return Math.hypot(f.ankle[0] - hx, f.ankle[1] - g.pelvis[1], f.ankle[2] - hz);
  });
}

describe("feet", () => {
  it("stay put when the player stands still", () => {
    const pos: V3 = [1, 0, -4];
    const seen: V3[][] = [];
    run(frames(4, () => ({ pos, keys: null, ball: null })), -1, (_, m, i) => {
      if (i > 60) seen.push(m.feet!.map((f) => [...f.at] as V3));
    });
    for (const s of seen) for (let k = 0; k < 2; k++) expect(Math.hypot(s[k][0] - seen[0][k][0], s[k][2] - seen[0][k][2])).toBeLessThan(1e-6);
  });

  it("do not slide while planted, keep a natural width and stay within reach while running", () => {
    let prev: { at: V3; stepping: boolean }[] | null = null;
    let steps = 0;
    run(
      frames(3, (t) => ({ pos: [-2 + 2.5 * t, 0, 5 - 1.2 * t], keys: null, ball: null })),
      -1,
      (g, m, i) => {
        const now = m.feet!.map((f) => ({ at: [...f.at] as V3, stepping: f.stepping }));
        if (prev) {
          now.forEach((f, k) => {
            if (f.stepping && !prev![k].stepping) steps++;
            if (!f.stepping && !prev![k].stepping) expect(Math.hypot(f.at[0] - prev![k].at[0], f.at[2] - prev![k].at[2])).toBeLessThan(1e-3);
          });
        }
        prev = now;
        const [l, r] = m.feet!.map((f) => toLocal(-1, g.pos, f.at));
        expect(r[0] - l[0]).toBeGreaterThan(0.05);
        // Shuffling sideways, the feet never splay much past a stride apart.
        if (i * DT > 0.5) expect(r[0] - l[0]).toBeLessThan(0.7);
        // Off a standing start at full pace the first strides are long; after that the legs always reach.
        if (i * DT > 0.5) for (const d of legLengths(g)) expect(d).toBeLessThan(LEG + 0.01);
      },
    );
    // About three steps a second at this pace.
    expect(steps).toBeGreaterThan(6);
  });
});

describe("a forehand drive", () => {
  const facing: Facing = -1;
  const stand: V3 = [0.4, 0, 5];
  const tc = 1.2;
  const keys: PlayerKey[] = [{ t: tc, stand, contact: contactFor(facing, stand, "drive", "fore", 0.9), stroke: "drive", wing: "fore" }];
  const at = (t: number) => {
    let out: Targets | null = null;
    run(frames(t + DT / 2, () => ({ pos: stand, keys, ball: null })), facing, (g) => (out = g));
    return out!;
  };

  it("loads the back foot, then moves the weight onto the front one", () => {
    // Left foot forward for a forehand: the front foot is ahead, so the hips move back, then forward.
    expect(at(tc - 0.36).pelvis[2]).toBeLessThan(-0.05);
    expect(at(tc + 0.3).pelvis[2]).toBeGreaterThan(0.05);
  });

  it("brings the back heel up through the finish", () => {
    expect(at(tc + 0.3).feet[1].heel).toBeGreaterThan(0.2);
    expect(at(tc - 0.36).feet[1].heel).toBeLessThan(0.05);
  });

  it("turns the hips through before the shoulders", () => {
    const g = at(tc - 0.12);
    expect(g.hips / 0.4).toBeLessThan(g.twist);
  });

  it("keeps the eyes on the contact point as the ball leaves", () => {
    expect(at(tc + 0.1).look).toEqual(keys[0].contact);
  });
});

describe("split step", () => {
  it("hops as the opponent's shot starts coming back", () => {
    const facing: Facing = -1;
    const pos: V3 = [0, 0, 6];
    const keys: PlayerKey[] = [{ t: 0, stand: pos }];
    // The near player faces -z: the ball goes away from them, then comes back.
    const ball = (t: number): V3 => [0, 1, t < 1 ? 3 - 8 * t : -5 + 8 * (t - 1)];
    let before = 0;
    let after = 0;
    run(frames(1.6, (t) => ({ pos, keys, ball: ball(t) })), facing, (g, _, i) => {
      const lift = Math.min(...g.feet.map((f) => f.ankle[1])) - RIG.ankle;
      if (i * DT > 0.5 && i * DT < 1) before = Math.max(before, lift);
      if (i * DT >= 1 && i * DT < 1.3) after = Math.max(after, lift);
    });
    expect(before).toBeLessThan(0.005);
    expect(after).toBeGreaterThan(0.03);
  });
});
