import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { build, OUTPUTS, toHex, toP3 } from "../scripts/tokens";

describe("design tokens", () => {
  it("has every generated file in step with design/tokens.json (run `npm run tokens` if not)", () => {
    const files = build();
    for (const [kind, path] of Object.entries(OUTPUTS)) {
      expect(readFileSync(join(process.cwd(), path), "utf8"), path).toBe(files[kind as keyof typeof files]);
    }
  });

  it("turns Tailwind's oklch into the same hex Tailwind publishes", () => {
    expect(toHex("oklch(89.7% 0.196 126.665)")).toBe("#bbf451"); // lime-300
    expect(toHex("oklch(12.9% 0.042 264.695)")).toBe("#020618"); // slate-950
    expect(toHex("oklch(70.4% 0.191 22.216)")).toBe("#ff6467"); // red-400
    expect(toHex("#0b1220")).toBe("#0b1220");
  });

  it("keeps lime vivid in Display P3 rather than clipping it to sRGB", () => {
    const [r, g, b] = toP3("oklch(89.7% 0.196 126.665)");
    expect(g).toBeGreaterThan(0.9);
    expect(r).toBeGreaterThan(0.7);
    expect(b).toBeLessThan(0.5);
    // White stays white.
    expect(toP3("#ffffff").map((c) => +c.toFixed(3))).toEqual([1, 1, 1]);
  });
});
