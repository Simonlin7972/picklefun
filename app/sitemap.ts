import type { MetadataRoute } from "next";
import { ARTICLES } from "@/content/learn";
import { ENABLED_LOCALES, pathFor, type Lang } from "@/lib/i18n";
import { articleLangs, articlesIn, learnPath } from "@/lib/learn";

const SITE = "https://picklefun.app";

/** One entry per language a page is in, each listing all of them, as search engines want for hreflang. */
function entries(path: string, langs: Lang[], lastModified?: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    ENABLED_LOCALES.filter((l) => langs.includes(l.id)).map((l) => [l.html, `${SITE}${pathFor(l.id, path)}`]),
  );
  return langs.map((lang) => ({ url: `${SITE}${pathFor(lang, path)}`, lastModified, alternates: { languages } }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const all = ENABLED_LOCALES.map((l) => l.id);
  const latest = ARTICLES.map((a) => a.updated).sort().at(-1);
  return [
    ...entries("/", all),
    ...entries("/rules", all),
    // The tools speak Traditional Chinese only, at their plain addresses.
    { url: `${SITE}/score` },
    { url: `${SITE}/game` },
    ...entries(learnPath(), all.filter((l) => articlesIn(l).length > 0), latest),
    ...ARTICLES.flatMap((a) => entries(learnPath(a.slug), articleLangs(a), a.updated)),
  ];
}
