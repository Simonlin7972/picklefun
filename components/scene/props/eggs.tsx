"use client";

import { useEffect, useMemo, useRef } from "react";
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

/*
 * The cursor over a hidden surprise: a faceted gold star, lit from the top left, with a halo
 * that breathes and a small star beside it that twinkles. A CSS cursor cannot animate, so while
 * the pointer is over an egg the system cursor is hidden and this element follows the pointer
 * instead. Its centre is the hotspot.
 */
const C = 22;
const TIP = 13;
const WAIST = 3.8;
const star = (cx: number, cy: number, r: number) => {
  const k = r / TIP;
  const p = (x: number, y: number) => `${(cx + x * k).toFixed(2)} ${(cy + y * k).toFixed(2)}`;
  return `M${p(0, -13)} C${p(1.3, -4.5)} ${p(4.5, -1.3)} ${p(13, 0)} C${p(4.5, 1.3)} ${p(1.3, 4.5)} ${p(0, 13)} C${p(-1.3, 4.5)} ${p(-4.5, 1.3)} ${p(-13, 0)} C${p(-4.5, -1.3)} ${p(-1.3, -4.5)} ${p(0, -13)} Z`;
};
// Each arm is split along its ridge into two faces, shaded as if lit from the top left.
const FACETS: [number, number, number, number, string][] = [
  [0, -TIP, -WAIST, -WAIST, "#fff8d2"],
  [-TIP, 0, -WAIST, -WAIST, "#ffe995"],
  [0, -TIP, WAIST, -WAIST, "#ffd863"],
  [TIP, 0, WAIST, -WAIST, "#ffcb45"],
  [-TIP, 0, -WAIST, WAIST, "#ffc23a"],
  [0, TIP, -WAIST, WAIST, "#f2a724"],
  [TIP, 0, WAIST, WAIST, "#e08f17"],
  [0, TIP, WAIST, WAIST, "#c4740c"],
];
const CURSOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
  <defs>
    <clipPath id="egg-star"><path d="${star(C, C, TIP)}"/></clipPath>
    <linearGradient id="egg-small" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fffbe3"/><stop offset="0.5" stop-color="#ffd659"/><stop offset="1" stop-color="#d98712"/>
    </linearGradient>
  </defs>
  <g class="egg-cursor__star">
    <g clip-path="url(#egg-star)">
      ${FACETS.map(([tx, ty, wx, wy, fill]) => `<path d="M${C} ${C} L${C + tx} ${C + ty} L${C + wx} ${C + wy} Z" fill="${fill}" stroke="${fill}" stroke-width="0.4"/>`).join("")}
    </g>
    <path d="${star(C, C, TIP)}" fill="none" stroke="#7a4706" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="${C - 2.2}" cy="${C - 2.6}" r="1.3" fill="#fff" opacity="0.9"/>
  </g>
  <path class="egg-cursor__twinkle" d="${star(36, 35, 5.5)}" fill="url(#egg-small)" stroke="#7a4706" stroke-width="0.9" stroke-linejoin="round"/>
</svg>`;
const CURSOR_CSS = `
.egg-cursor { position: fixed; left: 0; top: 0; width: 44px; height: 44px; margin: -22px 0 0 -22px; pointer-events: none;
  z-index: 2147483647; opacity: 0; transition: opacity 0.12s; will-change: transform; }
.egg-cursor.is-on { opacity: 1; }
.egg-cursor svg { position: relative; overflow: visible; filter: drop-shadow(0 2px 2.5px rgba(40, 20, 0, 0.45)); }
.egg-cursor__glow { position: absolute; inset: -14px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 236, 160, 0.75) 0%, rgba(255, 196, 80, 0.32) 32%, rgba(255, 170, 60, 0) 62%);
  animation: egg-glow 1.6s ease-in-out infinite; }
.egg-cursor__star { transform-box: fill-box; transform-origin: center; animation: egg-bob 2.4s ease-in-out infinite; }
.egg-cursor__twinkle { transform-box: fill-box; transform-origin: center; animation: egg-twinkle 1.3s ease-in-out infinite; }
.egg-cursor.is-on .egg-cursor__pop { animation: egg-pop 0.28s cubic-bezier(0.3, 1.6, 0.5, 1); }
@keyframes egg-glow { 0%, 100% { transform: scale(0.75); opacity: 0.55; } 50% { transform: scale(1.12); opacity: 1; } }
@keyframes egg-bob { 0%, 100% { transform: rotate(-6deg) scale(1); } 50% { transform: rotate(6deg) scale(1.07); } }
@keyframes egg-twinkle { 0%, 100% { transform: scale(0.55) rotate(0deg); opacity: 0.55; } 50% { transform: scale(1.1) rotate(45deg); opacity: 1; } }
@keyframes egg-pop { from { transform: scale(0.4); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .egg-cursor * { animation: none !important; } }
`;

let cursorEl: HTMLDivElement | null = null;

/** The cursor element, made on first use: one for the page, following the pointer wherever it goes. */
function eggCursor() {
  if (cursorEl) return cursorEl;
  const style = document.createElement("style");
  style.textContent = CURSOR_CSS;
  document.head.appendChild(style);
  const el = document.createElement("div");
  el.className = "egg-cursor";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="egg-cursor__pop" style="position:absolute;inset:0"><div class="egg-cursor__glow"></div>${CURSOR_SVG}</div>`;
  document.body.appendChild(el);
  const follow = (e: PointerEvent) => {
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  };
  window.addEventListener("pointermove", follow, { passive: true });
  cursorEl = el;
  return el;
}

function showEggCursor(e: PointerEvent) {
  const el = eggCursor();
  el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  el.classList.add("is-on");
  document.body.style.cursor = "none";
}

function hideEggCursor() {
  cursorEl?.classList.remove("is-on");
  // A court zone may already have set its own cursor; only undo ours.
  if (document.body.style.cursor === "none") document.body.style.cursor = "auto";
}

/**
 * Hover handlers for anything with a surprise in it: over it, the cursor becomes the twinkling
 * star. Only for a mouse or a pen: a tap on a touch screen fires a pointer-over too, and would
 * leave the star stuck where the finger was.
 */
export function useEggHover() {
  const over = useRef(false);
  // Put the cursor back if the scene changes, or the egg goes away, while the pointer is on it.
  useEffect(
    () => () => {
      if (over.current) hideEggCursor();
    },
    [],
  );
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.nativeEvent.pointerType === "touch") return;
      over.current = true;
      showEggCursor(e.nativeEvent);
    },
    onPointerOut: () => {
      if (!over.current) return;
      over.current = false;
      hideEggCursor();
    },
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
  const hover = useEggHover();
  return (
    <mesh position={position} onClick={onClick} {...hover}>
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
