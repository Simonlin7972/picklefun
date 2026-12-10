import { useId } from "react";
import { BRAND } from "@/lib/tokens";

const C = 24;
const R = 22;

/** Holes as [distance from centre, angle in degrees, radial radius, tangential radius]. */
export const LOGO_HOLES: [number, number, number, number][] = [
  [0, 0, 3.3, 3.3],
  // Inner ring: nearly face-on, so almost round.
  ...Array.from({ length: 6 }, (_, i): [number, number, number, number] => [10.6, i * 60 - 90, 2.7, 3.1]),
  // Outer ring: wrapping round the edge of the ball, so squashed towards the rim.
  ...Array.from({ length: 6 }, (_, i): [number, number, number, number] => [18.3, i * 60 - 60, 1.4, 2.8]),
];

/** The PickleFun mark: a pickleball, its holes cut through so the background shows. */
export function Logo({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={`${id}-fill`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={BRAND.logoLight} />
          <stop offset="0.45" stopColor={BRAND.logoBase} />
          <stop offset="1" stopColor={BRAND.logoShade} />
        </radialGradient>
        <mask id={`${id}-holes`}>
          <circle cx={C} cy={C} r={R} fill="white" />
          {LOGO_HOLES.map(([d, deg, rx, ry]) => {
            const a = (deg * Math.PI) / 180;
            const x = +(C + d * Math.cos(a)).toFixed(2);
            const y = +(C + d * Math.sin(a)).toFixed(2);
            return (
              <ellipse key={`${d}-${deg}`} cx={x} cy={y} rx={rx} ry={ry} fill="black" transform={`rotate(${deg} ${x} ${y})`} />
            );
          })}
        </mask>
      </defs>
      <circle cx={C} cy={C} r={R} fill={`url(#${id}-fill)`} mask={`url(#${id}-holes)`} />
    </svg>
  );
}
