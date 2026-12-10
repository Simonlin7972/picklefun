import type { ArticleMeta } from "../../lib/learnMeta";

/**
 * Every article, in the order of docs/content-plan.md. To add one: write its Traditional
 * Chinese in content/learn/<slug>/zh.ts, add it to texts.ts, list it here, and record its
 * clips in content/media.ts.
 */
export const ARTICLES: ArticleMeta[] = [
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
    written: ["zh"],
  },
];
