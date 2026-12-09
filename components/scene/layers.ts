/**
 * The court floor is a stack of flat sheets a few millimetres apart: the surround, the
 * court, the kitchen, the lines, then the teaching overlays. Seen from across the park the
 * depth buffer cannot tell sheets that close apart, and they flicker through each other as
 * the camera moves. So each sheet is also pulled towards the camera by its place in the
 * stack, which keeps the order at any distance.
 */
export const LAYER = {
  /** The land around the court, pushed back so a kerb or a slab just above it always shows. */
  ground: -2,
  /** Paths and paving laid on the ground. */
  path: -1,
  surround: 1,
  court: 2,
  kitchen: 3,
  lines: 4,
  /** Zones, tints, targets and markers drawn on the floor. */
  overlay: 6,
} as const;

/** Material props that keep a floor sheet above the layers below it. */
export function layerOffset(layer: number) {
  return { polygonOffset: true, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer };
}
