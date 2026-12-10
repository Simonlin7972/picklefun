"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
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

let puffMap: THREE.Texture | null = null;

/** A soft round puff, shared by every puff of steam. */
function puffTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.6, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A blast of steam from a whistle or a horn: puffs that swell, drift up and thin out over a few seconds. */
export function Steam({ position, size = 4, since }: { position: [number, number, number]; size?: number; since: number }) {
  const map = useMemo(() => (puffMap ??= puffTexture()), []);
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime - since;
    g.children.forEach((child, i) => {
      const s = child as THREE.Sprite;
      const age = t - i * 0.25;
      const k = THREE.MathUtils.clamp(age / 3, 0, 1);
      s.visible = age > 0 && k < 1;
      s.position.set(i * 0.3 * size, k * size * 2.5, 0);
      s.scale.setScalar(size * (0.4 + 1.6 * k));
      s.material.opacity = 0.8 * (1 - k);
    });
  });
  return (
    <group ref={group} position={position}>
      {[0, 1, 2, 3].map((i) => (
        <sprite key={i} visible={false}>
          <spriteMaterial map={map} color="#f4f6f8" transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

/**
 * A veil drawn over everything farther than `radius` metres, fading in over `fadeIn` seconds from
 * `since` and out again over the last `fadeOut` of `length`: night falling for a firework show, or
 * dusk for a sunset. Ordinary objects draw before it (render order 0), so give anything that must
 * shine through it a higher render order.
 */
export function Veil({
  since,
  length,
  color,
  opacity,
  radius = 40000,
  fadeIn = 2.5,
  fadeOut = 3,
}: {
  since: number;
  length: number;
  color: string;
  opacity: number;
  radius?: number;
  fadeIn?: number;
  fadeOut?: number;
}) {
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock, camera }) => {
    const m = material.current;
    if (!m || !mesh.current) return;
    mesh.current.position.copy(camera.position);
    const t = clock.elapsedTime - since;
    const up = THREE.MathUtils.smoothstep(t, 0, fadeIn);
    const down = 1 - THREE.MathUtils.smoothstep(t, length - fadeOut, length);
    m.opacity = opacity * Math.min(up, down);
  });
  return (
    <mesh ref={mesh} renderOrder={0} frustumCulled={false}>
      <sphereGeometry args={[radius, 32, 16]} />
      <meshBasicMaterial ref={material} color={color} transparent opacity={0} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  );
}
