import { create } from "zustand";

/**
 * Where the lesson goes on a screen: a sheet at the bottom of an upright phone, a column
 * beside the court on a phone held sideways, or the desktop's side panel.
 */
export type Layout = "sheet" | "side" | "desk";

/** A landscape screen no taller than this is a phone on its side. */
const SIDE_MAX_HEIGHT = 500;
const DESK_MIN_WIDTH = 768;

/** The layout for a screen of this size. Keep in step with the `md` and `side` variants in globals.css. */
export const layoutOf = (width: number, height: number): Layout =>
  width > height && height <= SIDE_MAX_HEIGHT ? "side" : width >= DESK_MIN_WIDTH ? "desk" : "sheet";

/**
 * How far the lesson sheet is pulled up on a phone: just the controls and the current
 * line ("peek"), the whole lesson over half the screen, or nearly the full screen.
 * Only the "sheet" layout uses this.
 */
export type Sheet = "peek" | "half" | "full";

export const SHEETS: Sheet[] = ["peek", "half", "full"];

type SheetState = {
  at: Sheet;
  /** The lesson's height on screen in pixels, so the camera can keep the court clear of a sheet. */
  height: number;
  /** How far the lesson reaches in from the left edge in pixels, to keep the court clear of a column. */
  right: number;
  set: (at: Sheet) => void;
};

export const useSheet = create<SheetState>((set) => ({
  at: "peek",
  height: 0,
  right: 0,
  set: (at) => set({ at }),
}));
