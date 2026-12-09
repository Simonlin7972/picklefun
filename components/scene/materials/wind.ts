import * as THREE from "three";

/** The one clock every swaying thing reads, so a gust moves the whole scene together. */
export const WIND = { windTime: { value: 0 } };

/** Sets the wind's clock; call it each frame with the scene clock's elapsed time. */
export function tickWind(elapsed: number) {
  WIND.windTime.value = elapsed;
}

export type WindOptions = {
  /** How far, in metres, the top sways at the strongest gust. */
  bend: number;
  /** Height in the mesh's own units where the sway reaches `bend`; below it the sway falls off with the square of height. */
  height: number;
  /** A faster shiver of each vertex, in metres, as of leaves or blades in the breeze. */
  flutter?: number;
  /** How quickly the gusts come and go: 1 for trees, more for grass. */
  speed?: number;
};

/**
 * Makes a material sway in the wind. The sway grows with height above the mesh's own origin
 * (a tree's foot, a blade's root), leans mostly one way (the wind's), comes in gusts that roll
 * across the ground, and each instance of an instanced mesh catches them at its own moment.
 * Shadows keep the still shape, which is close enough for a gentle sway.
 */
export function withWind<T extends THREE.Material>(material: T, { bend, height, flutter = 0, speed = 1 }: WindOptions, key = "") {
  const uniforms = {
    ...WIND,
    windBend: { value: bend },
    windHeight: { value: height },
    windFlutter: { value: flutter },
    windSpeed: { value: speed },
  };
  const previous = material.onBeforeCompile.bind(material);
  const previousKey = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    previous(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${WIND_PARS}`)
      .replace("#include <project_vertex>", WIND_PROJECT);
  };
  material.customProgramCacheKey = () => `${previousKey()}|wind${key}`;
  return material;
}

const WIND_PARS = /* glsl */ `
uniform float windTime;
uniform float windBend;
uniform float windHeight;
uniform float windFlutter;
uniform float windSpeed;
`;

/** three's own projection, with the sway added once the instance is placed in the scene. */
const WIND_PROJECT = /* glsl */ `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
  vec3 windRoot = instanceMatrix[ 3 ].xyz;
#else
  vec3 windRoot = vec3( 0.0 );
#endif
{
  float k = clamp( transformed.y / windHeight, 0.0, 1.6 );
  k *= k;
  // Gusts travel across the ground from the north-west, so neighbours lean a moment apart.
  float phase = dot( ( modelMatrix * vec4( windRoot, 1.0 ) ).xz, vec2( 0.045, 0.03 ) );
  float t = windTime * windSpeed;
  float gust = 0.55 + 0.3 * sin( t * 0.7 - phase ) + 0.15 * sin( t * 1.9 - phase * 2.3 );
  float sway = 0.25 * sin( t * 2.6 + phase * 3.1 );
  vec2 dir = normalize( vec2( 0.8, 0.6 ) );
  mvPosition.xz += dir * windBend * k * ( gust + sway );
  mvPosition.y -= windBend * k * 0.25 * gust * gust;
  if ( windFlutter > 0.0 ) {
    vec3 seed = transformed * vec3( 3.1, 2.3, 2.7 ) + windRoot;
    mvPosition.xyz += windFlutter * sqrt( k ) * vec3(
      sin( t * 7.0 + seed.x + seed.y ),
      sin( t * 8.3 + seed.y + seed.z ) * 0.5,
      sin( t * 6.1 + seed.z + seed.x )
    );
  }
}
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

/**
 * Makes a cloth billow: each vertex moves along the cloth's own z (its normal, for a flat sheet
 * laid in x–y) by up to `amount` metres, times `pinned`, a GLSL expression in `position` that is
 * 0 where the cloth is fastened (a sail's mast, a shade sail's corners) and 1 where it is free.
 * The swell follows the same gusts as the trees and grass.
 */
export function withBillow<T extends THREE.Material>(material: T, { amount, pinned, speed = 1 }: { amount: number; pinned: string; speed?: number }, key: string) {
  const uniforms = { ...WIND, billowAmount: { value: amount }, billowSpeed: { value: speed } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float windTime;\nuniform float billowAmount;\nuniform float billowSpeed;")
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        {
          float free = clamp( ${pinned}, 0.0, 1.0 );
          float phase = dot( modelMatrix[ 3 ].xz, vec2( 0.045, 0.03 ) );
          float t = windTime * billowSpeed;
          float gust = 0.6 + 0.3 * sin( t * 0.7 - phase ) + 0.1 * sin( t * 1.9 - phase * 2.3 );
          float ripple = 0.18 * sin( t * 3.1 + position.x * 1.3 + position.y * 0.9 );
          transformed.z += billowAmount * free * ( gust + ripple );
        }`,
      );
  };
  material.customProgramCacheKey = () => `billow-${key}`;
  return material;
}
