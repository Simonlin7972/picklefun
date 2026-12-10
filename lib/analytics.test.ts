import { describe, expect, it } from "vitest";
import { bucket, visitBucket } from "./analytics";

const DAY = 86_400_000;

describe("visitBucket", () => {
  const first = Date.UTC(2026, 11, 1);
  it("is new on the first day", () => {
    expect(visitBucket(first, first)).toBe("new");
    expect(visitBucket(first, first + DAY - 1)).toBe("new");
  });
  it("counts whole days since the first visit", () => {
    expect(visitBucket(first, first + DAY)).toBe("d1-7");
    expect(visitBucket(first, first + 7 * DAY)).toBe("d1-7");
    expect(visitBucket(first, first + 8 * DAY)).toBe("d8-30");
    expect(visitBucket(first, first + 30 * DAY)).toBe("d8-30");
    expect(visitBucket(first, first + 31 * DAY)).toBe("30+");
  });
});

describe("bucket", () => {
  const edges = [5, 10, 20];
  it("names the range a value falls in", () => {
    expect(bucket(0, edges)).toBe("<5");
    expect(bucket(5, edges)).toBe("5-10");
    expect(bucket(19, edges)).toBe("10-20");
    expect(bucket(20, edges)).toBe("20+");
  });
});
