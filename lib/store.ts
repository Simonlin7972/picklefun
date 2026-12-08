import { create } from "zustand";
import { CASES } from "./cases";
import { KITCHEN_DEMOS } from "./kitchen";
import type { Demo, Rally } from "./rally";
import { newGame, rallyWon, type Game, type Team } from "./scoring";
import { buildServe, clampTarget, DEFAULT_TARGET, type ServeSide, type Target, type Verdict } from "./serve";
import type { SceneId } from "./scenes";
import { buildTwoBounce, type Variant } from "./twoBounce";
import type { Lang, ZoneId } from "./zones";

export type ChapterId = "tour" | "serve" | "bounce" | "kitchen" | "score" | "cases" | "glossary";

/**
 * Playback time in seconds. It changes every frame, so it lives outside the store:
 * the scene reads it in its render loop without re-rendering React.
 */
export const clock = { t: 0 };

/** Slow motion plays at this fraction of real speed. */
export const SLOW = 0.35;

type AppState = {
  lang: Lang;
  showDims: boolean;
  chapter: ChapterId;
  /** The location the court is set in. */
  scene: SceneId;

  // Chapter 1: court tour
  selected: ZoneId | null;
  hovered: ZoneId | null;

  // Chapter 2: serve
  serveSide: ServeSide;
  serveTarget: Target;
  verdict: Verdict | null;

  // Chapter 3: two-bounce rule
  variant: Variant;

  // Chapter 4: kitchen rules, and chapter 6: common situations
  kitchenId: string;
  caseId: string;

  // Chapter 5: scoring
  game: Game;
  /** Earlier states of the game, newest last, for undo. */
  gameHistory: Game[];

  // Playback of the current rally
  rally: Rally | null;
  playing: boolean;
  slow: boolean;
  step: number;
  /** Playback pauses when the clock reaches this time; null plays to the end. */
  stopAt: number | null;

  setLang: (lang: Lang) => void;
  toggleDims: () => void;
  setScene: (scene: SceneId) => void;
  setChapter: (chapter: ChapterId) => void;
  select: (id: ZoneId | null) => void;
  hover: (id: ZoneId | null) => void;
  setServeSide: (side: ServeSide) => void;
  /** Moves the landing point. `play` false shows the aim line only, as while dragging. */
  aimServe: (target: Target, play: boolean) => void;
  setVariant: (variant: Variant) => void;
  setKitchen: (id: string) => void;
  setCase: (id: string) => void;
  scoreRally: (winner: Team) => void;
  undoRally: () => void;
  resetGame: () => void;
  play: () => void;
  pause: () => void;
  restart: () => void;
  playStep: (index: number) => void;
  toggleSlow: () => void;
  setStep: (index: number) => void;
};

/** State for a freshly loaded rally, rewound to the start. */
function load(rally: Rally | null, playing: boolean) {
  clock.t = 0;
  return { rally, playing: rally ? playing : false, step: 0, stopAt: null };
}

const buildDemo = (demos: Demo[], id: string): Rally => (demos.find((d) => d.id === id) ?? demos[0]).build();

export const useApp = create<AppState>((set, get) => ({
  lang: "zh",
  showDims: false,
  chapter: "tour",
  scene: "park",
  selected: null,
  hovered: null,
  serveSide: "right",
  serveTarget: DEFAULT_TARGET.right,
  verdict: null,
  variant: "legal",
  kitchenId: KITCHEN_DEMOS[0].id,
  caseId: CASES[0].id,
  game: newGame(),
  gameHistory: [],
  rally: null,
  playing: false,
  slow: false,
  step: 0,
  stopAt: null,

  setLang: (lang) => set({ lang }),
  toggleDims: () => set((s) => ({ showDims: !s.showDims })),
  // Deselecting the zone lets the camera fly to the new location's establishing shot.
  setScene: (scene) => set({ scene, selected: null }),

  setChapter: (chapter) => {
    const s = get();
    const base = { chapter, selected: null, hovered: null };
    if (chapter === "serve") {
      const { rally, verdict } = buildServe(s.serveSide, s.serveTarget);
      set({ ...base, verdict, ...load(rally, true) });
    } else if (chapter === "bounce") {
      set({ ...base, ...load(buildTwoBounce(s.variant), true) });
    } else if (chapter === "kitchen") {
      set({ ...base, ...load(buildDemo(KITCHEN_DEMOS, s.kitchenId), true) });
    } else if (chapter === "cases") {
      set({ ...base, ...load(buildDemo(CASES, s.caseId), true) });
    } else {
      set({ ...base, ...load(null, false) });
    }
  },

  select: (id) => set((s) => ({ selected: s.selected === id ? null : id })),
  hover: (id) => set({ hovered: id }),

  setServeSide: (serveSide) => {
    const serveTarget = DEFAULT_TARGET[serveSide];
    const { rally, verdict } = buildServe(serveSide, serveTarget);
    set({ serveSide, serveTarget, verdict, ...load(rally, true) });
  },

  aimServe: (target, play) => {
    const serveTarget = clampTarget(target);
    const { rally, verdict } = buildServe(get().serveSide, serveTarget);
    set({ serveTarget, verdict, ...load(rally, play) });
  },

  setVariant: (variant) => set({ variant, ...load(buildTwoBounce(variant), true) }),
  setKitchen: (kitchenId) => set({ kitchenId, ...load(buildDemo(KITCHEN_DEMOS, kitchenId), true) }),
  setCase: (caseId) => set({ caseId, ...load(buildDemo(CASES, caseId), true) }),

  scoreRally: (winner) =>
    set((s) => (s.game.winner ? s : { game: rallyWon(s.game, winner), gameHistory: [...s.gameHistory, s.game] })),
  undoRally: () =>
    set((s) => (s.gameHistory.length ? { game: s.gameHistory[s.gameHistory.length - 1], gameHistory: s.gameHistory.slice(0, -1) } : s)),
  resetGame: () => set({ game: newGame(), gameHistory: [] }),

  play: () => {
    const { rally } = get();
    if (!rally) return;
    if (clock.t >= rally.duration - 0.01) clock.t = 0;
    set({ playing: true, stopAt: null });
  },
  pause: () => set({ playing: false }),
  restart: () => {
    clock.t = 0;
    set({ playing: get().rally !== null, stopAt: null, step: 0 });
  },

  playStep: (index) => {
    const { rally } = get();
    if (!rally) return;
    const i = Math.min(Math.max(index, 0), rally.steps.length - 1);
    const step = rally.steps[i];
    clock.t = step.t0;
    // Stop a hair before the next step begins, so this step stays the current one.
    set({ playing: true, step: i, stopAt: step.t1 - 0.001 });
  },

  toggleSlow: () => set((s) => ({ slow: !s.slow })),
  setStep: (step) => set({ step }),
}));
