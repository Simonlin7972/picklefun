"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RenderPipeline, type Node, type WebGPURenderer } from "three/webgpu";
import {
  diffuseColor,
  metalness,
  mrt,
  normalView,
  packNormalToRGB,
  output,
  pass,
  roughness,
  sample,
  unpackRGBToNormal,
  vec4,
  velocity,
} from "three/tsl";
import { ao } from "three/examples/jsm/tsl/display/GTAONode.js";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";
import { ssgi } from "three/examples/jsm/tsl/display/SSGINode.js";
import { ssr } from "three/examples/jsm/tsl/display/SSRNode.js";
import { traa } from "three/examples/jsm/tsl/display/TRAANode.js";

export type GpuFx = { ssr: boolean; gi: boolean; ao: boolean; bloom: boolean; traa: boolean };

/**
 * The finishing passes on the WebGPU side, built from three's node post-processing:
 * one scene pass writes colour, base colour, normals, metal/rough and motion, and the
 * switched-on effects read from it. While mounted it draws the frame itself.
 */
export function GpuPost({ fx }: { fx: GpuFx }) {
  const gl = useThree((s) => s.gl) as unknown as WebGPURenderer;
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const current = useRef<RenderPipeline | null>(null);

  useEffect(() => {
    const pipeline = new RenderPipeline(gl);
    const scenePass = pass(scene, camera);
    scenePass.setMRT(
      mrt({
        output,
        // Base colour with metalness, and normal with roughness, share a target each.
        diffuseMetal: vec4(diffuseColor.rgb, metalness),
        normalRough: vec4(packNormalToRGB(normalView), roughness),
        velocity,
      }),
    );
    // One draw may write 32 bytes a pixel on most GPUs, so the targets that need no
    // range are stored as bytes and paired up.
    for (const name of ["diffuseMetal", "normalRough"]) scenePass.getTexture(name).type = THREE.UnsignedByteType;
    const color = scenePass.getTextureNode("output");
    const depth = scenePass.getTextureNode("depth");
    const normalTex = scenePass.getTextureNode("normalRough");
    const diffuse = scenePass.getTextureNode("diffuseMetal");
    const motion = scenePass.getTextureNode("velocity");
    const normal = sample((uv) => unpackRGBToNormal(normalTex.sample(uv).rgb));

    // Light first: bounced colour and contact shading (GI carries its own AO).
    let lit: Node<"vec4"> = vec4(color);
    if (fx.gi) {
      const gi = ssgi(color, depth, normal, camera);
      gi.sliceCount.value = 2;
      gi.stepCount.value = 8;
      gi.radius.value = 6;
      gi.giIntensity.value = 0.6;
      lit = vec4(color.rgb.mul(gi.a).add(diffuse.rgb.mul(gi.rgb)), color.a);
    } else if (fx.ao) {
      const occlusion = ao(depth, normal, camera);
      occlusion.radius.value = 0.6;
      lit = vec4(color.rgb.mul(occlusion.r), color.a);
    }
    // Then what the glossy surfaces see.
    if (fx.ssr) {
      const reflect = ssr(color, depth, normal, {
        metalnessNode: diffuse.a,
        roughnessNode: normalTex.a,
        // Only metal-like surfaces (glass, steel, the puddles) trace rays; the matte court
        // would cost the most and show the least.
        camera,
      });
      reflect.resolutionScale = 0.5;
      reflect.maxDistance.value = 30;
      reflect.thickness.value = 0.3;
      // The pass gives reflected light already weighted by Fresnel and distance, with
      // the hit distance in alpha (not an opacity), so it is added, not blended.
      lit = vec4(lit.rgb.add(reflect.rgb), lit.a);
    }
    if (fx.bloom) lit = lit.add(bloom(color, 0.22, 0.35, 0.85));
    // Last, steady the edges by blending each frame with the ones before.
    pipeline.outputNode = fx.traa ? traa(lit, depth, motion, camera) : lit;
    current.current = pipeline;
    return () => {
      current.current = null;
      scenePass.dispose();
      pipeline.dispose();
    };
  }, [gl, scene, camera, fx.ssr, fx.gi, fx.ao, fx.bloom, fx.traa]);

  useFrame(() => current.current?.render(), 1);
  return null;
}
