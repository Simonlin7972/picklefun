import type { Article } from "@/lib/learn";
import { TWO_BOUNCE_ZH } from "./two-bounce-rule/zh";

/**
 * Every article, in the order of docs/content-plan.md. To add one: write its Traditional
 * Chinese in content/learn/<slug>/zh.ts, list it here, and record its clips in content/media.ts.
 */
export const ARTICLES: Article[] = [
  {
    slug: "two-bounce-rule",
    cluster: "rules",
    chapter: "bounce",
    demo: "legal",
    cover: "two-bounce-legal",
    related: [],
    published: "2026-12-10",
    updated: "2026-12-10",
    rules: "USA Pickleball 2026",
    text: { zh: TWO_BOUNCE_ZH },
  },
];
