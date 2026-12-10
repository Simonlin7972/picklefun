"use client";

import { Analytics } from "@vercel/analytics/next";
import { useSelectedLayoutSegment } from "next/navigation";

/**
 * Page views for every page under a root layout. The 3D course (the layout's own page, segment
 * null) reports each chapter as a page of its own in Experience, so it is left to that; the
 * design system is a tool for us, not for visitors.
 */
export function SiteAnalytics({ skip = [] }: { skip?: (string | null)[] }) {
  const segment = useSelectedLayoutSegment();
  if (skip.includes(segment)) return null;
  return <Analytics />;
}
