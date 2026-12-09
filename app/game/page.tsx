import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import FingerPickle from "@/components/game/FingerPickle";

const TITLE = "手指匹克 練習場 | PickleFun";
const DESCRIPTION = "用手指滑動把球打回去：滑越長打越深、滑越快打越平。匹克坊手遊模式的手感原型。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/game" },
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
