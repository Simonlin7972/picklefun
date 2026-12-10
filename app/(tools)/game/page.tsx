import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import FingerPickle from "@/components/game/FingerPickle";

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
  themeColor: "#020617",
  viewportFit: "cover",
  maximumScale: 1,
  userScalable: false,
};

export default function GamePage() {
  return (
    <>
      <FingerPickle />
      <Analytics />
    </>
  );
}
