import type { Metadata, Viewport } from "next";
import { Baloo_2, Chiron_GoRound_TC, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { QuietScrollbars } from "@/components/QuietScrollbars";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/**
 * The site's typeface, Chinese and Latin alike: a rounded sans that goes with the wordmark.
 * Only the Latin slice is preloaded; the Chinese comes in small pieces, each fetched only
 * when the page uses a character from it.
 */
const goRound = Chiron_GoRound_TC({
  variable: "--font-goround",
  weight: "variable",
  subsets: ["latin"],
  // Next.js has no metrics for this face to size a stand-in by, so it uses the plain fallbacks.
  adjustFontFallback: false,
});

/** The PickleFun wordmark's face. */
const baloo = Baloo_2({
  variable: "--font-baloo",
  weight: "800",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const NAME = "PickleFun | 匹克坊";
const DESCRIPTION = "3D 互動球場學匹克球入門：場地、發球、規則、計分、模擬比賽，讓你快速上手！";

export const metadata: Metadata = {
  metadataBase: new URL("https://picklefun.vercel.app"),
  title: NAME,
  description: DESCRIPTION,
  applicationName: NAME,
  openGraph: {
    title: NAME,
    description: DESCRIPTION,
    url: "/",
    siteName: NAME,
    locale: "zh_TW",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: NAME,
    description: DESCRIPTION,
  },
  // Added to an iPhone home screen, it opens full screen under the name PickleFun.
  appleWebApp: {
    capable: true,
    title: "PickleFun",
    statusBarStyle: "black",
  },
};

export const viewport: Viewport = {
  themeColor: "#020617",
  // The court runs to the edges of the screen; the HUD keeps itself clear of the notch and home bar.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${goRound.variable} ${geistSans.variable} ${geistMono.variable} ${baloo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <QuietScrollbars />
      </body>
    </html>
  );
}
