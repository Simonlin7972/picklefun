import { describe, expect, it } from "vitest";
import { COURT } from "../court";
import { KEYS, KeySwing, keyOf, type Key } from "./keys";
import { Practice } from "./practice";
import { swipeToIntent, type Swipe } from "./shot";
import { specialFor, zigzag } from "./special";

/** Space held for `ms`, with `also` held all the while, and the swipe it comes to. */
function hold(ms: number, ...also: Key[]): Swipe {
  const k = new KeySwing();
  for (const key of also) k.press(key, 0);
  k.press("swing", 0);
  return k.release("swing", ms)!;
}

describe("keys", () => {
  it("knows the arrows and WASD, and nothing else", () => {
    expect(keyOf("Space")).toBe("swing");
    expect(keyOf("ArrowLeft")).toBe("left");
    expect(keyOf("KeyD")).toBe("right");
    expect(keyOf("KeyW")).toBe("high");
    expect(keyOf("ArrowDown")).toBe("smash");
    expect(keyOf("Enter")).toBeNull();
  });

  it("makes no swipe until Space is down", () => {
    const k = new KeySwing();
    k.press("left", 0);
    expect(k.charging).toBe(false);
    expect(k.swipe(100)).toBeNull();
    expect(k.release("left", 200)).toBeNull();
    expect(k.release("swing", 300)).toBeNull();
  });
});

describe("keys to shots", () => {
  it("reads a tap of Space as a block", () => {
    expect(swipeToIntent(hold(KEYS.tap - 40)).kind).toBe("block");
  });

  it("goes deeper the longer Space is held: a dink, then a deep drive", () => {
    const short = swipeToIntent(hold(KEYS.tap + 20));
    expect(short.kind).toBe("dink");
    expect(short.depth).toBeLessThan(COURT.nvz);
    const long = swipeToIntent(hold(KEYS.full));
    expect(long.kind).toBe("drive");
    expect(long.depth).toBeGreaterThan(5.5);
    expect(swipeToIntent(hold(KEYS.full * 3))).toEqual(long);
    const depths = [150, 250, 350, 450, 550].map((ms) => swipeToIntent(hold(ms)).depth);
    expect([...depths].sort((a, b) => a - b)).toEqual(depths);
  });

  it("floats the ball with up: a soft drop when short, a lob when long", () => {
    expect(swipeToIntent(hold(KEYS.full, "high")).kind).toBe("lob");
    const soft = swipeToIntent(hold(300, "high"));
    expect(soft.kind).toBe("drop");
    expect(soft.clearance).toBeGreaterThan(swipeToIntent(hold(300)).clearance);
  });

  it("smashes with down, held or just tapped", () => {
    expect(swipeToIntent(hold(400, "smash")).kind).toBe("smash");
    expect(swipeToIntent(hold(40, "smash")).kind).toBe("smash");
    expect(swipeToIntent(hold(400, "smash", "high")).kind).toBe("smash");
  });

  it("aims with left and right, wider the longer they are held", () => {
    const aimed = (key: Key, ms: number) => {
      const k = new KeySwing();
      k.press("swing", 0);
      k.press(key, 0);
      k.release(key, ms);
      return swipeToIntent(k.release("swing", 400)!).aim;
    };
    expect(aimed("right", 100)).toBeGreaterThan(0.1);
    expect(aimed("right", 200)).toBeGreaterThan(aimed("right", 100));
    expect(aimed("left", 100)).toBeCloseTo(-aimed("right", 100));
    expect(swipeToIntent(hold(400)).aim).toBe(0);
  });

  it("only leans while Space is down, and comes back with the other key", () => {
    const k = new KeySwing();
    k.press("right", 0);
    k.press("swing", 1000);
    expect(swipeToIntent(k.swipe(1200)!).aim).toBeCloseTo((KEYS.turn * 200) / 1000);
    k.release("right", 1200);
    k.press("left", 1200);
    expect(swipeToIntent(k.release("swing", 1400)!).aim).toBeCloseTo(0);
  });

  it("ignores a held key repeating", () => {
    const k = new KeySwing();
    k.press("swing", 0);
    k.press("swing", 300);
    expect(k.release("swing", 400)).toEqual(hold(400));
  });

  it("forgets everything when cancelled", () => {
    const k = new KeySwing();
    k.press("smash", 0);
    k.press("swing", 0);
    k.cancel();
    expect(k.charging).toBe(false);
    expect(k.release("swing", 300)).toBeNull();
    k.press("swing", 400);
    expect(swipeToIntent(k.release("swing", 800)!).kind).not.toBe("smash");
  });
});

describe("keys to power shots", () => {
  const power = (s: Swipe) => specialFor(s, swipeToIntent(s));

  it("asks for each power shot the way a finger does", () => {
    expect(power(hold(KEYS.full))).toBe("rocket");
    expect(power(hold(60))).toBe("ghost");
    expect(power(hold(150))).toBe("ghost");
    expect(power(hold(300, "smash"))).toBe("thunder");
    expect(power(hold(KEYS.full, "high"))).toBe("meteor");
    expect(power(hold(300, "high"))).toBe("blink");
  });

  it("goes around the post with left or right held all the way", () => {
    const s = hold(KEYS.full, "right");
    expect(power(s)).toBe("post");
    expect(s.dx).toBeGreaterThan(0);
    expect(power(hold(KEYS.full, "left"))).toBe("post");
    // Aimed, but not all the way over, it is still the shot it was.
    const k = new KeySwing();
    k.press("swing", 0);
    k.press("right", 0);
    k.release("right", 250);
    expect(power(k.release("swing", KEYS.full)!)).toBe("rocket");
  });

  it("splits the ball with left, right, left", () => {
    const k = new KeySwing();
    k.press("swing", 0);
    (["left", "right", "left"] as const).forEach((key, i) => {
      k.press(key, 100 + i * 80);
      k.release(key, 160 + i * 80);
    });
    const s = k.release("swing", 450)!;
    expect(zigzag(s)).toBe(true);
    expect(power(s)).toBe("split");

    // Aiming one way and correcting back is not a zigzag.
    const fix = new KeySwing();
    fix.press("swing", 0);
    fix.press("left", 50);
    fix.release("left", 200);
    fix.press("right", 220);
    fix.release("right", 300);
    expect(zigzag(fix.release("swing", 450)!)).toBe(false);
  });
});

describe("a rally on the keyboard", () => {
  it("returns the ball like a finger does", () => {
    const p = new Practice(7);
    p.begin(0);
    p.update(0);
    let t = 0;
    for (let rally = 0; rally < 4; rally++) {
      while (!(p.contact && p.hitter === "far")) p.update((t += 1 / 60));
      const at = p.contact.at;
      while (t + 1 / 60 < at) p.update((t += 1 / 60));
      // High balls are smashed; the rest are driven back.
      expect(p.swipe(p.ball(at)[1] > 1.8 ? hold(60, "smash") : hold(480), at)).toBe("hit");
      p.update((t = at));
    }
    expect(p.streak).toBeGreaterThanOrEqual(3);
  });
});
