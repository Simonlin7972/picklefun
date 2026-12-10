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
  chapter: "serve" | "bounce" | "kitchen" | "strokes" | "position" | "cases";
  /** Which demonstration in the chapter, as in ?demo=. Leave out for the chapter's first. */
  demo?: string;
  /** The location the court is set in, as in ?scene=. Leave out for the park. */
  scene?: string;
  /** Seconds to stay on the last frame, so the end can be read before the clip loops. */
  hold?: number;
  /**
   * Where the camera stands and what it looks at, in court metres: x across the court,
   * y up, z along it, with the net at z = 0 and the near baseline at z = 6.7. Leave out
   * for the chapter's own view in the 3D course.
   */
  view?: { position: [number, number, number]; target: [number, number, number]; fov?: number };
};

/** From high off one side: the whole length of the court, with every arc and bounce side on. */
const SIDE_ON: Clip["view"] = { position: [13.5, 7.5, 1.2], target: [0, 0.2, 0.2], fov: 36 };

export const CLIPS: Clip[] = [
  // Two-bounce rule: the serve and the return both bounce, then volleys are allowed.
  { id: "two-bounce-legal", chapter: "bounce", demo: "legal", view: SIDE_ON },
  // Two-bounce rule: the receiver volleys the serve before it bounces.
  { id: "two-bounce-receiver-fault", chapter: "bounce", demo: "receiverFault", view: SIDE_ON },
  // Two-bounce rule: the serving side volleys the return before it bounces.
  { id: "two-bounce-fault", chapter: "bounce", demo: "fault", view: SIDE_ON },
];
