"use client";

import { Line } from "@react-three/drei";
import { DIMS } from "@/lib/labels";
import { useApp } from "@/lib/store";
import { DisplayMaterial } from "./effects/DisplayMaterial";

/** Dashed measuring lines. Their text labels are DOM elements, see ui/Labels. */
export function Dimensions() {
  const show = useApp((s) => s.showDims);
  return (
    <group visible={show}>
      {DIMS.map((d) => (
        <group key={d.label}>
          <Line points={[d.from, d.to]} color="#ffffff" lineWidth={2} dashed dashSize={0.18} gapSize={0.1} />
          {[d.from, d.to].map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <DisplayMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
