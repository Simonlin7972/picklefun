"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { CHAPTERS } from "@/lib/chapters";
import { SCENES, type SceneId } from "@/lib/scenes";
import { useApp, type ChapterId } from "@/lib/store";
import { ZONES, type Lang, type ZoneId } from "@/lib/zones";

/**
 * Where the visitor is (chapter, location, language) lives in the address, so a link
 * opens the same chapter and a reload stays put. Their preferences (language, location,
 * whether the panel is folded) are remembered in the browser for the next visit.
 */

const PREFS_KEY = "picklefun.prefs";
/** Older builds saved only the language, under its own key. */
const OLD_LANG_KEY = "picklefun.lang";

type Prefs = { lang?: Lang; scene?: SceneId; panelOpen?: boolean };

const isLang = (v: unknown): v is Lang => v === "zh" || v === "en";
const isScene = (v: unknown): v is SceneId => typeof v === "string" && Object.hasOwn(SCENES, v);
const isChapter = (v: unknown): v is ChapterId => CHAPTERS.some((c) => c.id === v);
const isZone = (v: unknown): v is ZoneId => ZONES.some((z) => z.id === v);

/** True once the address and saved preferences have been applied, so nothing reports the default chapter first. */
export const useRestored = create(() => false);

function readPrefs(): Prefs {
  const prefs: Prefs = {};
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}");
    if (raw && typeof raw === "object") {
      const r = raw as Record<string, unknown>;
      if (isLang(r.lang)) prefs.lang = r.lang;
      if (isScene(r.scene)) prefs.scene = r.scene;
      if (typeof r.panelOpen === "boolean") prefs.panelOpen = r.panelOpen;
    }
    const old = localStorage.getItem(OLD_LANG_KEY);
    if (!prefs.lang && isLang(old)) prefs.lang = old;
  } catch {
    // Storage blocked or a damaged entry: start from the defaults.
  }
  return prefs;
}

function savePrefs(prefs: Prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    localStorage.removeItem(OLD_LANG_KEY);
  } catch {
    // Storage blocked: preferences just are not remembered.
  }
}

/**
 * A first visit opens in Chinese whenever the browser lists any Chinese at all: many readers
 * in Taiwan run an English browser with Chinese further down the list. Only a browser with
 * no Chinese in it opens in English.
 */
function browserLang(): Lang {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  return langs.some((l) => l?.toLowerCase().startsWith("zh")) ? "zh" : "en";
}

function readUrl() {
  const q = new URLSearchParams(window.location.search);
  const ch = q.get("ch");
  const scene = q.get("scene");
  const lang = q.get("lang");
  const zone = q.get("zone");
  return {
    chapter: isChapter(ch) ? ch : undefined,
    /** The glossary was a chapter once; it now lives on the rules page. */
    glossary: ch === "glossary",
    /** A part of the court to highlight on arrival, as the rules page links to. */
    zone: isZone(zone) ? zone : undefined,
    scene: isScene(scene) ? scene : undefined,
    lang: isLang(lang) ? lang : undefined,
  };
}

/** The address for a state: only what differs from the opening view, so the plain address stays clean. */
function urlFor(chapter: ChapterId, scene: SceneId, lang: Lang) {
  const first = useApp.getInitialState();
  const q = new URLSearchParams(window.location.search);
  const put = (key: string, value: string, fallback: string) => (value === fallback ? q.delete(key) : q.set(key, value));
  put("ch", chapter, first.chapter);
  put("scene", scene, first.scene);
  put("lang", lang, first.lang);
  // A highlighted part is a one-off on arrival, not part of where the visitor is.
  q.delete("zone");
  const search = q.toString();
  return `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
}

export function useAppState() {
  useEffect(() => {
    const app = useApp.getState();
    const url = readUrl();
    const prefs = readPrefs();

    // The address wins over saved preferences, and those over the browser's language.
    const lang = url.lang ?? prefs.lang ?? browserLang();
    if (url.glossary) {
      window.location.replace(`/rules/${lang}`);
      return;
    }
    const scene = url.scene ?? prefs.scene;
    if (lang !== app.lang) app.setLang(lang);
    if (scene && scene !== app.scene) app.setScene(scene);
    if (url.chapter && url.chapter !== app.chapter) app.setChapter(url.chapter);
    if (url.zone && useApp.getState().chapter === "tour") useApp.setState({ selected: url.zone });
    if (prefs.panelOpen === false && app.panelOpen) useApp.setState({ panelOpen: false });

    const write = (mode: "push" | "replace") => {
      const s = useApp.getState();
      const next = urlFor(s.chapter, s.scene, s.lang);
      const now = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (next === now) return;
      if (mode === "push") window.history.pushState(null, "", next);
      else window.history.replaceState(null, "", next);
    };
    write("replace");
    useRestored.setState(true, true);

    // Moving between chapters adds a history entry, so Back returns to the previous chapter;
    // a new location or language just updates the address.
    let restoring = false;
    const unsubscribe = useApp.subscribe((s, prev) => {
      if (s.chapter !== prev.chapter) write(restoring ? "replace" : "push");
      else if (s.scene !== prev.scene || s.lang !== prev.lang) write("replace");
      if (s.lang !== prev.lang || s.scene !== prev.scene || s.panelOpen !== prev.panelOpen) {
        savePrefs({ lang: s.lang, scene: s.scene, panelOpen: s.panelOpen });
      }
    });

    const onPop = () => {
      const target = readUrl().chapter ?? useApp.getInitialState().chapter;
      if (target === useApp.getState().chapter) return;
      restoring = true;
      useApp.getState().setChapter(target);
      restoring = false;
    };
    window.addEventListener("popstate", onPop);

    return () => {
      unsubscribe();
      window.removeEventListener("popstate", onPop);
    };
  }, []);
}
