"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { useBoot } from "@/lib/boot";
import { DEFAULT_LANG, LOCALES, pathFor, type Lang } from "@/lib/i18n";

/** Chrome's install prompt, which it hands over once the site qualifies as an app. */
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/** The saved install prompt, so the ⋯ menu can offer "install" where the browser allows it. */
export const useInstall = create<{ prompt: InstallPrompt | null }>(() => ({ prompt: null }));

export async function install() {
  const prompt = useInstall.getState().prompt;
  if (!prompt) return;
  await prompt.prompt();
  await prompt.userChoice;
  // A prompt can be shown only once.
  useInstall.setState({ prompt: null });
}

const documentLang = (): Lang => LOCALES.find((l) => l.html === document.documentElement.lang)?.id ?? DEFAULT_LANG;

/**
 * Hands the files the page has already loaded to the service worker, so they are there offline,
 * and names the pages to keep: the home page and the scoreboard in the page's language, and the game.
 * Sent only once the page has loaded, so fetching them never slows the page itself.
 */
export function cacheLoaded(worker: ServiceWorker | null | undefined, lang: Lang = documentLang()) {
  if (!worker) return;
  const urls = performance
    .getEntriesByType("resource")
    .map((e) => e.name)
    .filter((u) => u.startsWith(`${location.origin}/_next/static/`));
  worker.postMessage({ type: "cache", urls, pages: [pathFor(lang, "/"), pathFor(lang, "/score"), "/game"] });
}

/**
 * Makes the site installable and usable offline. The service worker only runs in a
 * production build; in development any left over from one is removed, so it never
 * serves stale code.
 */
export function usePwa() {
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      useInstall.setState({ prompt: e as InstallPrompt });
    };
    const onInstalled = () => useInstall.setState({ prompt: null });
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    let unsubscribe = () => {};
    let stopResending = () => {};
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV !== "production") {
        navigator.serviceWorker.getRegistrations().then((list) => list.forEach((r) => r.unregister()));
      } else {
        navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
        // The 3D scene arrives in its own files after the page, so wait until it is up.
        const send = () => navigator.serviceWorker.ready.then((r) => cacheLoaded(r.active));
        // A newer worker clears the older one's cache when it takes over, so hand the files over again.
        navigator.serviceWorker.addEventListener("controllerchange", send);
        stopResending = () => navigator.serviceWorker.removeEventListener("controllerchange", send);
        if (useBoot.getState().ready) send();
        else
          unsubscribe = useBoot.subscribe((s) => {
            if (!s.ready) return;
            unsubscribe();
            send();
          });
      }
    }

    return () => {
      stopResending();
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      unsubscribe();
    };
  }, []);
}
