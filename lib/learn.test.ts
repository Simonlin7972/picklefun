import { describe, expect, it } from "vitest";
import { ARTICLES } from "../content/learn";
import { TEXTS } from "../content/learn/texts";
import { CLIPS } from "../content/media";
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
    expect(articleLangs(bounce)).toEqual(["zh", "zh-Hans", "en", "ja", "vi", "es", "ko"]);
    expect(articleLangs({ ...bounce, written: ["zh"] })).toEqual(["zh", "zh-Hans"]);
    expect(articleLangs({ ...bounce, written: ["en"] })).toEqual(["en"]);
    for (const lang of ["en", "ja", "vi", "es", "ko"] as const) expect(articlesIn(lang)).toHaveLength(15);
    expect(articleFor("bounce", "zh-Hans")?.slug).toBe("two-bounce-rule");
    expect(articleFor("bounce", "en")?.slug).toBe("two-bounce-rule");
    expect(articleFor("bounce", "ko")?.slug).toBe("two-bounce-rule");
    expect(articleFor("lines", "zh")?.slug).toBe("faults");
  });

  it("uses only clips that are recorded and links only articles that exist", () => {
    const clips = new Set(CLIPS.map((c) => c.id));
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const a of ARTICLES) {
      expect(clips, a.slug).toContain(a.cover);
      for (const text of Object.values(TEXTS[a.slug] ?? {})) {
        for (const [, clip] of text.body.matchAll(/clip="([^"]+)"/g)) expect(clips, a.slug).toContain(clip);
        for (const [, slug] of text.body.matchAll(/\]\(\/learn\/([^)]+)\)/g)) expect(slugs, a.slug).toContain(slug);
      }
    }
  });
});
