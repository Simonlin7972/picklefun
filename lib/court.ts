// Official pickleball court dimensions, in metres.
// Axes: x = across the court, z = along the court (net at z = 0), y = up.

export const FT = 0.3048;
export const IN = 0.0254;

export const COURT = {
  width: 20 * FT,
  length: 44 * FT,
  halfW: 10 * FT,
  halfL: 22 * FT,
  /** Depth of the non-volley zone (kitchen), measured from the net. */
  nvz: 7 * FT,
  line: 2 * IN,
  netSide: 36 * IN,
  netCenter: 34 * IN,
  /** Net posts stand 1 ft outside each sideline. */
  postX: 11 * FT,
  /** Recommended total playing surface is 34 x 64 ft. */
  surroundHalfW: 17 * FT,
  surroundHalfL: 32 * FT,
  ballR: 0.037,
} as const;

/** Height of the top of the net at a given x: 34 in at centre, 36 in at the sidelines. */
export function netHeight(x: number): number {
  const t = x / COURT.halfW;
  return COURT.netCenter + (COURT.netSide - COURT.netCenter) * t * t;
}
