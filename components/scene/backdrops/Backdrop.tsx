"use client";

import type { SceneId } from "@/lib/scenes";
import { FujiScene } from "./Fuji";
import { ParkScene } from "./Park";
import { SydneyScene } from "./Sydney";
import { TaipeiScene } from "./Taipei";
import { TokyoScene } from "./Tokyo";

/** Everything beyond the court: the landmark and the place around it. */
export function Backdrop({ scene }: { scene: SceneId }) {
  switch (scene) {
    case "park":
      return <ParkScene />;
    case "tokyo":
      return <TokyoScene />;
    case "sydney":
      return <SydneyScene />;
    case "taipei":
      return <TaipeiScene />;
    case "fuji":
      return <FujiScene />;
    default:
      return null;
  }
}
