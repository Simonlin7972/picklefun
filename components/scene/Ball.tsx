"use client";

import { useLayoutEffect, useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COURT } from "@/lib/court";

const HOLES = 40;
const R = COURT.ballR;

/**
 * The smallest the ball is drawn on screen, as a radius in CSS pixels. A real ball is
 * 7.4 cm across, a couple of pixels from where the whole court is in view, and lost on
 * a phone; below this size it is drawn larger. Close up it is its true size.
 */
const MIN_RADIUS_PX = 5;
/** It never grows past this many times its real size, so it stays a ball among the players. */
const MAX_SCALE = 4;

const at = new THREE.Vector3();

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
  const body = useRef<THREE.Group>(null);

  // Only the drawing grows: the ball's path and bounces keep its real size.
  useFrame(({ camera, size }) => {
    const g = body.current;
    if (!g || !(camera instanceof THREE.PerspectiveCamera)) return;
    g.getWorldPosition(at);
    const distance = Math.max(camera.position.distanceTo(at), 0.01);
    const pxPerMetre = size.height / (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const scale = THREE.MathUtils.clamp(MIN_RADIUS_PX / (R * pxPerMetre), 1, MAX_SCALE);
    g.scale.setScalar(scale);
    // Raised by what it grew, so a bounce still meets the ground rather than sinking into it.
    g.position.y = (scale - 1) * R;
  });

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
      <group ref={body}>
        <mesh castShadow>
          <sphereGeometry args={[R, 48, 32]} />
          {/* A little self-light keeps it bright in shade and at night. */}
          <meshStandardMaterial color="#d9ee3a" emissive="#d9ee3a" emissiveIntensity={0.18} roughness={0.5} />
        </mesh>
        <instancedMesh ref={holes} args={[undefined, undefined, HOLES]}>
          <circleGeometry args={[R * 0.115, 16]} />
          <meshStandardMaterial color="#4a5510" roughness={0.9} />
        </instancedMesh>
      </group>
    </group>
  );
}
