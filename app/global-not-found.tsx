import type { Metadata } from "next";
import Link from "next/link";
import { FONT_CLASSES } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | PickleFun",
};

/** Any address the site does not have. It cannot know the reader's language, so it says it in both. */
export default function GlobalNotFound() {
  return (
    <html lang="zh-Hant" className={`${FONT_CLASSES} h-full antialiased`}>
      <body className="flex min-h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-brand text-5xl font-extrabold">
          4<span className="text-accent">0</span>4
        </p>
        <p className="text-ink-secondary">
          找不到這一頁。
          <br />
          <span lang="en">This page does not exist.</span>
        </p>
        <Link href="/" className="rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent hover:bg-accent-soft">
          回到球場 · <span lang="en">Back to the court</span>
        </Link>
      </body>
    </html>
  );
}
