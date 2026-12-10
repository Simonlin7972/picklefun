import type { Metadata, Viewport } from "next";
import { QuietScrollbars } from "@/components/QuietScrollbars";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { COLOR } from "@/lib/tokens";
import { FONT_CLASSES } from "../fonts";
import "../globals.css";

/** The root of the tools that are in Traditional Chinese only: the scoreboard, the game and the design system. */
const NAME = "PickleFun | 匹克坊";

export const metadata: Metadata = {
  metadataBase: new URL("https://picklefun.app"),
  title: NAME,
  applicationName: NAME,
  appleWebApp: {
    capable: true,
    title: "PickleFun",
    statusBarStyle: "black",
  },
};

export const viewport: Viewport = {
  themeColor: COLOR.page,
  viewportFit: "cover",
};

export default function ToolsLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className={`${FONT_CLASSES} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <QuietScrollbars />
        <SiteAnalytics skip={["design-system"]} />
      </body>
    </html>
  );
}
