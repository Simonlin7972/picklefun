"use client";

import { toward, type SceneId } from "@/lib/scenes";
import { City } from "./City";
import { CherryTrees, Foothills, Fuji, Lake } from "./Fuji";
import { Harbour, HarbourBridge, OperaHouse } from "./OperaHouse";
import { Taipei101 } from "./Taipei101";
import { TokyoTower } from "./TokyoTower";

// Distances are chosen so each landmark stands 8 to 13 degrees tall in the establishing shot.
const TOKYO = toward(1500);
const TAIPEI = toward(2300);
// The bridge shows past the low end of the shells, as in the classic view from the east.
const OPERA = toward(480, -25);
const BRIDGE = toward(1600, 250);
const FUJI = toward(6000);

const TOKYO_CLEAR = [{ x: TOKYO[0], z: TOKYO[2], r: 130 }];
const TAIPEI_CLEAR = [{ x: TAIPEI[0], z: TAIPEI[2], r: 150 }];

const HILLS = [
  { position: toward(3300, -1900), r: 1500, h: 300 },
  { position: toward(2900, -700), r: 1100, h: 190 },
  { position: toward(3100, 500), r: 1300, h: 230 },
  { position: toward(3400, 1900), r: 1600, h: 320 },
  { position: toward(2600, 3200), r: 1400, h: 260 },
  { position: toward(2600, -3300), r: 1400, h: 240 },
];

/** Everything beyond the fence: the landmark and the land or water around it. */
export function Backdrop({ scene }: { scene: SceneId }) {
  switch (scene) {
    case "tokyo":
      return (
        <>
          <City seed={3} count={900} inner={320} outer={3200} maxHeight={120} dusk avoid={TOKYO_CLEAR} />
          <TokyoTower position={TOKYO} glow={0.55} />
        </>
      );
    case "taipei":
      return (
        <>
          <City seed={9} count={900} inner={380} outer={3800} maxHeight={110} avoid={TAIPEI_CLEAR} />
          <Taipei101 position={TAIPEI} />
        </>
      );
    case "sydney":
      return (
        <>
          <Harbour />
          {/* Turned so the shells are seen side-on, tips pointing right. */}
          <OperaHouse position={OPERA} rotationY={1.62} />
          <HarbourBridge position={BRIDGE} rotationY={0.395} />
        </>
      );
    case "fuji":
      return (
        <>
          <Fuji position={FUJI} />
          <Foothills hills={HILLS} />
          <Lake position={toward(1100)} radius={520} />
          <CherryTrees />
        </>
      );
    default:
      return null;
  }
}
