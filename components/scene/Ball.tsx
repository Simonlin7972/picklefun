"use client";

import { useLayoutEffect, useRef, type Ref } from "react";
import * as THREE from "three";
import { COURT } from "@/lib/court";

const HOLES = 40;
const R = COURT.ballR;

/** A 40-hole outdoor pickleball. Holes are dark discs spread evenly over the shell. */
export function Ball({
  position,
  ref,
}: {
  position: [number, number, number];
  /** Lets a parent move the ball every frame without re-rendering it. */
  ref?: Ref<THREE.Group>;
}) {
  const holes = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = holes.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < HOLES; i++) {
      const y = 1 - ((i + 0.5) / HOLES) * 2;
      const ring = Math.sqrt(1 - y * y);
      const a = i * golden;
      const n = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
      dummy.position.copy(n).multiplyScalar(R * 1.004);
      dummy.lookAt(n.multiplyScalar(2));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group ref={ref} position={position}>
      <mesh castShadow>
        <sphereGeometry args={[R, 48, 32]} />
        <meshStandardMaterial color="#d9ee3a" roughness={0.5} />
      </mesh>
      <instancedMesh ref={holes} args={[undefined, undefined, HOLES]}>
        <circleGeometry args={[R * 0.115, 16]} />
        <meshStandardMaterial color="#4a5510" roughness={0.9} />
      </instancedMesh>
    </group>
  );
}
