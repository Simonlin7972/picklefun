import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Scoreboard from "@/components/score/Scoreboard";
import { COMMON, PAGE_TITLE } from "@/components/score/copy/common";
import { ScoreLang } from "@/components/score/i18n";
import { langOfSlug, tr } from "@/lib/i18n";
import { graph, jsonLd, ORGANIZATION_REF, SITE_URL, WEBSITE_REF } from "@/lib/schema";

const TITLE = "匹克球即時計分器 | PickleFun";
const DESCRIPTION = "雙打匹克球現場計分：每球只按誰贏，自動報分（例如 4-2-1）、顯示誰發球站哪邊。可撤銷、存在手機、離線可用。";

const METADATA: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/score" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/score", siteName: "PickleFun | 匹克坊", locale: "zh_TW", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/** The tab's title is in the scoreboard's language; what is shared and searched stays as it is. */
export async function generateMetadata({ params }: PageProps<"/[lang]/score">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  return lang ? { ...METADATA, title: tr(PAGE_TITLE, lang) } : METADATA;
}

const DATA = graph({
  "@type": "WebApplication",
  name: "匹克球即時計分器",
  alternateName: "PickleFun Scoreboard",
  description: DESCRIPTION,
  url: `${SITE_URL}/score`,
  inLanguage: "zh-Hant",
  applicationCategory: "SportsApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  isPartOf: WEBSITE_REF,
  publisher: ORGANIZATION_REF,
});

/**
 * The scoreboard has one address in every language: proxy.ts serves /score from the language
 * the visitor last picked on the site, or on a first visit their browser's. It lives under the
 * language's root, as the course does, so moving between them does not reload the page.
 */
export default async function ScorePage({ params }: PageProps<"/[lang]/score">) {
  const lang = langOfSlug((await params).lang);
  if (!lang) notFound();
  return (
    <main className="flex flex-1 flex-col bg-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(DATA) }} />
      <ScoreLang lang={lang}>
        <Suspense fallback={<p className="m-auto text-sm text-ink-caption">{tr(COMMON.loading, lang)}</p>}>
          <Scoreboard />
        </Suspense>
      </ScoreLang>
    </main>
  );
}
