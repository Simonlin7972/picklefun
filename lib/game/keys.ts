import { LONG, SHORT, SLOW, type Swipe } from "./shot";

/**
 * Finger Pickle on a keyboard: the keys make the swipe a finger would have made, and the game
 * plays that swipe as it does any other. So the rules, the power shots, the levels and the
 * records are the same ones, whichever way the shot was asked for.
 *
 * The mapping, each key standing for one thing a finger does:
 * - Space held is the swipe's length: the longer it is held, the deeper the ball goes. Letting
 *   go is the finger lifting, which is when the ball is struck. A quick tap is a tap: a block.
 * - Left and right lean the swipe over, further the longer they are held, all the way to
 *   sideways (which a power shot steers around the post).
 * - Up is a slow swipe: a soft drop when short, a lob when long.
 * - Down is a swipe down: a smash.
 * - Left, right, left while Space is held is a zigzag.
 */
export type Key = "swing" | "left" | "right" | "high" | "smash";

const CODES: Record<string, Key> = {
  Space: "swing",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "high",
  KeyW: "high",
  ArrowDown: "smash",
  KeyS: "smash",
};

/** What a key on the keyboard does in the game, by its `KeyboardEvent.code`, or null if nothing. */
export const keyOf = (code: string): Key | null => CODES[code] ?? null;

export const KEYS = {
  /** Space held for less than this (ms) is a tap. */
  tap: 120,
  /** Held this long (ms), the swipe is at its longest. */
  full: 600,
  /** How fast left and right lean the swipe over, in radians a second. */
  turn: 1.6,
  /** The furthest it leans: past sideways enough to go around the post, short of flat. */
  widest: 1.2,
  /** How long (ms) the swipe of a plain hit takes: a finger's flick, faster the longer it is. */
  flick: 130,
  /** Each left or right pressed while Space is held steps the zigzag this far across (share of the height). */
  zig: 0.08,
  /** The screen height the swipe is measured against. Only its proportions matter. */
  h: 1000,
};

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/**
 * The keys held, and the swipe they amount to. Times are in milliseconds, on any one clock (the
 * events' own `timeStamp`).
 */
export class KeySwing {
  private held = new Set<Key>();
  /** When Space went down, or null while it is up. */
  private since: number | null = null;
  /** How far the swipe leans, in radians to the right, and when that was last brought up to date. */
  private lean = 0;
  private leantAt = 0;
  /** The left and right presses since Space went down, as a finger's path across the screen. */
  private trace: [number, number][] = [[0, 0]];

  /** Whether Space is down: a swipe is being made. */
  get charging(): boolean {
    return this.since !== null;
  }

  /** A key went down at `t`. A key that is already down (the keyboard repeating it) changes nothing. */
  press(key: Key, t: number) {
    if (this.held.has(key)) return;
    this.turn(t);
    this.held.add(key);
    if (key === "swing") {
      this.since = t;
      this.lean = 0;
      this.leantAt = t;
      this.trace = [[0, 0]];
    } else if (this.since !== null && (key === "left" || key === "right")) {
      const [x, y] = this.trace[this.trace.length - 1];
      this.trace.push([x + (key === "right" ? 1 : -1) * KEYS.zig * KEYS.h, y - KEYS.zig * KEYS.h]);
    }
  }

  /** A key came up at `t`. Space coming up is the hit: its swipe is returned. */
  release(key: Key, t: number): Swipe | null {
    if (!this.held.has(key)) return null;
    const swipe = key === "swing" ? this.swipe(t) : null;
    this.turn(t);
    this.held.delete(key);
    if (key === "swing") this.since = null;
    return swipe;
  }

  /** The swipe so far, as if Space came up at `t`; null while it is up. */
  swipe(t: number): Swipe | null {
    if (this.since === null) return null;
    this.turn(t);
    const ms = Math.max(t - this.since, 0);
    const smash = this.held.has("smash");
    // A smash is a reflex: it need not be held first.
    if (ms < KEYS.tap && !smash) return { dx: 0, dy: 0, ms, h: KEYS.h };
    const reach = clamp((ms - KEYS.tap) / (KEYS.full - KEYS.tap), 0, 1);
    const len = SHORT + reach * (LONG - SHORT);
    const px = len * KEYS.h;
    return {
      dx: px * Math.sin(this.lean),
      dy: px * Math.cos(this.lean) * (smash ? 1 : -1),
      // Up slows the swipe to under the slowest that counts, whatever its length.
      ms: this.held.has("high") && !smash ? (len / (SLOW * 0.8)) * 1000 : KEYS.flick,
      h: KEYS.h,
      path: this.trace.length > 1 ? this.trace : undefined,
    };
  }

  /** Every key let go, and no swipe made: the window lost the keyboard, or the game stopped. */
  cancel() {
    this.held.clear();
    this.since = null;
  }

  /** Leans the swipe by however long left or right has been held since it was last brought up to date. */
  private turn(t: number) {
    if (this.since === null) return;
    const dir = (this.held.has("right") ? 1 : 0) - (this.held.has("left") ? 1 : 0);
    this.lean = clamp(this.lean + (dir * KEYS.turn * Math.max(t - this.leantAt, 0)) / 1000, -KEYS.widest, KEYS.widest);
    this.leantAt = t;
  }
}
