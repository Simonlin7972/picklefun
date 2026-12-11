"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { useSelectedLayoutSegment } from "next/navigation";

/**
 * Set only in Vercel's Production environment, so previews and local development send
 * nothing to Google Analytics.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Page views for every page under a root layout, in Vercel Web Analytics and Google Analytics.
 * Pages in `skip` are not measured at all (the design system is a tool for us, not visitors).
 * The page at `course` is the 3D course, which reports each chapter to Vercel as a page of its
 * own in Experience, so only Google Analytics is added there.
 */
export function SiteAnalytics({ skip = [], course }: { skip?: string[]; course?: string | null }) {
  const segment = useSelectedLayoutSegment();
  if (segment !== null && skip.includes(segment)) return null;
  return (
    <>
      {segment !== course && <Analytics />}
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </>
  );
}
