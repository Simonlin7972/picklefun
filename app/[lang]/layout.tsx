import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { QuietScrollbars } from "@/components/QuietScrollbars";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { ENABLED_LOCALES, langOfSlug, localeOf } from "@/lib/i18n";
import { COLOR } from "@/lib/tokens";
import { FONT_CLASSES } from "../fonts";
import "../globals.css";

/**
 * The root of every page that comes in several languages. The language is the first part
 * of the address (/en, /zh-hans); Traditional Chinese has none, and proxy.ts serves its
 * plain addresses from /zh-hant.
 */
export function generateStaticParams() {
  return ENABLED_LOCALES.map((l) => ({ lang: l.slug }));
}

export const metadata: Metadata = {
  metadataBase: new URL("https://picklefun.app"),
  // Added to an iPhone home screen, it opens full screen under the name PickleFun.
  appleWebApp: {
    capable: true,
    title: "PickleFun",
    statusBarStyle: "black",
  },
};

export const viewport: Viewport = {
  themeColor: COLOR.page,
  // The court runs to the edges of the screen; the HUD keeps itself clear of the notch and home bar.
  viewportFit: "cover",
};

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = langOfSlug((await params).lang);
  if (!lang) notFound();
  return (
    <html lang={localeOf(lang).html} className={`${FONT_CLASSES} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <QuietScrollbars />
        <SiteAnalytics course={null} />
      </body>
    </html>
  );
}
