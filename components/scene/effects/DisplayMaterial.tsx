"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useDisplayColor } from "./usePostExposure";

type Props = Omit<ThreeElements["meshBasicMaterial"], "color" | "toneMapped"> & { color: string };

/**
 * A flat, unlit colour shown exactly as authored: for the teaching overlays (zones, markers,
 * aim rings) that must read the same in every location, with or without the finishing passes.
 */
export function DisplayMaterial({ color, ...props }: Props) {
  const shown = useDisplayColor(color);
  return <meshBasicMaterial {...props} color={shown} toneMapped={false} />;
}
