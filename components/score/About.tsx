"use client";

import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import { track } from "@/lib/analytics";
import { pathFor } from "@/lib/i18n";
import { learnPath } from "@/lib/learnMeta";
import { useLang } from "../useLang";
import { ABOUT } from "./copy/about";
import { useText } from "./i18n";
import { SECONDARY } from "./ui";

const GUIDE = "scoring";

/** In the order they are read: a heading and its paragraph. */
const PARTS = [
  [ABOUT.scoringHead, ABOUT.scoring],
  [ABOUT.callHead, ABOUT.call],
  [ABOUT.rotationHead, ABOUT.rotation],
  [ABOUT.offlineHead, ABOUT.offline],
] as const;

/**
 * What the scoreboard is and how to use it, under the setup form. The scoreboard itself only
 * renders in the browser, so this is all of the page the server sends. It follows the language
 * menu with the rest of the page, which is why it is not a server component.
 */
export function About() {
  const lang = useLang();
  const t = useText();
  return (
    <article className="mx-auto w-full max-w-lg px-edge pt-10 pb-edge text-ink">
      <div className="border-t border-hairline pt-8">
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance">{t(ABOUT.title)}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{t(ABOUT.intro)}</p>
        {PARTS.map(([head, body]) => (
          <section key={head.en}>
            <h2 className="mt-6 text-base font-semibold">{t(head)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{t(body)}</p>
          </section>
        ))}
        <Link
          href={pathFor(lang, learnPath(GUIDE))}
          onClick={() => track("open_article", { from: "score", slug: GUIDE })}
          className={`${SECONDARY} mt-6 flex min-h-11 items-center justify-center gap-1 px-4 text-sm`}
        >
          {t(ABOUT.guide)}
          <ChevronRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>
    </article>
  );
}
