import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import FingerPickle from "@/components/game/FingerPickle";
import { isLang, LANG_COOKIE, localeOf, type Lang } from "@/lib/i18n";
import { browserLang } from "@/proxy";
import { COLOR } from "@/lib/tokens";

const TITLE = "手指匹克遊戲 | PickleFun";
const DESCRIPTION =
  "滑動手指把匹克球打回去：滑越長打越深、滑越快打越平，往下甩還能殺球。單打或雙打、三種難度，在台北 101、東京鐵塔等五座球場開打，手機打開就能玩。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/game" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/game", siteName: "PickleFun | 匹克坊", locale: "zh_TW", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  // A prototype: kept out of search until it is a game.
  robots: { index: false, follow: false },
};

// One finger plays it, so pinching must not zoom the page.
export const viewport: Viewport = {
  themeColor: COLOR.page,
  viewportFit: "cover",
  maximumScale: 1,
  userScalable: false,
};

/**
 * The game has one address in every language. It opens in the language the visitor last picked
 * on the site (the cookie the language menus set), or on a first visit their browser's.
 */
async function gameLang(): Promise<Lang> {
  const remembered = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(remembered) && localeOf(remembered).enabled) return remembered;
  return browserLang((await headers()).get("accept-language"));
}

async function Game() {
  return <FingerPickle lang={await gameLang()} />;
}

export default function GamePage() {
  // The language is read from the request, so it streams in after the page's empty dark ground.
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-slate-900" />}>
      <Game />
    </Suspense>
  );
}
