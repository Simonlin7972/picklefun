"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { COURT, netHeight } from "@/lib/court";
import { netTexture } from "./textures";

const SPAN = COURT.postX * 2;
const TAPE = 0.05;
const BOTTOM = 0.04;
const CELL = 0.045;

/** A vertical strip across the net whose top and bottom edges follow a curve. */
function curvedStrip(bottom: (x: number) => number, top: (x: number) => number) {
  const geo = new THREE.PlaneGeometry(SPAN, 1, 48, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, pos.getY(i) > 0 ? top(x) : bottom(x));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function Net() {
  const meshGeo = useMemo(() => curvedStrip(() => BOTTOM, (x) => netHeight(x) - TAPE), []);
  const tapeGeo = useMemo(() => curvedStrip((x) => netHeight(x) - TAPE, netHeight), []);
  const tex = useMemo(() => netTexture(SPAN / CELL, COURT.netSide / CELL), []);
  const postH = netHeight(COURT.postX) + 0.03;

  return (
    <group>
      <mesh geometry={meshGeo}>
        <meshStandardMaterial map={tex} transparent depthWrite={false} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <mesh geometry={tapeGeo} castShadow>
        <meshStandardMaterial color="#f4f4f0" side={THREE.DoubleSide} roughness={0.7} />
      </mesh>
      {/* Centre strap that pulls the net down to 34 in */}
      <mesh position={[0, COURT.netCenter / 2, 0.004]}>
        <planeGeometry args={[0.05, COURT.netCenter]} />
        <meshStandardMaterial color="#f4f4f0" side={THREE.DoubleSide} roughness={0.7} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * COURT.postX}>
          <mesh position-y={postH / 2} castShadow>
            <cylinderGeometry args={[0.04, 0.04, postH, 20]} />
            <meshStandardMaterial color="#1d2126" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position-y={0.01} castShadow>
            <cylinderGeometry args={[0.11, 0.12, 0.02, 24]} />
            <meshStandardMaterial color="#1d2126" roughness={0.4} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
