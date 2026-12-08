"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/**
 * Adds a soft glow around anything brighter than `threshold`, so lamps, lit windows
 * and an illuminated landmark read as light sources. While mounted it draws the frame itself.
 */
export function Bloom({ strength, radius, threshold }: { strength: number; radius: number; threshold: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const composer = useMemo(() => {
    // Multisampled, so edges stay as smooth as they are without the effect.
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const fx = new EffectComposer(gl, target);
    fx.addPass(new RenderPass(scene, camera));
    fx.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), strength, radius, threshold));
    fx.addPass(new OutputPass());
    return fx;
  }, [gl, scene, camera, strength, radius, threshold]);

  useEffect(() => {
    composer.setPixelRatio(dpr);
    composer.setSize(size.width, size.height);
  }, [composer, size, dpr]);

  useEffect(() => () => composer.dispose(), [composer]);

  // A positive priority tells the canvas that this component renders the frame.
  useFrame((_, dt) => composer.render(dt), 1);
  return null;
}
