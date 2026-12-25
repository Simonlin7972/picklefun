/**
 * Recording mode, for the article clips: the page is opened with ?capture=1 by
 * scripts/capture.ts. It shows the court alone, with no panels or labels, and time stands
 * still until the script moves it on frame by frame, so every recording of a demonstration
 * comes out the same.
 */
export function isCapture(): boolean {
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).has("capture");
}

/** What to show: the parts of a clip (content/media.ts) that choose the demonstration. */
export type CaptureShot = {
  chapter: string;
  demo?: string;
  scene?: string;
  /** Which side the serve chapter serves from. */
  serveSide?: "right" | "left";
  /** How many rallies of a scoring game to play out before the one to record. */
  skip?: number;
};

/** What the recording script calls on the page, as window.__capture. */
export type CaptureApi = {
  /** True once the court is drawn and no location is still being built. */
  ready: () => boolean;
  /** Draws one frame at this time, in seconds since the page opened. */
  advance: (seconds: number) => void;
  /** Rewinds the demonstration and starts it playing. */
  restart: () => void;
  /** How long the demonstration runs, in seconds; 0 when there is none. */
  duration: () => number;
  /** Moves to another chapter, demonstration or location without reloading the page. */
  open: (shot: CaptureShot) => void;
  /** Lights up a part of the court, as pointing at it does; null puts it out. */
  highlight: (zone: string | null) => void;
  /**
   * Puts the camera at a position looking at a target, in court metres (x across, y up,
   * z along the court, the net at z = 0). Call it once the chapter's own camera flight is over.
   */
  view: (position: [number, number, number], target: [number, number, number], fov?: number) => void;
  /** Where start-up has got to, for the script to report when the court does not come up. */
  status: () => Record<string, unknown>;
};

declare global {
  interface Window {
    __capture?: CaptureApi;
  }
}
