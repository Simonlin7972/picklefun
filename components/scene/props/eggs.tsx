"use client";

import { useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { unlockAudio } from "@/lib/sound";

/**
 * Hidden surprises in the scenery. A landmark does something when it is tapped `count` times
 * in quick succession; a drag of the camera that happens to end on it does not count.
 */
export function useTaps(count: number, onTaps: () => void, within = 1.6) {
  const taps = useRef<number[]>([]);
  return (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 4) return;
    unlockAudio();
    const now = performance.now() / 1000;
    const recent = [...taps.current.filter((t) => now - t < within), now];
    if (recent.length >= count) {
      taps.current = [];
      onTaps();
    } else {
      taps.current = recent;
    }
  };
}

/**
 * An invisible box to tap, standing in for a landmark: much cheaper to hit-test than the
 * landmark's own geometry, and easier to hit than a thin spire or a lattice.
 */
export function TapTarget({
  position,
  size,
  onClick,
}: {
  position: [number, number, number];
  size: [number, number, number];
  onClick: (e: ThreeEvent<MouseEvent>) => void;
}) {
  return (
    <mesh position={position} onClick={onClick}>
      <boxGeometry args={size} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} />
    </mesh>
  );
}
