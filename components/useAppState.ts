"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { create } from "zustand";
import { CASES } from "@/lib/cases";
import { CHAPTERS } from "@/lib/chapters";
import { KITCHEN_DEMOS } from "@/lib/kitchen";
import { useLangStore } from "@/lib/langStore";
import { SCENARIOS } from "@/lib/matchScenarios";
import { POSITION_DEMOS } from "@/lib/position";
import { STROKE_DEMOS } from "@/lib/strokes";
import { VARIANTS, type Variant } from "@/lib/twoBounce";
import { presetsFor } from "@/lib/serve";
import { SCENES, type SceneId } from "@/lib/scenes";
import { useApp, type ChapterId } from "@/lib/store";
import { isLang, LANG_COOKIE, localeOf, pathFor, type Lang } from "@/lib/i18n";
import { ZONES, type ZoneId } from "@/lib/zones";

/**
 * Where the visitor is (chapter, location, language) lives in the address, so a link
 * opens the same chapter and a reload stays put: the language is the first part of the
 * path (/en, /zh-hans), the rest is in the query. Their location and whether the panel
 * is folded are remembered in the browser for the next visit; their language is kept
 * in a cookie, which the server reads to send them to their language's address.
 */

const PREFS_KEY = "picklefun.prefs";
/** Older builds saved only the language, under its own key. */
const OLD_LANG_KEY = "picklefun.lang";

/** `lang` is only read: builds before the language moved into the address kept it here. */
type Prefs = { lang?: Lang; scene?: SceneId; panelOpen?: boolean };
const isScene = (v: unknown): v is SceneId => typeof v === "string" && Object.hasOwn(SCENES, v);
export const isChapter = (v: unknown): v is ChapterId => CHAPTERS.some((c) => c.id === v);
const isZone = (v: unknown): v is ZoneId => ZONES.some((z) => z.id === v);

/**
 * Opens one demonstration of a chapter on arrival, as articles link to it:
 * ?ch=bounce&demo=fault, ?ch=kitchen&demo=momentum. An unknown one is ignored.
 */
export function openDemo(chapter: ChapterId, id: string) {
  const app = useApp.getState();
  const has = (demos: { id: string }[]) => demos.some((d) => d.id === id);
  const serve = chapter === "serve" ? presetsFor(app.serveSide).find((p) => p.id === id) : undefined;
  if (serve) app.aimServe(serve.target, true);
  else if (chapter === "bounce" && VARIANTS.some((v) => v === id)) app.setVariant(id as Variant);
  else if (chapter === "kitchen" && has(KITCHEN_DEMOS)) app.setKitchen(id);
  else if (chapter === "strokes" && has(STROKE_DEMOS)) app.setStroke(id);
  else if (chapter === "position" && has(POSITION_DEMOS)) app.setPosition(id);
  else if (chapter === "cases" && has(CASES)) app.setCase(id);
  else if (chapter === "score" && has(SCENARIOS)) app.setScenario(id);
}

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

const hasLangCookie = () => document.cookie.split("; ").some((c) => c.startsWith(`${LANG_COOKIE}=`));

/** Remembers the language for a year, for the server to send the next visit to its address. */
function saveLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

function readUrl() {
  const q = new URLSearchParams(window.location.search);
  const ch = q.get("ch");
  const scene = q.get("scene");
  const zone = q.get("zone");
  const demo = q.get("demo");
  return {
    chapter: isChapter(ch) ? ch : undefined,
    /** The glossary was a chapter once; it now lives on the rules page. */
    glossary: ch === "glossary",
    /** A part of the court to highlight on arrival, as the rules page links to. */
    zone: isZone(zone) ? zone : undefined,
    scene: isScene(scene) ? scene : undefined,
    /** One demonstration in the chapter to open on arrival. */
    demo: demo ?? undefined,
  };
}

/** The address for a state: only what differs from the opening view, so the plain address stays clean. */
function urlFor(chapter: ChapterId, scene: SceneId, lang: Lang) {
  const first = useApp.getInitialState();
  const q = new URLSearchParams(window.location.search);
  const put = (key: string, value: string, fallback: string) => (value === fallback ? q.delete(key) : q.set(key, value));
  put("ch", chapter, first.chapter);
  put("scene", scene, first.scene);
  // A highlighted part or a chosen demonstration is a one-off on arrival, not part of where the visitor is.
  q.delete("zone");
  q.delete("demo");
  const search = q.toString();
  return `${pathFor(lang)}${search ? `?${search}` : ""}${window.location.hash}`;
}

/** `lang` is the language of the page as served. */
export function useAppState(lang: Lang) {
  // Whether the course is on screen. The scoreboard and the game share its root, so it stays
  // mounted out of view; a language they open in is theirs, not a new address for the course.
  const front = useRef(false);
  useLayoutEffect(() => {
    front.current = true;
    return () => {
      front.current = false;
    };
  }, []);

  useEffect(() => {
    const app = useApp.getState();
    const url = readUrl();
    const prefs = readPrefs();

    // Someone who picked a language before it moved into the address is sent to it once.
    const saved = prefs.lang && localeOf(prefs.lang).enabled ? prefs.lang : undefined;
    if (!hasLangCookie() && saved && saved !== lang) {
      saveLang(saved);
      window.location.replace(`${pathFor(saved)}${window.location.search}${window.location.hash}`);
      return;
    }
    if (url.glossary) {
      window.location.replace(pathFor(lang, "/rules"));
      return;
    }
    const scene = url.scene ?? prefs.scene;
    if (scene && scene !== app.scene) app.setScene(scene);
    if (url.chapter && url.chapter !== app.chapter) app.setChapter(url.chapter);
    if (url.zone && useApp.getState().chapter === "tour") useApp.setState({ selected: url.zone });
    if (url.demo) openDemo(useApp.getState().chapter, url.demo);
    if (prefs.panelOpen === false && app.panelOpen) useApp.setState({ panelOpen: false });

    const write = (mode: "push" | "replace") => {
      const s = useApp.getState();
      const next = urlFor(s.chapter, s.scene, useLangStore.getState().lang);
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
      else if (s.scene !== prev.scene) write("replace");
      if (s.scene !== prev.scene || s.panelOpen !== prev.panelOpen) {
        savePrefs({ scene: s.scene, panelOpen: s.panelOpen });
      }
    });

    const unsubscribeLang = useLangStore.subscribe((s, prev) => {
      if (s.lang === prev.lang || !front.current) return;
      write("replace");
      saveLang(s.lang);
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
      unsubscribeLang();
      window.removeEventListener("popstate", onPop);
    };
  }, [lang]);
}
