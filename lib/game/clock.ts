/**
 * The game's own clock, in seconds. It runs with the page's clock but can stop for a moment
 * (a hit-stop, so a perfect hit lands with weight) or run slow (a smash in slow motion).
 *
 * Everything in the game reads this clock, so the ball, the players and the timing window all
 * freeze or slow together, and a swipe is judged on the same time the ball is drawn on.
 */
export class GameClock {
  private game = 0;
  private last: number | null = null;
  private holdUntil = -Infinity;
  private slowUntil = -Infinity;
  private slowScale = 1;

  /** Paused: game time stands still until resumed. */
  paused = false;

  /** How fast game time runs at a moment on the page's clock. */
  private scale(real: number) {
    if (this.paused || real < this.holdUntil) return 0;
    if (real < this.slowUntil) return this.slowScale;
    return 1;
  }

  /** Advance to `real` (seconds on the page's clock) and return the game time. */
  tick(real: number): number {
    if (this.last === null) this.last = real;
    const dt = Math.min(Math.max(real - this.last, 0), 0.1);
    this.game += dt * this.scale(this.last);
    this.last = real;
    return this.game;
  }

  /** The game time now, as of the last tick. */
  get now() {
    return this.game;
  }

  /** The game time at a moment on the page's clock near the last tick, such as a pointer event's. */
  at(real: number): number {
    if (this.last === null) return this.game;
    return this.game + (real - this.last) * this.scale(this.last);
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  /** Stop game time for `seconds` of real time, from `real`. */
  hold(real: number, seconds: number) {
    this.holdUntil = Math.max(this.holdUntil, real + seconds);
  }

  /** Run game time at `scale` for `seconds` of real time, after any hold. */
  slow(real: number, scale: number, seconds: number) {
    const from = Math.max(real, this.holdUntil);
    this.slowScale = scale;
    this.slowUntil = from + seconds;
  }
}
