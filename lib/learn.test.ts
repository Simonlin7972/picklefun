import { describe, expect, it } from "vitest";
import { ARTICLES } from "../content/learn";
import { TEXTS } from "../content/learn/texts";
import { articleFor, articleLangs, articlesIn } from "./learnMeta";

describe("articles", () => {
  it("lists every language with text as written, and nothing else", () => {
    for (const a of ARTICLES) expect(Object.keys(TEXTS[a.slug] ?? {}).sort()).toEqual([...a.written].sort());
    expect(Object.keys(TEXTS).sort()).toEqual(ARTICLES.map((a) => a.slug).sort());
  });

  it("has unique slugs, and related articles that exist", () => {
    const slugs = ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const a of ARTICLES) for (const r of a.related) expect(slugs).toContain(r);
  });

  it("gives Simplified Chinese wherever there is Traditional, and no language that is not written", () => {
    const bounce = ARTICLES.find((a) => a.slug === "two-bounce-rule")!;
    expect(articleLangs(bounce)).toEqual(["zh", "zh-Hans"]);
    expect(articlesIn("en")).toEqual([]);
    expect(articleFor("bounce", "zh-Hans")?.slug).toBe("two-bounce-rule");
    expect(articleFor("bounce", "en")).toBeUndefined();
  });
});
