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

/**
 * The three stops every mark is filled with. They are read from CSS, so theme-paper can swap in the
 * deeper -paper stops on a light page; the fixed colours stand in where no stylesheet has them.
 */
function Stops() {
  return (
    <>
      <stop offset="0" style={{ stopColor: `var(--color-brand-logo-light, ${BRAND.logoLight})` }} />
      <stop offset="0.45" style={{ stopColor: `var(--color-brand-logo-base, ${BRAND.logoBase})` }} />
      <stop offset="1" style={{ stopColor: `var(--color-brand-logo-shade, ${BRAND.logoShade})` }} />
    </>
  );
}

/** The PickleFun mark: a pickleball, its holes cut through so the background shows. */
export function Logo({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={`${id}-fill`} cx="0.36" cy="0.3" r="0.8">
          <Stops />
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

/** The ball's lit-from-top-left gradient, in the 48-unit box, so every mark is lit alike. */
function MarkFill({ id, cx = 17.8, cy = 15.2, r = 35.2 }: { id: string; cx?: number; cy?: number; r?: number }) {
  return (
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r}>
      <Stops />
    </radialGradient>
  );
}

/**
 * The Scoreboard's mark, drawn like the ball: two flip cards showing a score, the digits and the
 * fold cut through so the background shows.
 */
export function LogoScore({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <MarkFill id={`${id}-fill`} />
        <mask id={`${id}-cut`}>
          <rect x="2" y="7" width="21" height="34" rx="6" fill="white" />
          <rect x="25" y="7" width="21" height="34" rx="6" fill="white" />
          <g fill="black" fontWeight="800" fontSize="25" textAnchor="middle" style={{ fontFamily: "var(--font-brand)" }}>
            <text x="12.5" y="31.6">5</text>
            <text x="35.5" y="31.6">3</text>
          </g>
          <rect x="0" y="23.4" width="48" height="1.6" fill="black" />
        </mask>
      </defs>
      <rect width="48" height="48" fill={`url(#${id}-fill)`} mask={`url(#${id}-cut)`} />
    </svg>
  );
}

/** Finger Pickle's mark: the ball, smaller, flying off a swipe, its holes and trail cut alike. */
export function LogoGame({ className = "" }: { className?: string }) {
  const id = useId();
  const [bx, by, br] = [30, 18, 14];
  const k = br / R;
  // The swipe runs from the bottom left towards the ball: u along it, p across it.
  const u = [Math.SQRT1_2, -Math.SQRT1_2];
  const p = [Math.SQRT1_2, Math.SQRT1_2];
  const streaks = [
    { off: -7, len: 8 },
    { off: 0, len: 15 },
    { off: 7, len: 8 },
  ].map(({ off, len }) => {
    const back = Math.sqrt(br * br - off * off) + 4;
    const x1 = bx + p[0] * off - u[0] * back;
    const y1 = by + p[1] * off - u[1] * back;
    return { x1, y1, x2: x1 - u[0] * len, y2: y1 - u[1] * len };
  });
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <MarkFill id={`${id}-fill`} cx={25} cy={11} r={40} />
        <mask id={`${id}-holes`}>
          <circle cx={bx} cy={by} r={br} fill="white" />
          {LOGO_HOLES.map(([d, deg, rx, ry]) => {
            const a = (deg * Math.PI) / 180;
            const x = +(bx + d * k * Math.cos(a)).toFixed(2);
            const y = +(by + d * k * Math.sin(a)).toFixed(2);
            return (
              <ellipse key={`${d}-${deg}`} cx={x} cy={y} rx={rx * k} ry={ry * k} fill="black" transform={`rotate(${deg} ${x} ${y})`} />
            );
          })}
        </mask>
      </defs>
      <circle cx={bx} cy={by} r={br} fill={`url(#${id}-fill)`} mask={`url(#${id}-holes)`} />
      {streaks.map((s, i) => (
        <line key={i} {...s} stroke={`url(#${id}-fill)`} strokeWidth={4.5} strokeLinecap="round" />
      ))}
    </svg>
  );
}

/**
 * The articles' mark: an open book, drawn like the ball. Lines of text are cut through the left
 * page; the right page has a ball cut out of it, its holes left standing.
 */
export function LogoBook({ className = "" }: { className?: string }) {
  const id = useId();
  const [bx, by, br] = [34.2, 24, 7.2];
  const k = br / R;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <MarkFill id={`${id}-fill`} />
        <mask id={`${id}-cut`}>
          <path d="M23 12.5C17 8.6 9.6 8.2 2.5 10.2V38.6C9.6 36.8 17 37.2 23 40.8Z" fill="white" />
          <path d="M25 12.5C31 8.6 38.4 8.2 45.5 10.2V38.6C38.4 36.8 31 37.2 25 40.8Z" fill="white" />
          <g fill="black">
            <rect x="7" y="16.6" width="12" height="2.4" rx="1.2" />
            <rect x="7" y="22.6" width="12" height="2.4" rx="1.2" />
            <rect x="7" y="28.6" width="8" height="2.4" rx="1.2" />
          </g>
          <circle cx={bx} cy={by} r={br} fill="black" />
          {LOGO_HOLES.slice(0, 7).map(([d, deg, rx, ry]) => {
            const a = (deg * Math.PI) / 180;
            const x = +(bx + d * k * Math.cos(a)).toFixed(2);
            const y = +(by + d * k * Math.sin(a)).toFixed(2);
            return <ellipse key={`${d}-${deg}`} cx={x} cy={y} rx={rx * k * 1.15} ry={ry * k * 1.15} fill="white" transform={`rotate(${deg} ${x} ${y})`} />;
          })}
        </mask>
      </defs>
      <rect width="48" height="48" fill={`url(#${id}-fill)`} mask={`url(#${id}-cut)`} />
    </svg>
  );
}
