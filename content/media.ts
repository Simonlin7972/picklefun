import type { ZoneId } from "../lib/zones";

/**
 * The clips the articles show, recorded from the 3D court by scripts/capture.ts.
 * Each one becomes public/learn/media/<id>.mp4 and .jpg (the still shown before
 * it plays). Clips carry no words: what they show is written under them in
 * the article, in each language, so one recording serves every language.
 */
export type Clip = {
  /** The file name, and how an article names the clip. */
  id: string;
  /** The chapter of the 3D course the demonstration is in. */
  chapter: "tour" | "serve" | "bounce" | "kitchen" | "strokes" | "position" | "score" | "cases";
  /** Which demonstration in the chapter, as in ?demo=. Leave out for the chapter's first. */
  demo?: string;
  /** Which side the serve chapter serves from; the right unless it says otherwise. */
  serveSide?: "right" | "left";
  /** Scoring clips record one rally of a scenario: how many come before it. */
  skip?: number;
  /** Court tour clips have nothing to play: the parts of the court to light up instead, in turn. */
  zones?: ZoneId[];
  /** The location the court is set in, as in ?scene=. Leave out for the park. */
  scene?: string;
  /** Seconds to stay on the last frame, so the end can be read before the clip loops. */
  hold?: number;
  /**
   * Where the camera stands and what it looks at, in court metres: x across the court,
   * y up, z along it, with the net at z = 0 and the near baseline at z = 6.7. Leave out
   * for the chapter's own view in the 3D course. The strokes chapter follows the player, so
   * a view has no effect there.
   */
  view?: { position: [number, number, number]; target: [number, number, number]; fov?: number };
};

/** From above and behind the near baseline: both halves, left and right as the near players see them. */
const BEHIND: Clip["view"] = { position: [0, 10.5, 13.5], target: [0, 0, 0.6], fov: 38 };

/** From high off one side: the whole length of the court, with every arc and bounce side on. */
const SIDE_ON: Clip["view"] = { position: [13.5, 7.5, 1.2], target: [0, 0.2, 0.2], fov: 36 };

export const CLIPS: Clip[] = [
  // Two-bounce rule: the serve and the return both bounce, then volleys are allowed.
  { id: "two-bounce-legal", chapter: "bounce", demo: "legal", view: SIDE_ON },
  // Two-bounce rule: the receiver volleys the serve before it bounces.
  { id: "two-bounce-receiver-fault", chapter: "bounce", demo: "receiverFault", view: SIDE_ON },
  // Two-bounce rule: the serving side volleys the return before it bounces.
  { id: "two-bounce-fault", chapter: "bounce", demo: "fault", view: SIDE_ON },

  // Serve rules: where a serve may land, from the right-hand court.
  { id: "serve-in", chapter: "serve", demo: "in", view: SIDE_ON },
  { id: "serve-kitchen", chapter: "serve", demo: "kitchen", view: SIDE_ON },
  { id: "serve-kitchen-line", chapter: "serve", demo: "kitchenLine", view: SIDE_ON },
  { id: "serve-baseline", chapter: "serve", demo: "line", view: SIDE_ON },
  { id: "serve-wrong-court", chapter: "serve", demo: "wrongCourt", view: SIDE_ON },

  // Kitchen rule: where the feet are when the ball is volleyed.
  { id: "kitchen-behind", chapter: "kitchen", demo: "behind", view: SIDE_ON },
  { id: "kitchen-inside", chapter: "kitchen", demo: "inside", view: SIDE_ON },
  { id: "kitchen-momentum", chapter: "kitchen", demo: "momentum", view: SIDE_ON },
  { id: "kitchen-bounced", chapter: "kitchen", demo: "bounced", view: SIDE_ON },

  // Faults: a ball on the line is in; a ball that bounces twice is lost.
  { id: "fault-on-the-line", chapter: "cases", demo: "line", view: SIDE_ON },
  { id: "fault-double-bounce", chapter: "cases", demo: "double", view: SIDE_ON },
  // Faults: a ball that is going out is left alone; serves that go long or into the net.
  { id: "fault-let-it-go", chapter: "cases", demo: "letItGo", view: SIDE_ON },
  { id: "serve-out", chapter: "serve", demo: "out", view: SIDE_ON },
  { id: "serve-net", chapter: "serve", demo: "net", view: SIDE_ON },

  // Scoring: what each kind of rally changes. They hold on the players walking to their new places.
  { id: "score-point", chapter: "score", demo: "opening", hold: 2.8, view: BEHIND },
  { id: "score-second-server", chapter: "score", demo: "servers", skip: 4, hold: 2.8, view: BEHIND },
  { id: "score-side-out", chapter: "score", demo: "opening", skip: 2, hold: 2.8, view: BEHIND },

  // Singles: an odd score is served from the left.
  { id: "serve-in-left", chapter: "serve", demo: "in", serveSide: "left", view: SIDE_ON },

  // The court: the kitchen, the two service courts, then the baseline and sidelines.
  { id: "court-zones", chapter: "tour", zones: ["kitchen", "rightService", "leftService", "baseline", "sideline"], view: BEHIND },

  // Strokes, from behind the player's shoulder.
  { id: "stroke-dink", chapter: "strokes", demo: "dink" },
  { id: "stroke-drive", chapter: "strokes", demo: "drive" },
  { id: "stroke-drop", chapter: "strokes", demo: "drop" },
  { id: "stroke-lob", chapter: "strokes", demo: "lob" },
  { id: "stroke-smash", chapter: "strokes", demo: "smash" },

  // The third shot and the net game in doubles.
  { id: "third-shot-drop", chapter: "cases", demo: "thirdDrop", view: SIDE_ON },
  { id: "dink-rally", chapter: "cases", demo: "dink", view: SIDE_ON },
  { id: "position-correct", chapter: "position", demo: "correct", view: SIDE_ON },
  { id: "position-rush", chapter: "position", demo: "rush", view: SIDE_ON },
  { id: "position-stay-back", chapter: "position", demo: "stayBack", view: SIDE_ON },
];
