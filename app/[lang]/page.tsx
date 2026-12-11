import type { Metadata } from "next";
import Experience from "@/components/Experience";
import { alternatesFor, ENABLED_LOCALES, langOfSlug, localeOf, tr } from "@/lib/i18n";
import { graph, jsonLd, ORGANIZATION, WEBSITE } from "@/lib/schema";
import { SITE_DESCRIPTION, SITE_HEADING, SITE_NAME, SITE_TITLE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  if (!lang) return {};
  const title = tr(SITE_TITLE, lang);
  const description = tr(SITE_DESCRIPTION, lang);
  const alternates = alternatesFor(lang);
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

export default async function Home({ params }: PageProps<"/[lang]">) {
  // The layout has already turned away a language the site does not speak.
  const lang = langOfSlug((await params).lang)!;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph(WEBSITE, ORGANIZATION)) }} />
      {/* The course shows chapter names, not a page title; this names the page for screen readers and search. */}
      <h1 className="sr-only">{tr(SITE_HEADING, lang)}</h1>
      <Experience lang={lang} />
    </>
  );
}
