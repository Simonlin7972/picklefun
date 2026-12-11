import type { V3 } from "../trajectory";

/**
 * Turns a view, standing at `eye` and looking at `look`, as little as it takes to bring every one
 * of `points` within `margin` of the frame's half-width. Only the turn left or right: a camera
 * behind the court looks along -z, and what leaves the frame on a phone held upright is what is
 * out to the side, since a tall screen sees far less across than up and down.
 *
 * `fov` is the vertical field of view in degrees and `aspect` the width over the height. Returns
 * the new point to look at, as far away as `look` was, or `look` itself when all is in view. If
 * the points spread wider than the frame, it looks at the middle of them.
 */
export function keepInFrame(eye: V3, look: V3, points: V3[], fov: number, aspect: number, margin: number): V3 {
  const half = Math.atan(Math.tan((fov * Math.PI) / 360) * aspect) * margin;
  // Angles to the right of straight down -z, as seen from above.
  const yawOf = (q: V3) => Math.atan2(q[0] - eye[0], eye[2] - q[2]);
  const yaw = yawOf(look);
  let from = -Infinity;
  let to = Infinity;
  for (const q of points) {
    const a = yawOf(q) - yaw;
    from = Math.max(from, a - half);
    to = Math.min(to, a + half);
  }
  const turn = from > to ? (from + to) / 2 : Math.min(Math.max(0, from), to);
  if (turn === 0) return look;
  const dist = Math.hypot(look[0] - eye[0], look[2] - eye[2]);
  return [eye[0] + Math.sin(yaw + turn) * dist, look[1], eye[2] - Math.cos(yaw + turn) * dist];
}
