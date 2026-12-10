import { Baloo_2, Chiron_GoRound_TC, Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/**
 * The site's typeface, Chinese and Latin alike: a rounded sans that goes with the wordmark.
 * Only the Latin slice is preloaded; the Chinese comes in small pieces, each fetched only
 * when the page uses a character from it. It is drawn for Traditional Chinese, so
 * Simplified Chinese pages use the system's Chinese face instead (see globals.css).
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

/** The classes for <html> that make every face available to the stylesheet. */
export const FONT_CLASSES = `${goRound.variable} ${geistSans.variable} ${geistMono.variable} ${baloo.variable}`;
