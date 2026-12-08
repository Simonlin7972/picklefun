"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { labelRegistry } from "@/lib/labels";

const v = new THREE.Vector3();

/** Moves every registered DOM label to the screen position of its 3D point. */
export function LabelProjector() {
  useFrame(({ camera, size }) => {
    for (const [el, p] of labelRegistry) {
      v.set(...p).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      // z > 1 means the point is behind the camera.
      el.style.visibility = v.z > 1 ? "hidden" : "visible";
    }
  });
  return null;
}
