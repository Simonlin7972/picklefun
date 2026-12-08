"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DIMS, labelRegistry, playerAnchor, type P } from "@/lib/labels";
import type { Marker } from "@/lib/rally";
import { useApp } from "@/lib/store";
import { ZONE_BY_ID } from "@/lib/zones";

/** A DOM element pinned to a point in the 3D scene. */
function WorldLabel({ position, children }: { position: P; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    labelRegistry.set(el, position);
    return () => {
      labelRegistry.delete(el);
    };
  }, [position]);
  return (
    // Hidden until the scene has projected it once, so it never flashes at 0,0.
    <div ref={ref} className="absolute left-0 top-0 will-change-transform" style={{ visibility: "hidden" }}>
      {children}
    </div>
  );
}

function ZoneLabel() {
  const id = useApp((s) => s.hovered ?? s.selected);
  const lang = useApp((s) => s.lang);
  if (!id) return null;
  const zone = ZONE_BY_ID[id];
  // English is shown beside the Chinese term; the English interface is English only.
  const alt = lang === "zh" ? zone.name.en : null;
  return (
    <WorldLabel key={id} position={zone.label}>
      <div className="-translate-y-5 whitespace-nowrap rounded-full bg-slate-950/85 px-3.5 py-1.5 shadow-lg ring-1 ring-white/15 backdrop-blur">
        <span className="text-sm font-semibold text-lime-200">{zone.name[lang]}</span>
        {alt && <span className="ml-2 text-xs text-slate-300">{alt}</span>}
      </div>
    </WorldLabel>
  );
}

function DimensionLabels() {
  const show = useApp((s) => s.showDims);
  if (!show) return null;
  return DIMS.map((d) => (
    <WorldLabel key={d.label} position={d.labelAt}>
      <div className="whitespace-nowrap rounded-md bg-white/95 px-2 py-1 text-xs font-semibold tabular-nums text-slate-900 shadow">
        {d.label}
      </div>
    </WorldLabel>
  ));
}

const ROLE = {
  near: { zh: "發球員", en: "Server" },
  far: { zh: "接球員", en: "Receiver" },
} as const;

const MARKER_STYLE: Record<Marker["kind"], string> = {
  bounce: "bg-white/95 text-slate-900",
  ok: "bg-lime-300 text-slate-950",
  fault: "bg-red-500 text-white",
};

function MarkerLabel({ marker }: { marker: Marker }) {
  // A bounce callout steps aside after the next step, so later callouts stay readable.
  const visible = useApp((s) => s.step >= marker.step && (marker.kind !== "bounce" || s.step <= marker.step + 1));
  const lang = useApp((s) => s.lang);
  if (!visible) return null;
  return (
    <WorldLabel position={marker.pos}>
      <div className={`-translate-y-7 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold shadow-lg ${MARKER_STYLE[marker.kind]}`}>
        {marker.label[lang]}
      </div>
    </WorldLabel>
  );
}

/** Role tags over the players and callouts where the ball bounced or a call was made. */
function RallyLabels() {
  const rally = useApp((s) => s.rally);
  const lang = useApp((s) => s.lang);
  if (!rally) return null;
  return (
    <>
      {(["near", "far"] as const).map(
        (side) =>
          rally.players[side] && (
            <WorldLabel key={side} position={playerAnchor[side]}>
              <div className="whitespace-nowrap rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-white/15">
                {ROLE[side][lang]}
                {lang === "zh" && <span className="ml-1.5 text-slate-400">{ROLE[side].en}</span>}
              </div>
            </WorldLabel>
          ),
      )}
      {rally.markers.map((m, i) => (
        <MarkerLabel key={i} marker={m} />
      ))}
    </>
  );
}

/** Sits between the canvas and the HUD, so labels never cover the panels. */
export function Labels() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <DimensionLabels />
      <RallyLabels />
      <ZoneLabel />
    </div>
  );
}
