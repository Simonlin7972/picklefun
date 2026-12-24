import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { COPY } from "@/components/game/copy";
import FingerPickle from "@/components/game/FingerPickle";
import { langOfSlug, tr } from "@/lib/i18n";
import { COLOR } from "@/lib/tokens";

const TITLE = "手指匹克遊戲 | PickleFun";
const DESCRIPTION =
  "滑動手指把匹克球打回去：滑越長打越深、滑越快打越平，往下甩還能殺球。單打或雙打、三種難度，在台北 101、東京鐵塔等五座球場開打，手機打開就能玩。";

const METADATA: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/game" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/game", siteName: "PickleFun | 匹克坊", locale: "zh_TW", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  // A prototype: kept out of search until it is a game.
  robots: { index: false, follow: false },
};

/** The tab's title is in the game's language; what is shared stays as it is. */
export async function generateMetadata({ params }: PageProps<"/[lang]/game">): Promise<Metadata> {
  const lang = langOfSlug((await params).lang);
  return lang ? { ...METADATA, title: tr(COPY.pageTitle, lang) } : METADATA;
}

// One finger plays it, so pinching must not zoom the page.
export const viewport: Viewport = {
  themeColor: COLOR.page,
  viewportFit: "cover",
  maximumScale: 1,
  userScalable: false,
};

/**
 * The game has one address in every language: proxy.ts serves /game from the language the
 * visitor last picked on the site, or on a first visit their browser's. It lives under the
 * language's root, as the course does, so moving between them does not reload the page.
 */
export default async function GamePage({ params }: PageProps<"/[lang]/game">) {
  const lang = langOfSlug((await params).lang);
  if (!lang) notFound();
  return <FingerPickle lang={lang} />;
}
