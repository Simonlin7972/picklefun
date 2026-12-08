"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { COURT } from "@/lib/court";
import { useApp } from "@/lib/store";

const { halfW, halfL, nvz } = COURT;
const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const OK = "#b7f24a";
const FAULT = "#ff6a5c";

/** The draggable landing point for the serve, plus tap-anywhere-to-aim. */
export function ServeAim() {
  const target = useApp((s) => s.serveTarget);
  const side = useApp((s) => s.serveSide);
  const ok = useApp((s) => s.verdict?.ok ?? false);
  const aimServe = useApp((s) => s.aimServe);
  const getThree = useThree((s) => s.get);
  const dragging = useRef(false);
  const ring = useRef<THREE.Mesh>(null);
  const point = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    // A slow pulse invites the first drag.
    ring.current?.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3.2) * 0.08);
  });

  /** The orbit camera must not turn while the landing point is being dragged. */
  const setOrbit = (enabled: boolean) => {
    const controls = getThree().controls as { enabled: boolean } | null;
    if (controls) controls.enabled = enabled;
  };

  const aimAt = (e: ThreeEvent<PointerEvent | MouseEvent>, play: boolean) => {
    if (e.ray.intersectPlane(GROUND, point)) aimServe([point.x, point.z], play);
  };

  const handle = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      (e.target as Element).setPointerCapture(e.pointerId);
      dragging.current = true;
      setOrbit(false);
      document.body.style.cursor = "grabbing";
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      if (dragging.current) aimAt(e, false);
    },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      if (!dragging.current) return;
      (e.target as Element).releasePointerCapture(e.pointerId);
      dragging.current = false;
      setOrbit(true);
      document.body.style.cursor = "grab";
      aimAt(e, true);
    },
    onPointerOver: () => {
      document.body.style.cursor = dragging.current ? "grabbing" : "grab";
    },
    onPointerOut: () => {
      if (!dragging.current) document.body.style.cursor = "auto";
    },
    onClick: (e: ThreeEvent<MouseEvent>) => e.stopPropagation(),
  };

  const color = ok ? OK : FAULT;
  // A serve from the right must land in the far court on the viewer's left (x < 0).
  const legalX = (side === "right" ? -1 : 1) * (halfW / 2);

  return (
    <group>
      {/* The legal service court, tinted so the goal is visible */}
      <mesh rotation-x={-Math.PI / 2} position={[legalX, 0.008, -(halfL + nvz) / 2]}>
        <planeGeometry args={[halfW, halfL - nvz]} />
        <meshBasicMaterial color={OK} transparent opacity={0.16} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Tap or click anywhere on the ground to serve there */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.01, -1.75]}
        onClick={(e) => {
          // Ignore the click that ends a camera drag.
          if (e.delta > 4) return;
          aimAt(e, true);
        }}
      >
        <planeGeometry args={[9.4, 14.5]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group position={[target[0], 0.02, target[1]]}>
        <mesh ref={ring} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.2, 0.28, 48]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.07, 24]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        {/* Generous invisible grab area, easier to hit with a finger */}
        <mesh rotation-x={-Math.PI / 2} position-y={0.005} {...handle}>
          <circleGeometry args={[0.5, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
