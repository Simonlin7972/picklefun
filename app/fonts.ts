import { Baloo_2, Chiron_GoRound_TC, Geist, Geist_Mono, M_PLUS_Rounded_1c, Noto_Sans_KR } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/**
 * The site's typeface, Chinese and Latin alike: a rounded sans that goes with the wordmark.
 * Only the Latin slice is preloaded; the Chinese comes in small pieces, each fetched only
 * when the page uses a character from it. It has Vietnamese and Spanish letters too.
 * It is drawn for Traditional Chinese, so Simplified Chinese pages use the system's
 * Chinese face instead, and Japanese and Korean pages the faces below (see globals.css).
 */
const goRound = Chiron_GoRound_TC({
  variable: "--font-goround",
  weight: "variable",
  subsets: ["latin"],
  // Next.js has no metrics for this face to size a stand-in by, so it uses the plain fallbacks.
  adjustFontFallback: false,
});

/**
 * Japanese pages' face: rounded like the site's, with Japanese forms of the kanji, which
 * differ from Traditional Chinese ones. Only Japanese pages fetch it, so nothing is preloaded.
 */
const mPlusRounded = M_PLUS_Rounded_1c({
  variable: "--font-rounded-ja",
  weight: ["400", "500", "700", "800"],
  subsets: ["latin"],
  preload: false,
});

/**
 * Korean pages' face. The rounded face has no Hangul, and Google has no rounded Korean face
 * with the weights the site uses, so Korean takes a plain sans drawn for it, Latin included,
 * so a line does not switch faces halfway. Only Korean pages fetch it, so nothing is preloaded.
 */
const notoSansKr = Noto_Sans_KR({
  variable: "--font-sans-ko",
  weight: "variable",
  subsets: ["latin"],
  preload: false,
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
export const FONT_CLASSES = `${goRound.variable} ${mPlusRounded.variable} ${notoSansKr.variable} ${geistSans.variable} ${geistMono.variable} ${baloo.variable}`;
