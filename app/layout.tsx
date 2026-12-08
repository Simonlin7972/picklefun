import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
