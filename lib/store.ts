import { create } from "zustand";
import { CASES } from "./cases";
import { KITCHEN_DEMOS } from "./kitchen";
import { POSITION_DEMOS } from "./position";
import { STROKE_DEMOS } from "./strokes";
import type { Demo, Rally } from "./rally";
import { buildMatchRally, type MatchRally, type RallyPlan } from "./match";
import { SCENARIO_BY_ID, SCENARIOS } from "./matchScenarios";
import { asQuestion, callChoices, newRound, QUESTION_BY_ID, randomGame, type Call, type Judgement, type QuizMode } from "./quiz";
import { newGame, rallyWon, type Game, type Team } from "./scoring";
import { buildServe, clampTarget, DEFAULT_TARGET, type ServeSide, type Target, type Verdict } from "./serve";
import type { SceneId } from "./scenes";
import { buildTwoBounce, type Variant } from "./twoBounce";
import type { Lang, ZoneId } from "./zones";

/** "sim" plays a scenario by itself; "manual" lets the visitor decide who wins each rally. */
export type ScoreMode = "sim" | "manual";
/** Waiting for the next serve, playing a rally, or showing what the last rally changed. */
export type MatchPhase = "ready" | "playing" | "result";
export type MatchLogEntry = { winner: Team; ending: MatchRally["ending"]; after: Game };

export type ChapterId = "tour" | "serve" | "bounce" | "kitchen" | "strokes" | "position" | "score" | "cases" | "quiz";

/** A round of judging questions: their ids, which one is up, the answer given to it, and how many were right. */
export type JudgeRound = { round: string[]; index: number; picked: Judgement | null; right: number };

/** The score-calling question in play, and the tally so far. */
export type CallQuestion = {
  /** The game as the rally starts. */
  before: Game;
  /** Who wins the rally that is about to be played. */
  winner: Team;
  options: Call[];
  correct: number;
  /** The option chosen, once answered. */
  picked: number | null;
  asked: number;
  right: number;
};

/**
 * Playback time in seconds. It changes every frame, so it lives outside the store:
 * the scene reads it in its render loop without re-rendering React.
 */
export const clock = { t: 0 };

/** Slow motion plays at this fraction of real speed. */
export const SLOW = 0.35;

export type AppState = {
  lang: Lang;
  showDims: boolean;
  /** Whether the lesson panel is unfolded; folding it away leaves the court in full view. */
  panelOpen: boolean;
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
  positionId: string;
  strokeId: string;
  caseId: string;

  // Chapter 5: scoring
  scoreMode: ScoreMode;
  scenarioId: string;
  game: Game;
  /** Earlier states of the game, newest last, for undo. */
  gameHistory: Game[];
  /** The rally being played, or the last one played. */
  matchRally: MatchRally | null;
  matchPhase: MatchPhase;
  /** True once the current rally has been decided, so its outcome can be marked. */
  rallyEnded: boolean;
  /** Every rally played in this game, oldest first. */
  matchLog: MatchLogEntry[];

  // Chapter 8: practice
  quizMode: QuizMode;
  judge: JudgeRound;
  call: CallQuestion | null;

  // Playback of the current rally
  rally: Rally | null;
  playing: boolean;
  slow: boolean;
  step: number;
  /** Playback pauses when the clock reaches this time; null plays to the end. */
  stopAt: number | null;

  setLang: (lang: Lang) => void;
  toggleDims: () => void;
  togglePanel: () => void;
  setScene: (scene: SceneId) => void;
  setChapter: (chapter: ChapterId) => void;
  select: (id: ZoneId | null) => void;
  hover: (id: ZoneId | null) => void;
  setServeSide: (side: ServeSide) => void;
  /** Moves the landing point. `play` false shows the aim line only, as while dragging. */
  aimServe: (target: Target, play: boolean) => void;
  setVariant: (variant: Variant) => void;
  setKitchen: (id: string) => void;
  setPosition: (id: string) => void;
  setStroke: (id: string) => void;
  setCase: (id: string) => void;
  setScoreMode: (mode: ScoreMode) => void;
  setScenario: (id: string) => void;
  restartMatch: () => void;
  /** Plays the next rally. In manual mode `winner` says who wins it. */
  startRally: (winner?: Team) => void;
  markRallyEnded: () => void;
  finishRally: () => void;
  /** Jumps to the end of the rally in play, or straight to the next one. */
  skipRally: () => void;
  toggleMatchPlay: () => void;
  undoRally: () => void;
  setQuizMode: (mode: QuizMode) => void;
  newJudgeRound: () => void;
  answerJudge: (answer: Judgement) => void;
  nextJudge: () => void;
  /** Plays the rally of the score-calling question. */
  playCallRally: () => void;
  answerCall: (option: number) => void;
  nextCall: () => void;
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

/** Whether the scenario has another rally to play. */
export function canContinue(s: Pick<AppState, "scoreMode" | "scenarioId" | "game" | "matchLog">): boolean {
  if (s.game.winner) return false;
  const rallies = SCENARIO_BY_ID[s.scenarioId].rallies;
  return s.scoreMode === "manual" || !rallies || s.matchLog.length < rallies.length;
}

/** Seeds for rallies that are not part of a fixed scenario, so each one differs. */
let freeSeed = 1000;

/** A fresh game for the chosen mode and scenario. A scenario starts playing by itself. */
function matchStart(mode: ScoreMode, scenarioId: string) {
  clock.t = 0;
  return {
    scoreMode: mode,
    scenarioId,
    game: mode === "sim" ? SCENARIO_BY_ID[scenarioId].start() : newGame(),
    gameHistory: [],
    matchRally: null,
    matchPhase: "ready" as const,
    rallyEnded: false,
    matchLog: [],
    playing: mode === "sim",
    stopAt: null,
  };
}

const buildDemo = (demos: Demo[], id: string): Rally => (demos.find((d) => d.id === id) ?? demos[0]).build();

/**
 * Shows the judging question that is up: as a question, which plays without giving the
 * answer away, or once answered as the full demonstration in slow motion. A finished round shows nothing.
 */
function judgeShow(judge: JudgeRound) {
  const id = judge.round[judge.index];
  if (!id) return { judge, slow: false, ...load(null, false) };
  const rally = QUESTION_BY_ID[id].build();
  const answered = judge.picked !== null;
  return { judge, slow: answered, ...load(answered ? rally : asQuestion(rally), true) };
}

const judgeFresh = () => judgeShow({ round: newRound(), index: 0, picked: null, right: 0 });

/** A new score-calling question: a game partway through, waiting for its next rally. */
function callStart(prev: CallQuestion | null) {
  const before = randomGame();
  const winner: Team = Math.random() < 0.5 ? "A" : "B";
  const { options, correct } = callChoices(before, rallyWon(before, winner));
  return {
    ...load(null, false),
    slow: false,
    game: before,
    gameHistory: [],
    matchLog: [],
    matchRally: null,
    matchPhase: "ready" as const,
    rallyEnded: false,
    call: { before, winner, options, correct, picked: null, asked: prev?.asked ?? 0, right: prev?.right ?? 0 },
  };
}

export const useApp = create<AppState>((set, get) => ({
  lang: "zh",
  showDims: false,
  panelOpen: true,
  chapter: "tour",
  scene: "park",
  selected: null,
  hovered: null,
  serveSide: "right",
  serveTarget: DEFAULT_TARGET.right,
  verdict: null,
  variant: "legal",
  kitchenId: KITCHEN_DEMOS[0].id,
  positionId: POSITION_DEMOS[0].id,
  strokeId: STROKE_DEMOS[0].id,
  caseId: CASES[0].id,
  ...matchStart("sim", SCENARIOS[0].id),
  quizMode: "judge",
  judge: { round: [], index: 0, picked: null, right: 0 },
  call: null,
  rally: null,
  playing: false,
  slow: false,
  step: 0,
  stopAt: null,

  setLang: (lang) => set({ lang }),
  toggleDims: () => set((s) => ({ showDims: !s.showDims })),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  // Deselecting the zone lets the camera fly to the new location's establishing shot.
  setScene: (scene) => set({ scene, selected: null }),

  setChapter: (chapter) => {
    const s = get();
    // Practice answers and strokes play in slow motion; the other lessons start at full speed again.
    const slowBefore = s.chapter === "quiz" || s.chapter === "strokes";
    const base = { chapter, selected: null, hovered: null, ...(slowBefore ? { slow: false } : {}) };
    if (chapter === "serve") {
      const { rally, verdict } = buildServe(s.serveSide, s.serveTarget);
      set({ ...base, verdict, ...load(rally, true) });
    } else if (chapter === "bounce") {
      set({ ...base, ...load(buildTwoBounce(s.variant), true) });
    } else if (chapter === "kitchen") {
      set({ ...base, ...load(buildDemo(KITCHEN_DEMOS, s.kitchenId), true) });
    } else if (chapter === "strokes") {
      // A stroke is over in a blink, so this chapter opens in slow motion.
      set({ ...base, slow: true, ...load(buildDemo(STROKE_DEMOS, s.strokeId), true) });
    } else if (chapter === "position") {
      set({ ...base, ...load(buildDemo(POSITION_DEMOS, s.positionId), true) });
    } else if (chapter === "score") {
      set({ ...base, ...load(null, false), ...matchStart(s.scoreMode, s.scenarioId) });
    } else if (chapter === "cases") {
      set({ ...base, ...load(buildDemo(CASES, s.caseId), true) });
    } else if (chapter === "quiz") {
      // Come back to the round where it was left; start one if there is none to come back to.
      const judge = s.judge.index < s.judge.round.length ? judgeShow(s.judge) : judgeFresh();
      set({ ...base, ...(s.quizMode === "judge" ? judge : callStart(s.call)) });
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
  setStroke: (strokeId) => set({ strokeId, ...load(buildDemo(STROKE_DEMOS, strokeId), true) }),
  setPosition: (positionId) => set({ positionId, ...load(buildDemo(POSITION_DEMOS, positionId), true) }),
  setCase: (caseId) => set({ caseId, ...load(buildDemo(CASES, caseId), true) }),

  setScoreMode: (mode) => set(matchStart(mode, get().scenarioId)),
  setScenario: (id) => set(matchStart("sim", id)),
  restartMatch: () => set(matchStart(get().scoreMode, get().scenarioId)),

  startRally: (winner) => {
    const s = get();
    if (s.matchPhase === "playing" || !canContinue(s)) return;
    const scenario = SCENARIO_BY_ID[s.scenarioId];
    let plan: RallyPlan;
    let seed: number;
    if (s.scoreMode === "manual") {
      if (!winner) return;
      plan = { winner };
      seed = freeSeed++;
    } else if (scenario.rallies) {
      plan = scenario.rallies[s.matchLog.length];
      // A scenario replays the same rallies every time it is watched.
      seed = SCENARIOS.indexOf(scenario) * 100 + s.matchLog.length + 1;
    } else {
      plan = { winner: Math.random() < 0.5 ? "A" : "B" };
      seed = freeSeed++;
    }
    clock.t = 0;
    set({ matchRally: buildMatchRally(s.game, plan, seed), matchPhase: "playing", rallyEnded: false, playing: true });
  },

  markRallyEnded: () => set({ rallyEnded: true }),

  finishRally: () => {
    const s = get();
    const rally = s.matchRally;
    if (!rally || s.matchPhase !== "playing") return;
    const after = rallyWon(s.game, rally.winner);
    set({
      game: after,
      gameHistory: [...s.gameHistory, s.game],
      matchLog: [...s.matchLog, { winner: rally.winner, ending: rally.ending, after }],
      matchPhase: "result",
      rallyEnded: true,
      // A scenario keeps going on its own; in manual mode, and in practice, the next click decides.
      playing: s.chapter !== "quiz" && s.scoreMode === "sim" && s.playing,
    });
  },

  skipRally: () => {
    const s = get();
    if (s.matchPhase === "playing" && s.matchRally) clock.t = s.matchRally.duration;
    else if (s.scoreMode === "sim") s.startRally();
  },

  toggleMatchPlay: () =>
    set((s) =>
      // A finished scenario plays again from the start.
      !canContinue(s) && s.matchPhase !== "playing" ? matchStart(s.scoreMode, s.scenarioId) : { playing: !s.playing },
    ),

  undoRally: () => {
    const s = get();
    if (s.matchPhase === "playing" || s.gameHistory.length === 0) return;
    set({
      game: s.gameHistory[s.gameHistory.length - 1],
      gameHistory: s.gameHistory.slice(0, -1),
      matchLog: s.matchLog.slice(0, -1),
      matchRally: null,
      matchPhase: "ready",
      rallyEnded: false,
    });
  },

  setQuizMode: (quizMode) => {
    const s = get();
    if (quizMode === s.quizMode) return;
    const judge = s.judge.index < s.judge.round.length ? judgeShow(s.judge) : judgeFresh();
    set({ quizMode, ...(quizMode === "judge" ? judge : callStart(s.call)) });
  },

  newJudgeRound: () => set(judgeFresh()),

  answerJudge: (answer) => {
    const { judge } = get();
    const id = judge.round[judge.index];
    if (!id || judge.picked !== null) return;
    const right = judge.right + (QUESTION_BY_ID[id].answer === answer ? 1 : 0);
    set(judgeShow({ ...judge, picked: answer, right }));
  },

  nextJudge: () => {
    const { judge } = get();
    set(judgeShow({ ...judge, index: judge.index + 1, picked: null }));
  },

  playCallRally: () => {
    const s = get();
    if (!s.call || s.matchPhase !== "ready") return;
    clock.t = 0;
    set({ matchRally: buildMatchRally(s.game, { winner: s.call.winner }, freeSeed++), matchPhase: "playing", rallyEnded: false, playing: true });
  },

  answerCall: (option) => {
    const { call, matchPhase } = get();
    if (!call || call.picked !== null || matchPhase !== "result") return;
    set({ call: { ...call, picked: option, asked: call.asked + 1, right: call.right + (option === call.correct ? 1 : 0) } });
  },

  nextCall: () => set(callStart(get().call)),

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
