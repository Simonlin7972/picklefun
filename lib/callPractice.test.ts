import { describe, expect, it } from "vitest";
import { CALL_ROUNDS } from "./callPractice";

describe("score-calling practice", () => {
  it("follows the scoring rules from the opening call", () => {
    expect(CALL_ROUNDS[0].map((q) => q.correct)).toEqual(["0-0-1", "1-0-1", "2-0-1", "2-0-2", "3-0-2", "0-3-1", "1-3-1", "1-3-2"]);
    expect(CALL_ROUNDS[1].map((q) => q.correct)).toEqual(["6-4-2", "7-4-2", "4-7-1", "5-7-1", "6-7-1", "6-7-2", "7-6-1", "8-6-1"]);
  });

  it("offers four different calls, one of them right, and not always in the same place", () => {
    for (const round of CALL_ROUNDS) {
      for (const q of round) {
        expect(new Set(q.options).size, q.before).toBe(4);
        expect(q.options).toContain(q.correct);
      }
      expect(new Set(round.map((q) => q.options.indexOf(q.correct))).size).toBeGreaterThan(1);
    }
  });

  it("covers every way the call can change in the first round", () => {
    expect(new Set(CALL_ROUNDS[0].map((q) => q.why))).toEqual(new Set(["openingSideOut", "point", "secondServer", "sideOut"]));
  });
});
