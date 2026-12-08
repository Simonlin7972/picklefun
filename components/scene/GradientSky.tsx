"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { SkyConfig } from "@/lib/scenes";
import { INVERSE_ACES_GLSL } from "@/lib/tonemap";

type Gradient = Extract<SkyConfig, { kind: "gradient" }>;

const VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    // Follow the camera and sit on the far plane, so the dome is always behind everything.
    vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;

const FRAGMENT = /* glsl */ `
  ${INVERSE_ACES_GLSL}
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform float uMidAt;
  uniform vec3 uGlowDir;
  uniform vec3 uGlowColor;
  uniform float uGlowTightness;
  uniform float uGlowStrength;
  uniform float uStars;
  /** Exposure of the finishing passes' tone mapping, or 0 when the frame is drawn straight to the screen. */
  uniform float uExposure;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0);
    vec3 c = h < uMidAt
      ? mix(uHorizon, uMid, smoothstep(0.0, uMidAt, h))
      : mix(uMid, uTop, smoothstep(uMidAt, 1.0, h));
    // Below the horizon the sky colour carries on, a little darker, behind the far land.
    c = mix(c, uHorizon * 0.8, smoothstep(0.0, -0.3, d.y));

    // A soft glow around one direction: the low sun, or a city's light.
    float g = max(dot(d, uGlowDir), 0.0);
    c += uGlowColor * (pow(g, uGlowTightness) * uGlowStrength);

    if (uStars > 0.0) {
      vec3 p = d * 260.0;
      float seed = hash(floor(p));
      float dot2 = length(fract(p) - 0.5);
      float star = step(0.9965, seed) * smoothstep(0.32, 0.0, dot2) * smoothstep(0.08, 0.45, d.y);
      c += vec3(star * uStars);
    }

    // The painted colours are final, so undo the tone mapping the finishing passes will apply.
    if (uExposure > 0.0) c = inverseAces(c, uExposure);

    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * A painted sky dome. It is cheap, works at any time of day, and can be baked into the reflections.
 * `exposure` is the finishing passes' exposure when they draw the frame, so the sky keeps its painted colours.
 */
export function GradientSky({ sky, exposure = null }: { sky: Gradient; exposure?: number | null }) {
  const uniforms = useMemo(() => {
    const glow = sky.glow;
    return {
      uTop: { value: new THREE.Color(sky.top) },
      uMid: { value: new THREE.Color(sky.mid) },
      uHorizon: { value: new THREE.Color(sky.horizon) },
      uMidAt: { value: sky.midAt },
      uGlowDir: { value: new THREE.Vector3(...(glow?.dir ?? [0, 1, 0])).normalize() },
      uGlowColor: { value: new THREE.Color(glow?.color ?? "#000000") },
      uGlowTightness: { value: glow?.tightness ?? 1 },
      uGlowStrength: { value: glow?.strength ?? 0 },
      uStars: { value: sky.stars ?? 0 },
      uExposure: { value: exposure ?? 0 },
    };
  }, [sky, exposure]);

  return (
    <mesh frustumCulled={false} renderOrder={-1000}>
      <sphereGeometry args={[1, 48, 24]} />
      <shaderMaterial
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  );
}
