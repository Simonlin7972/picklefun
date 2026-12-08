import * as THREE from "three";

/*
 * The finishing passes tone-map the whole frame with three.js's ACES curve. Some colours
 * are already final as authored: the painted sky, the fog that fades distant things into
 * it, and the bright teaching overlays. Drawn straight to the screen they skip tone
 * mapping; through the finishing passes they would be darkened and greyed with the rest.
 * Running them through the inverse curve first means they come out exactly as authored.
 */

// three.js's ACES fit (tonemapping_pars_fragment): exposure / 0.6, an input matrix,
// a rational curve per channel, then an output matrix. Below are the two matrices
// inverted, column by column as GLSL's mat3 takes them.
const IN_INV = [
  [1.764741, -0.147028, -0.036337],
  [-0.675778, 1.160252, -0.162436],
  [-0.088963, -0.013224, 1.198773],
];
const OUT_INV = [
  [0.643038, 0.059269, 0.005962],
  [0.311187, 0.931436, 0.063929],
  [0.045775, 0.009295, 0.930118],
];

// The rational curve's coefficients: y = (v² + A·v − B) / (C·v² + D·v + E).
const A = 0.0245786;
const B = 0.000090537;
const C = 0.983729;
const D = 0.432951;
const E = 0.238081;
/** The curve never quite reaches 1, so targets are held a little below it. */
const CEIL = 0.998;

const glslMat = (m: number[][]) => `mat3(${m.map((c) => `vec3(${c.map((v) => v.toFixed(6)).join(", ")})`).join(", ")})`;

/** GLSL: the linear colour that ACES at `exposure` turns into `target`. */
export const INVERSE_ACES_GLSL = /* glsl */ `
vec3 inverseAces(vec3 target, float exposure) {
  vec3 w = ${glslMat(OUT_INV)} * clamp(target, 0.0, ${CEIL.toFixed(3)});
  w = clamp(w, 0.0, ${CEIL.toFixed(3)});
  vec3 qa = 1.0 - w * ${C};
  vec3 qb = ${A} - w * ${D};
  vec3 qc = -(${B} + w * ${E});
  vec3 v = (-qb + sqrt(qb * qb - 4.0 * qa * qc)) / (2.0 * qa);
  return max(${glslMat(IN_INV)} * v * (0.6 / exposure), 0.0);
}
`;

function mulColumns(m: number[][], v: [number, number, number]): [number, number, number] {
  return [0, 1, 2].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]) as [number, number, number];
}

/** The linear colour that ACES at `exposure` turns into `color`. Same as the GLSL above. */
export function inverseAces(color: THREE.Color, exposure: number): THREE.Color {
  const clamp = (x: number) => Math.min(Math.max(x, 0), CEIL);
  const w = mulColumns(OUT_INV, [clamp(color.r), clamp(color.g), clamp(color.b)]).map(clamp);
  const v = w.map((y) => {
    const qa = 1 - y * C;
    const qb = A - y * D;
    const qc = -(B + y * E);
    return (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa);
  }) as [number, number, number];
  const out = mulColumns(IN_INV, v).map((x) => Math.max(x * (0.6 / exposure), 0));
  return new THREE.Color(out[0], out[1], out[2]);
}

/**
 * A colour as authored, adjusted so it survives the finishing passes' tone mapping.
 * `exposure` is null when the frame is drawn straight to the screen.
 */
export function displayColor(color: THREE.ColorRepresentation, exposure: number | null): THREE.Color {
  const c = new THREE.Color(color);
  return exposure === null ? c : inverseAces(c, exposure);
}
