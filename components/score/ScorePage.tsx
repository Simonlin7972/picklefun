"use client";

import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { loadFriends } from "@/lib/friends";
import { loadNights } from "@/lib/records";
import { loadSession } from "@/lib/rotation";
import { load } from "@/lib/scoreboard";
import { About } from "./About";
import { COMMON } from "./copy/common";
import { useText } from "./i18n";
import Scoreboard from "./Scoreboard";
import { PAGE } from "./ui";

/** Everything the scoreboard keeps on this phone, to tell whether any of it has changed. */
const kept = () => JSON.stringify([load(), loadSession(), loadFriends(), loadNights()]);

/**
 * The scoreboard, with what it is and how to use it underneath. That text is only there while
 * nothing is being played, so there is nothing to scroll to by accident during a match.
 */
export function ScorePage() {
  const t = useText();
  const [playing, setPlaying] = useState(false);
  const reading = useReadAgain();
  return (
    <>
      {/* As tall as the scoreboard that replaces it, so the text below stays where it is. */}
      <Suspense
        fallback={
          <div className={`flex min-h-dvh items-center justify-center ${PAGE}`}>
            <p className="text-sm text-ink-caption">{t(COMMON.loading)}</p>
          </div>
        }
      >
        <Scoreboard key={reading} onPlaying={setPlaying} />
      </Suspense>
      {!playing && <About />}
    </>
  );
}

/**
 * Each language has its own address, so more than one scoreboard can be open in a document: the
 * browser keeps the ones left behind, out of view. One that comes back after a match was played
 * on another would save its old matches over the new ones, so it is started again (a new key)
 * whenever what the phone keeps is not what it was when the page was left.
 */
function useReadAgain() {
  const [reading, setReading] = useState(0);
  const left = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (left.current !== null && left.current !== kept()) setReading((n) => n + 1);
    return () => {
      left.current = kept();
    };
  }, []);
  return reading;
}
