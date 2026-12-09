"use client";

import { Suspense, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, SoftShadows, useEnvironment } from "@react-three/drei";
import * as THREE from "three";
import { COURT } from "@/lib/court";
import type { SceneConfig } from "@/lib/scenes";
import { LAYER, layerOffset } from "./layers";

type Vec3 = [number, number, number];

const UNTURNED = new THREE.Euler();

/**
 * How far to turn a panorama about the vertical so the sun it was shot under sits where the
 * scene's key light comes from. Three reads a panorama's column u at the bearing (u - 0.5) * 2π,
 * measured from +X toward +Z.
 */
function panoramaTurn(sunU: number, sun: Vec3) {
  const photographed = (sunU - 0.5) * Math.PI * 2;
  const wanted = Math.atan2(sun[2], sun[0]);
  return photographed - wanted;
}

/** Loads a location's panorama and offers it while it is mounted. */
function Panorama({ url, intoRef }: { url: string; intoRef: RefObject<THREE.Texture | null> }) {
  const texture = useEnvironment({ files: url });
  useLayoutEffect(() => {
    intoRef.current = texture;
    return () => {
      if (intoRef.current === texture) intoRef.current = null;
    };
  }, [texture, intoRef]);
  return null;
}

/**
 * The light that comes from the whole sky and shows in reflections. On the better tiers it is
 * the location's photographed panorama; until that has loaded, and on the lowest tier, it is
 * the painted sky (`dome`), baked once per location.
 *
 * This is the only thing that sets the scene's environment: drei's <Environment> puts back
 * whatever it found when it goes, which leaves a stale sky when two of them trade places.
 */
export function SkyLight({ scene, hdri, dome, resolution }: { scene: SceneConfig; hdri: boolean; dome: ReactNode; resolution: number }) {
  const baked = useMemo(() => new THREE.Scene(), []);
  const photo = useRef<THREE.Texture | null>(null);
  const turn = useMemo(() => new THREE.Euler(0, panoramaTurn(scene.hdri.sunU, scene.sun), 0), [scene.hdri.sunU, scene.sun]);

  const get = useThree((s) => s.get);
  const apply = ({ scene: target }: { scene: THREE.Scene }) => {
    const shown = hdri ? photo.current : null;
    target.environment = shown ?? baked.environment;
    target.environmentIntensity = shown ? scene.hdri.intensity : scene.env;
    target.environmentRotation.copy(shown ? turn : UNTURNED);
  };
  // Set as soon as a location is in place, so its shaders are compiled for the sky they will
  // use, and again every frame, after the panorama arrives or the painted sky is baked.
  useLayoutEffect(() => apply(get()));
  useFrame(apply);

  return (
    <>
      <Environment key={`env-${scene.id}-${resolution}`} scene={baked} resolution={resolution} frames={1}>
        {dome}
      </Environment>
      {hdri && (
        <Suspense fallback={null}>
          <Panorama key={scene.id} url={`/assets/${scene.id}/env.hdr`} intoRef={photo} />
        </Suspense>
      )}
    </>
  );
}

/** Every location has this many spotlights on the tiers that light lamps: the most any location uses. */
const LAMP_SLOTS = 4;

/**
 * Dark spotlights that make up every location's count to LAMP_SLOTS. Three builds the number
 * of each kind of light into every shader, so a location with a different count recompiles
 * every material on screen, which stalls the move for seconds. With the count fixed, only the
 * new location's own materials are compiled.
 */
export function SpareLamps() {
  const spares = useRef<(THREE.SpotLight | null)[]>([]);
  const get = useThree((s) => s.get);
  // Runs after each render of the location, once its own lamps are in the scene.
  useLayoutEffect(() => {
    const own = new Set(spares.current);
    let lit = 0;
    get().scene.traverse((o) => {
      if ((o as THREE.SpotLight).isSpotLight && !own.has(o as THREE.SpotLight)) lit++;
    });
    spares.current.forEach((s, i) => {
      if (s) s.visible = i < LAMP_SLOTS - lit;
    });
  });
  return Array.from({ length: LAMP_SLOTS }, (_, i) => (
    <spotLight
      key={i}
      ref={(s) => {
        spares.current[i] = s;
      }}
      intensity={0}
    />
  ));
}

/** Shadows whose edges soften the further they fall from what casts them, as the sun's do. */
export function SoftSunShadows({ samples }: { samples: number }) {
  return <SoftShadows samples={samples} size={18} focus={0.4} />;
}

/**
 * The dark right where things meet the court (shoes, net posts, bench legs), which the sun's
 * shadow map is too coarse to draw. Drawn from below each frame, since the players move.
 */
export function CourtContactShadows({ resolution }: { resolution: number }) {
  const group = useRef<THREE.Group>(null);
  // The shadow is a sheet just above the lines, so it takes its place in the floor's stack.
  useLayoutEffect(() => {
    group.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m && "map" in m) Object.assign(m, layerOffset(LAYER.overlay));
    });
  }, []);
  return (
    <ContactShadows
      ref={group}
      position-y={0.013}
      scale={[COURT.surroundHalfW * 2, COURT.surroundHalfL * 2]}
      resolution={resolution}
      far={2.2}
      blur={2.2}
      opacity={0.55}
      color="#0b1220"
    />
  );
}
