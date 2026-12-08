import { Effect } from "postprocessing";
import { Uniform, Vector3 } from "three";

// Runs on the tone-mapped frame, in the 0–1 range. It works on gamma-encoded values so
// the contrast curve and the tints behave like a photo edit rather than in linear light.
const fragment = /* glsl */ `
uniform float contrast;
uniform float saturation;
uniform vec3 shadows;
uniform vec3 highlights;
uniform float tint;

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 g = pow(clamp(inputColor.rgb, 0.0, 1.0), vec3(1.0 / 2.2));
  float y = dot(g, LUMA);

  // Split toning: only the hue of each tint, so it shifts colour without lifting or crushing.
  vec3 lowTint = shadows - dot(shadows, LUMA);
  vec3 highTint = highlights - dot(highlights, LUMA);
  float low = (1.0 - y) * (1.0 - y);
  float high = y * y;
  g += tint * (lowTint * low + highTint * high);

  // A gentle S-curve: deeper shadows and brighter highlights, with no clipping at either end.
  vec3 s = g * g * (3.0 - 2.0 * g);
  g = mix(g, s, clamp(contrast * 2.0, 0.0, 1.0));

  y = dot(g, LUMA);
  g = mix(vec3(y), g, saturation);

  outputColor = vec4(pow(max(g, 0.0), vec3(2.2)), inputColor.a);
}
`;

/** Scales the linear frame before tone mapping, like opening or closing the aperture. */
export class ExposureEffect extends Effect {
  constructor({ exposure = 1 }: { exposure?: number } = {}) {
    super(
      "ExposureEffect",
      /* glsl */ `
        uniform float exposure;
        void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
          outputColor = vec4(inputColor.rgb * exposure, inputColor.a);
        }
      `,
      { uniforms: new Map<string, Uniform>([["exposure", new Uniform(exposure)]]) },
    );
  }
}

/** "#rrggbb" as gamma-encoded 0–1 values, the space the grade works in. */
function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

export type GradeOptions = {
  contrast?: number;
  saturation?: number;
  shadows?: string;
  highlights?: string;
  tint?: number;
};

/** A colour grade for the finished frame: contrast, saturation and split toning. */
export class GradeEffect extends Effect {
  constructor({ contrast = 0, saturation = 1, shadows = "#808080", highlights = "#808080", tint = 0 }: GradeOptions = {}) {
    super("GradeEffect", fragment, {
      uniforms: new Map<string, Uniform>([
        ["contrast", new Uniform(contrast)],
        ["saturation", new Uniform(saturation)],
        ["shadows", new Uniform(rgb(shadows))],
        ["highlights", new Uniform(rgb(highlights))],
        ["tint", new Uniform(tint)],
      ]),
    });
  }
}
