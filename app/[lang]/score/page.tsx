import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ABOUT } from "@/components/score/copy/about";
import { PAGE_TITLE } from "@/components/score/copy/common";
import { ScoreLang } from "@/components/score/i18n";
import { ScorePage } from "@/components/score/ScorePage";
import { alternatesFor, ENABLED_LOCALES, langOfSlug, localeOf, pathFor, tr } from "@/lib/i18n";
import { graph, jsonLd, ORGANIZATION_REF, SITE_URL, WEBSITE_REF } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/score">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  if (!lang) return {};
  const title = tr(PAGE_TITLE, lang);
  const description = tr(ABOUT.description, lang);
  const alternates = alternatesFor(lang, "/score");
  return {
    title,
    description,
    applicationName: SITE_NAME,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: SITE_NAME,
      locale: localeOf(lang).og,
      alternateLocale: ENABLED_LOCALES.filter((l) => l.id !== lang).map((l) => l.og),
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/**
 * The scoreboard, at an address for each language (/score, /en/score) as the rest of the site
 * has. The matches are kept by the browser for the whole site, so they are there in every one.
 */
export default async function Page({ params }: PageProps<"/[lang]/score">) {
  const lang = langOfSlug((await params).lang);
  if (!lang) notFound();
  const data = graph({
    "@type": "WebApplication",
    name: tr(ABOUT.title, lang),
    alternateName: "PickleFun Scoreboard",
    description: tr(ABOUT.description, lang),
    url: `${SITE_URL}${pathFor(lang, "/score")}`,
    inLanguage: localeOf(lang).html,
    applicationCategory: "SportsApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    isPartOf: WEBSITE_REF,
    publisher: ORGANIZATION_REF,
  });
  return (
    <main className="flex flex-1 flex-col bg-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <ScoreLang lang={lang}>
        <ScorePage />
      </ScoreLang>
    </main>
  );
}
