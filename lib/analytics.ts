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
 *
 * Our own testing is kept out: open any page with `?internal=1` once in a browser and that
 * browser sends nothing to either tool until it opens a page with `?internal=0`. The site on a
 * home screen has no address bar and, on an iPhone, storage of its own, so there the switch is
 * seven taps on the logo in the about popup (components/ui/MoreMenu.tsx).
 */
import { track as vercelTrack } from "@vercel/analytics";
import type { BeforeSend } from "@vercel/analytics/react";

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
const INTERNAL_KEY = "pf-internal";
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

/** Whether this browser is one of ours, for testing, and so measures nothing. */
export function isInternal(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(INTERNAL_KEY) === "1";
  } catch {
    return false;
  }
}

/** Leaves this browser out of both tools from now on, or counts it again. */
export function setInternal(on: boolean) {
  try {
    if (on) localStorage.setItem(INTERNAL_KEY, "1");
    else localStorage.removeItem(INTERNAL_KEY);
  } catch {
    // Storage turned off: nothing can be remembered, so the browser stays counted.
  }
  applyOptOut();
}

/** For Vercel's `<Analytics beforeSend>`: drops our own page views. */
export const skipInternal: BeforeSend = (event) => (isInternal() ? null : event);

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** Google Analytics' own opt-out switch, which its tag checks before every hit. */
function applyOptOut() {
  if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = isInternal();
}

// Runs as this module loads, before the tag sends its first page view after hydration
// (see components/SiteAnalytics.tsx).
if (typeof window !== "undefined") {
  const flag = new URLSearchParams(window.location.search).get("internal");
  if (flag === "1" || flag === "0") setInternal(flag === "1");
  else applyOptOut();
  if (isInternal()) console.info("[analytics] This browser is excluded from analytics. Open any page with ?internal=0 to count it again.");
}

const standalone = () => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

function send(name: string, props: Props) {
  if (process.env.NODE_ENV === "development") console.debug("[track]", name, props);
  if (isInternal()) return;
  vercelTrack(name, props);
  window.gtag?.("event", name, props);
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
