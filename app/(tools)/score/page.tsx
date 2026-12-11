import type { Metadata } from "next";
import { Suspense } from "react";
import Scoreboard from "@/components/score/Scoreboard";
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

export default function ScorePage() {
  return (
    <main className="flex flex-1 flex-col bg-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(DATA) }} />
      <Suspense fallback={<p className="m-auto text-sm text-ink-caption">載入計分器…</p>}>
        <Scoreboard />
      </Suspense>
    </main>
  );
}
