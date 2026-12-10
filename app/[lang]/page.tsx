import type { Metadata } from "next";
import Experience from "@/components/Experience";
import { alternatesFor, ENABLED_LOCALES, langOfSlug, localeOf, tr } from "@/lib/i18n";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  if (!lang) return {};
  const title = tr(SITE_TITLE, lang);
  const description = tr(SITE_DESCRIPTION, lang);
  const alternates = alternatesFor(lang);
  return {
    title,
    description,
    applicationName: title,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: title,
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
  return <Experience lang={lang} />;
}
