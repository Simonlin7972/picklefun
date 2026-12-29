"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { cacheLoaded } from "../usePwa";

export type WakeLockState = "on" | "off" | "unsupported" | "failed";

/**
 * Keeps the screen on while `active`. The browser drops the lock whenever the page is
 * hidden, so it is asked for again each time the page comes back.
 */
export function useWakeLock(active: boolean): WakeLockState {
  const supported = "wakeLock" in navigator;
  const [state, setState] = useState<"on" | "off" | "failed">("off");

  useEffect(() => {
    if (!active || !supported) return;
    let sentinel: WakeLockSentinel | null = null;
    let done = false;
    const request = async () => {
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (done) {
          lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        setState("on");
        lock.addEventListener("release", () => {
          if (!done) setState("off");
        });
      } catch {
        if (!done) setState("failed");
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") request();
    };
    request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      done = true;
      document.removeEventListener("visibilitychange", onVisible);
      sentinel?.release().catch(() => {});
    };
  }, [active, supported]);

  if (!supported) return "unsupported";
  return active ? state : "off";
}

/** The current time, ticking each second while `running`. */
export function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);
  return now;
}

/**
 * Registers the site's service worker from /score too, and hands it the files this page
 * loaded, so the scoreboard opens with no signal at the court. Done again when the language
 * changes, as each language's scoreboard is a page of its own to keep.
 */
export function useOffline(lang: Lang) {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    const send = () => navigator.serviceWorker.ready.then((r) => cacheLoaded(r.active, lang));
    if (document.readyState === "complete") send();
    else window.addEventListener("load", send, { once: true });
    // A newer worker clears the older one's cache when it takes over, so hand the files over again.
    navigator.serviceWorker.addEventListener("controllerchange", send);
    return () => {
      window.removeEventListener("load", send);
      navigator.serviceWorker.removeEventListener("controllerchange", send);
    };
  }, [lang]);
}

const VOICE_KEY = "picklefun-score-voice";

/** Whether to read the score out loud, remembered on this phone. Off until turned on. */
export function useVoice(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(VOICE_KEY) === "on";
    } catch {
      return false;
    }
  });
  const set = (value: boolean) => {
    setOn(value);
    try {
      localStorage.setItem(VOICE_KEY, value ? "on" : "off");
    } catch {}
    if (!value) window.speechSynthesis?.cancel();
  };
  return [on, set];
}

/** Reads a text out, in the voice for `lang` (a BCP 47 tag, such as speechLang gives). */
export function speak(text: string, lang = "zh-TW") {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 1;
  synth.speak(u);
}
