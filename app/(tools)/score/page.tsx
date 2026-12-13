import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Suspense } from "react";
import Scoreboard from "@/components/score/Scoreboard";
import { COMMON } from "@/components/score/copy/common";
import { ScoreLang } from "@/components/score/i18n";
import { isLang, LANG_COOKIE, localeOf, tr, type Lang } from "@/lib/i18n";
import { browserLang } from "@/proxy";
import { graph, jsonLd, ORGANIZATION_REF, SITE_URL, WEBSITE_REF } from "@/lib/schema";

const TITLE = "匹克球即時計分器 | PickleFun";
const DESCRIPTION = "雙打匹克球現場計分：每球只按誰贏，自動報分（例如 4-2-1）、顯示誰發球站哪邊。可撤銷、存在手機、離線可用。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/score" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/score", siteName: "PickleFun | 匹克坊", locale: "zh_TW", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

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
 * The scoreboard has one address in every language. It opens in the language the visitor last
 * picked on the site (the cookie the language menus set), or on a first visit their browser's.
 */
async function scoreLang(): Promise<Lang> {
  const remembered = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(remembered) && localeOf(remembered).enabled) return remembered;
  return browserLang((await headers()).get("accept-language"));
}

async function Board() {
  const lang = await scoreLang();
  return (
    <ScoreLang lang={lang}>
      <Suspense fallback={<p className="m-auto text-sm text-ink-caption">{tr(COMMON.loading, lang)}</p>}>
        <Scoreboard />
      </Suspense>
    </ScoreLang>
  );
}

export default function ScorePage() {
  return (
    <main className="flex flex-1 flex-col bg-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(DATA) }} />
      {/* The language is read from the request, so it streams in after the page's empty ground. */}
      <Suspense fallback={null}>
        <Board />
      </Suspense>
    </main>
  );
}
