"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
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
  uniform float uDisc;
  uniform float uStars;
  uniform float uTime;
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
    if (uDisc > 0.0) {
      // The low sun: a white-gold disc with a tight bright aureole, the glare that makes you squint.
      float ang = acos(clamp(dot(d, uGlowDir), -1.0, 1.0));
      float aureole = exp(-ang / (uDisc * 2.2));
      c += uGlowColor * aureole * 0.55;
      c = mix(c, vec3(1.0, 0.97, 0.88), smoothstep(uDisc, uDisc * 0.82, ang));
    }

    if (uStars > 0.0) {
      // Two fields of stars, a sparse bright one and a dense faint one, each star off-centre in its
      // cell, warm or cool, and twinkling. They only show where the sky is dark enough.
      float dark = smoothstep(0.32, 0.06, dot(c, vec3(0.3, 0.59, 0.11)));
      float shown = smoothstep(0.03, 0.3, d.y) * dark;
      vec3 stars = vec3(0.0);
      for (int layer = 0; layer < 2; layer++) {
        float scale = layer == 0 ? 150.0 : 330.0;
        float rare = layer == 0 ? 0.993 : 0.985;
        vec3 p = d * scale;
        vec3 cell = floor(p);
        float seed = hash(cell);
        if (seed > rare) {
          vec3 at = vec3(hash(cell + 1.7), hash(cell + 3.1), hash(cell + 5.3)) * 0.5 + 0.25;
          float r = layer == 0 ? 0.3 : 0.24;
          float core = smoothstep(r, 0.0, length(fract(p) - at));
          float bright = layer == 0 ? 0.6 + 0.9 * hash(cell + 7.9) : 0.25 + 0.35 * hash(cell + 7.9);
          float rate = 1.2 + 3.0 * hash(cell + 9.2);
          float twinkle = 0.7 + 0.3 * sin(uTime * rate + seed * 40.0);
          vec3 tint = mix(vec3(0.78, 0.86, 1.0), vec3(1.0, 0.88, 0.72), hash(cell + 11.4));
          stars += tint * core * bright * twinkle;
        }
      }
      c += stars * uStars * shown;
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
      uDisc: { value: glow?.disc ?? 0 },
      uStars: { value: sky.stars ?? 0 },
      uTime: { value: 0 },
      uExposure: { value: exposure ?? 0 },
    };
  }, [sky, exposure]);
  // Only a sky with stars needs the clock, for their twinkling.
  const material = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    const m = material.current;
    if (m && m.uniforms.uStars.value > 0) m.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1000}>
      <sphereGeometry args={[1, 48, 24]} />
      <shaderMaterial
        ref={material}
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
