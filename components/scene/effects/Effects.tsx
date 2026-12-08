"use client";

import { Bloom, EffectComposer, N8AO, Noise, SMAA, ToneMapping, Vignette, wrapEffect } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { HalfFloatType } from "three";
import type { Quality } from "@/lib/quality";
import type { PostConfig } from "@/lib/scenes";
import { ExposureEffect, GradeEffect } from "./Grade";

const Exposure = wrapEffect(ExposureEffect);
const Grade = wrapEffect(GradeEffect);

/**
 * Develops the drawn frame the way a photograph is finished: contact shading where
 * surfaces meet, glow around lights, tone mapping, the location's colour grade, a soft
 * vignette and fine grain. While mounted it draws the frame itself.
 */
export function Effects({ post, quality }: { post: PostConfig; quality: Quality }) {
  const msaa = quality.aa === "msaa";
  const full = quality.ao === "full";
  return (
    <EffectComposer multisampling={msaa ? 4 : 0} frameBufferType={HalfFloatType}>
      <N8AO
        enabled={quality.ao !== "off"}
        aoRadius={post.ao.radius}
        intensity={post.ao.intensity}
        distanceFalloff={1}
        halfRes={!full}
        quality={full ? "high" : "medium"}
      />
      {post.bloom && quality.bloom ? (
        <Bloom
          mipmapBlur
          intensity={post.bloom.intensity}
          luminanceThreshold={post.bloom.threshold}
          luminanceSmoothing={0.2}
          radius={post.bloom.radius}
        />
      ) : (
        <></>
      )}
      <Exposure exposure={post.exposure} />
      {/* The same curve the canvas uses without these passes, which the locations were lit for. */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Grade {...post.grade} />
      <Vignette offset={0.32} darkness={post.vignette} />
      {full ? <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.22} /> : <></>}
      {msaa ? <></> : <SMAA />}
    </EffectComposer>
  );
}
