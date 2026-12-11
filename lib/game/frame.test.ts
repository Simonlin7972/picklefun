import { describe, expect, it } from "vitest";
import type { V3 } from "../trajectory";
import { keepInFrame } from "./frame";

/** A phone held upright: 62° tall, and so about 31° across. */
const FOV = 62;
const ASPECT = 375 / 812;
const MARGIN = 0.72;
const half = Math.atan(Math.tan((FOV * Math.PI) / 360) * ASPECT);
const eye: V3 = [-1.5, 4.1, 12.6];
const look: V3 = [-1, 0, -1.2];
/** How far off the middle of the frame `q` sits when looking at `at`, as a share of the half-width. */
const offFrame = (at: V3, q: V3) => {
  const yaw = (p: V3) => Math.atan2(p[0] - eye[0], eye[2] - p[2]);
  return (yaw(q) - yaw(at)) / half;
};

describe("keepInFrame", () => {
  it("leaves the view alone when everyone is already in it", () => {
    expect(keepInFrame(eye, look, [[-1, 0, 7], [-0.5, 1, 6.6]], FOV, ASPECT, MARGIN)).toBe(look);
  });

  it("turns toward a player run out past the left sideline, just enough to bring them in", () => {
    const player: V3 = [-4.6, 0, 7];
    const contact: V3 = [-4.1, 0.8, 6.7];
    expect(Math.abs(offFrame(look, player))).toBeGreaterThan(1);
    const turned = keepInFrame(eye, look, [player, contact], FOV, ASPECT, MARGIN);
    expect(offFrame(turned, player)).toBeCloseTo(-MARGIN, 5);
    expect(Math.abs(offFrame(turned, contact))).toBeLessThanOrEqual(MARGIN + 1e-9);
    // It turns, it does not tilt: the same height and distance away.
    expect(turned[1]).toBe(look[1]);
    expect(Math.hypot(turned[0] - eye[0], turned[2] - eye[2])).toBeCloseTo(Math.hypot(look[0] - eye[0], look[2] - eye[2]), 9);
  });

  it("turns right for a ball wide on the right", () => {
    const turned = keepInFrame(eye, look, [[3.8, 0, 6.8]], FOV, ASPECT, MARGIN);
    expect(turned[0]).toBeGreaterThan(look[0]);
  });

  it("looks between two points too far apart to both fit", () => {
    const a: V3 = [-6, 0, 8];
    const b: V3 = [4, 0, 8];
    const turned = keepInFrame(eye, look, [a, b], FOV, ASPECT, MARGIN);
    expect(offFrame(turned, a)).toBeCloseTo(-offFrame(turned, b), 5);
  });
});
