"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { onImpact } from "./impacts";

const PUFFS = 8;
const GRAINS = 12;
const COUNT = PUFFS * GRAINS;
/** How long a grain of dust hangs in the air, in seconds. */
const LIFE = 1;

type Grain = { born: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number };

/** A soft round speck, white so the material's colour tints it. */
function speckTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.5)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * A faint puff of grit where the ball bounces: a dozen specks kicked up and out along the
 * ball's run, swelling and fading in under a second. Specks always face the camera.
 */
export function Dust({ color = "#e6dfd0", opacity = 0.5 }: { color?: string; opacity?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const grains = useRef<Grain[]>(Array.from({ length: COUNT }, () => ({ born: -99, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0 })));
  const next = useRef(0);
  const now = useRef(0);

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.setAttribute("fade", new THREE.InstancedBufferAttribute(new Float32Array(COUNT), 1));
    return g;
  }, []);
  const material = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      map: speckTexture(),
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float fade;\nvarying float vFade;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFade = fade;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vFade;")
        .replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\ndiffuseColor.a *= vFade;");
    };
    m.customProgramCacheKey = () => "dust";
    return m;
  }, [color, opacity]);
  useEffect(
    () => () => {
      geo.dispose();
      material.map?.dispose();
      material.dispose();
    },
    [geo, material],
  );

  useEffect(
    () =>
      onImpact(({ kind, pos, vel, strength }) => {
        if (kind !== "bounce") return;
        const kick = THREE.MathUtils.clamp(strength, 0.2, 1.4);
        const run = Math.hypot(vel[0], vel[2]) || 1;
        // Mostly thrown forward, along the way the ball was going.
        const fx = vel[0] / run;
        const fz = vel[2] / run;
        for (let k = 0; k < GRAINS; k++) {
          const g = grains.current[next.current];
          next.current = (next.current + 1) % COUNT;
          const a = Math.random() * Math.PI * 2;
          const out = (0.25 + Math.random() * 0.55) * kick;
          g.born = now.current;
          g.x = pos[0];
          g.y = 0.02;
          g.z = pos[2];
          g.vx = Math.cos(a) * out + fx * 0.5 * kick;
          g.vz = Math.sin(a) * out + fz * 0.5 * kick;
          g.vy = (0.15 + Math.random() * 0.35) * kick;
          g.size = 0.03 + Math.random() * 0.04;
        }
      }),
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ camera }, dt) => {
    now.current += dt;
    const m = mesh.current;
    if (!m) return;
    const fade = m.geometry.attributes.fade as THREE.InstancedBufferAttribute;
    let live = 0;
    for (let i = 0; i < COUNT; i++) {
      const g = grains.current[i];
      const age = now.current - g.born;
      if (age >= LIFE) {
        fade.setX(i, 0);
        dummy.scale.setScalar(0);
      } else {
        live++;
        // Air drags the specks to a stop; they drift down slowly.
        const drag = Math.exp(-age * 4);
        const travel = (1 - drag) / 4;
        const size = g.size * (1 + age * 3);
        // Kept clear of the court by more than half its size: at this range the depth buffer
        // cannot tell a speck a centimetre above the ground from the ground itself.
        const y = Math.max(g.y + g.vy * travel - 0.05 * age * age, size * 0.6 + 0.02);
        dummy.position.set(g.x + g.vx * travel, y, g.z + g.vz * travel);
        dummy.quaternion.copy(camera.quaternion);
        dummy.scale.setScalar(size);
        const u = age / LIFE;
        fade.setX(i, (1 - u) * (1 - u) * Math.min(age * 25, 1));
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.visible = live > 0;
    m.instanceMatrix.needsUpdate = true;
    fade.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geo, undefined, COUNT]} material={material} frustumCulled={false} visible={false} renderOrder={2} />;
}
