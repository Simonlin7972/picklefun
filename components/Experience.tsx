"use client";

import dynamic from "next/dynamic";
import { Hud } from "./ui/Hud";
import { Labels } from "./ui/Labels";

// three.js needs WebGL and `document`, so the scene only ever renders in the browser.
const Scene = dynamic(() => import("./scene/Scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-slate-300">
      載入球場中… Loading the court…
    </div>
  ),
});

export default function Experience() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-slate-900">
      <div className="absolute inset-0 isolate">
        <Scene />
      </div>
      <Labels />
      <Hud />
    </main>
  );
}
