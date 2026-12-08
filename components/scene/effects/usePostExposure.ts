import { useMemo } from "react";
import { QUALITY, useQuality } from "@/lib/quality";
import { SCENES } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import { displayColor } from "@/lib/tonemap";

/** The finishing passes' exposure while they draw the frame, or null when the frame goes straight to the screen. */
export function usePostExposure(): number | null {
  const post = QUALITY[useQuality((s) => s.tier)].post;
  const exposure = SCENES[useApp((s) => s.scene)].post.exposure;
  return post ? exposure : null;
}

/** An overlay colour that keeps its authored look through the finishing passes' tone mapping. */
export function useDisplayColor(color: string) {
  const exposure = usePostExposure();
  return useMemo(() => displayColor(color, exposure), [color, exposure]);
}
