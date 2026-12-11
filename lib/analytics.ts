/**
 * The one place the site reports what people do. Every event carries the page's language,
 * how long ago this browser first came by (`visit`), and whether the site was opened from
 * the home screen (`app`), so a cookieless tool can still tell new people from returning ones.
 *
 * Nothing personal goes out: no player names, no scores, no free text. Event names are
 * object_action in snake_case; the full list is in docs/analytics-plan.md.
 *
 * Events go to Google Analytics 4, which keeps them for free, and to Vercel Web Analytics,
 * which records page views on the Hobby plan but keeps custom events only on paid plans.
 * In development they are also logged to the console. Another tool can be added in `send`
 * without touching any caller.
 */
import { track as vercelTrack } from "@vercel/analytics";

declare global {
  interface Window {
    /** Set by Google Analytics' tag, only where it is loaded (see components/SiteAnalytics.tsx). */
    gtag?: (command: "event", name: string, params: Props) => void;
  }
}

type Value = string | number | boolean | null;
export type Props = Record<string, Value>;

export type Visit = "new" | "d1-7" | "d8-30" | "30+";

const FIRST_SEEN_KEY = "pf-first-seen";
const DAY_MS = 86_400_000;

/** How long ago a browser first came by, in buckets coarse enough to say nothing about one person. */
export function visitBucket(firstSeen: number, now: number): Visit {
  const days = Math.floor((now - firstSeen) / DAY_MS);
  if (days < 1) return "new";
  if (days <= 7) return "d1-7";
  if (days <= 30) return "d8-30";
  return "30+";
}

/** Rounds a count or a duration into a few ranges, so properties stay low-cardinality. */
export function bucket(value: number, edges: number[]): string {
  for (let i = 0; i < edges.length; i++) if (value < edges[i]) return i === 0 ? `<${edges[0]}` : `${edges[i - 1]}-${edges[i]}`;
  return `${edges[edges.length - 1]}+`;
}

function firstSeen(now: number): number {
  try {
    const saved = Number(localStorage.getItem(FIRST_SEEN_KEY));
    if (saved > 0 && saved <= now) return saved;
    localStorage.setItem(FIRST_SEEN_KEY, String(now));
  } catch {
    // Private browsing or storage turned off: count the visit as new.
  }
  return now;
}

const standalone = () => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

function send(name: string, props: Props) {
  vercelTrack(name, props);
  window.gtag?.("event", name, props);
  if (process.env.NODE_ENV === "development") console.debug("[track]", name, props);
}

export function track(name: string, props: Props = {}) {
  if (typeof window === "undefined") return;
  const now = Date.now();
  send(name, {
    ...props,
    lang: document.documentElement.lang || "zh-Hant",
    visit: visitBucket(firstSeen(now), now),
    app: standalone() ? "pwa" : "web",
  });
}
