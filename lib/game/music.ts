import { useEffect } from "react";
import { create } from "zustand";
import type { SceneId } from "@/lib/scenes";

/**
 * Finger Pickle's music: a looping track for each court, quiet under the sounds of the
 * game. The tracks are Kevin MacLeod's (incompetech.com), under Creative Commons:
 * By Attribution 4.0, so the game names the one playing.
 */

export type Track = { title: string; src: string };

export const TRACKS: Record<SceneId, Track> = {
  park: { title: "Glitter Blast", src: "/audio/game/park.mp3" },
  tokyo: { title: "Laser Groove", src: "/audio/game/tokyo.mp3" },
  sydney: { title: "Bummin on Tremelo", src: "/audio/game/sydney.mp3" },
  taipei: { title: "Chillin Hard", src: "/audio/game/taipei.mp3" },
  fuji: { title: "Ishikari Lore", src: "/audio/game/fuji.mp3" },
};

export const MUSIC_CREDIT = "Kevin MacLeod（incompetech.com）・CC BY 4.0";

const KEY = "picklefun.game.music";
/** Loud enough to carry the mood, soft enough that the ball is what you hear. */
const LOUD = 0.24;
/** While the game is paused or the results are up, the music steps back. */
const DUCKED = 0.1;
const FADE = 0.5;

function readOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

/** Whether the music plays. On unless the player turned it off; the game's sounds have their own switch. */
export const useMusic = create<{ on: boolean; toggle: () => void }>((set, get) => ({
  on: typeof window === "undefined" ? true : readOn(),
  toggle: () => {
    const on = !get().on;
    set({ on });
    try {
      localStorage.setItem(KEY, on ? "1" : "0");
    } catch {
      // Storage blocked: the choice lasts for this visit.
    }
  },
}));

/** A moment of silence, played on the first tap so the phone lets the music start later without one. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

let el: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let unlocked = false;
/** The track loaded into the player, and each track's file once fetched. */
let loaded: string | null = null;
const files = new Map<string, Promise<string>>();

/**
 * A track's file, fetched whole: the player then reads it from memory, so it never makes
 * the partial requests the offline cache cannot keep, and a fetched track plays offline.
 */
function file(src: string): Promise<string> {
  let f = files.get(src);
  if (!f) {
    f = fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status} for ${src}`))))
      .then((b) => URL.createObjectURL(b));
    f.catch(() => files.delete(src));
    files.set(src, f);
  }
  return f;
}

/**
 * The player. Its volume goes through Web Audio, since an iPhone ignores an audio element's
 * own volume.
 */
function player() {
  if (!el) {
    el = new Audio();
    el.loop = true;
    el.preload = "auto";
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      ctx = new Ctor();
      gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
    }
  }
  return el;
}

function fadeTo(level: number, seconds = FADE) {
  if (!gain || !ctx) {
    if (el) el.volume = level;
    return;
  }
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(level, now + seconds);
}

let ducking: ReturnType<typeof setTimeout> | null = null;

/** Steps the music back for `seconds`, under a power shot, then brings it back as it was. */
export function duckMusic(seconds: number) {
  if (!want || !gain) return;
  fadeTo(want.level * 0.3, 0.08);
  if (ducking) clearTimeout(ducking);
  ducking = setTimeout(() => {
    ducking = null;
    if (want) fadeTo(want.level, 0.8);
  }, seconds * 1000);
}

/** Browsers start sound only from a tap: the first one wakes the player. */
function unlock() {
  if (unlocked) return;
  unlocked = true;
  const p = player();
  void ctx?.resume();
  if (!p.src) {
    p.src = SILENCE;
    p.play().catch(() => {});
  }
}

let want: { src: string; level: number } | null = null;
let generation = 0;

/** Makes the player match what is wanted: a track at a level, or nothing. */
async function apply() {
  const job = ++generation;
  const target = want;
  if (!el && !target) return;
  if (!target || !unlocked) {
    if (el && !el.paused) {
      fadeTo(0, 0.3);
      setTimeout(() => job === generation && el?.pause(), 320);
    }
    return;
  }
  const p = player();
  if (loaded !== target.src) {
    if (!p.paused) {
      fadeTo(0, 0.3);
      await new Promise((r) => setTimeout(r, 320));
      if (job !== generation) return;
    }
    let url: string;
    try {
      url = await file(target.src);
    } catch {
      return;
    }
    if (job !== generation) return;
    p.src = url;
    loaded = target.src;
  }
  void ctx?.resume();
  if (p.paused) {
    try {
      await p.play();
    } catch {
      return;
    }
  }
  if (job === generation) fadeTo(target.level);
}

/**
 * Plays the court's track while the game is open, the music is on and the page is in view.
 * `quiet` lowers it, for the pause menu and the results.
 */
export function useCourtMusic(venue: SceneId, quiet: boolean) {
  const on = useMusic((s) => s.on);
  useEffect(() => {
    const go = () => {
      want = on && document.visibilityState === "visible" ? { src: TRACKS[venue].src, level: quiet ? DUCKED : LOUD } : null;
      void apply();
    };
    // Fetch the track ahead of the first tap, so it is ready to start; after a moment, since
    // the saved court is read just after the first render.
    const early = on ? setTimeout(() => file(TRACKS[venue].src).catch(() => {}), 400) : undefined;
    const tap = () => {
      unlock();
      go();
    };
    go();
    window.addEventListener("pointerdown", tap, { once: true });
    document.addEventListener("visibilitychange", go);
    return () => {
      clearTimeout(early);
      window.removeEventListener("pointerdown", tap);
      document.removeEventListener("visibilitychange", go);
    };
  }, [venue, quiet, on]);

  // Leaving the game stops the music.
  useEffect(
    () => () => {
      want = null;
      void apply();
    },
    [],
  );
}
