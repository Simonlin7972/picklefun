"use client";

import { useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useApp } from "@/lib/store";
import { ZONES, type Zone } from "@/lib/zones";
import { DisplayMaterial } from "./effects/DisplayMaterial";

const ACCENT = "#e4f94f";

const highlight = (
  <DisplayMaterial
    color={ACCENT}
    transparent
    opacity={0}
    depthWrite={false}
    side={THREE.DoubleSide}
  />
);

function ZoneMeshes({ zone }: { zone: Zone }) {
  const group = useRef<THREE.Group>(null);
  const opacity = useRef(0);
  const isSelected = useApp((s) => s.selected === zone.id);
  const isHovered = useApp((s) => s.hovered === zone.id);
  const select = useApp((s) => s.select);
  const hover = useApp((s) => s.hover);

  useFrame(({ clock }, dt) => {
    const pulse = isSelected ? 0.5 + Math.sin(clock.elapsedTime * 3) * 0.08 : 0;
    const target = isSelected ? pulse : isHovered ? 0.26 : 0;
    opacity.current += (target - opacity.current) * (1 - Math.exp(-dt * 12));
    // Every shape of the zone fades together.
    group.current?.children.forEach((child) => {
      ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = opacity.current;
    });
  });

  const handlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      hover(zone.id);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      // Another zone may already have taken the hover; only clear our own.
      if (useApp.getState().hovered !== zone.id) return;
      hover(null);
      document.body.style.cursor = "auto";
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      // Ignore the click that ends a camera drag.
      if (e.delta > 4) return;
      select(zone.id);
    },
  };

  // Lines sit above areas so the nearer hit (and the click) goes to the line.
  const y = zone.isLine ? 0.014 : 0.009;

  return (
    <group ref={group}>
      {zone.shapes.map((s, i) =>
        s.kind === "floor" ? (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[s.x, y, s.z]} {...handlers}>
            <planeGeometry args={[s.w, s.d]} />
            {highlight}
          </mesh>
        ) : (
          <mesh key={i} position={[s.x, s.y, 0]} {...handlers}>
            <planeGeometry args={[s.w, s.h]} />
            {highlight}
          </mesh>
        ),
      )}
    </group>
  );
}

export function Zones() {
  return (
    <group>
      {ZONES.map((z) => (
        <ZoneMeshes key={z.id} zone={z} />
      ))}
    </group>
  );
}
