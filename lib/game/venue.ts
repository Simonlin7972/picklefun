import { SCENES, type SceneId } from "../scenes";
import type { Level, Mode } from "./practice";
import { pref } from "./prefs";

/** Where the game is played: one of the site's locations. Until one is picked, the location the site was showing. */
const venue = pref<SceneId>("picklefun.game.scene", Object.keys(SCENES) as SceneId[]);
export const pickVenue = venue.pick;
export const useVenue = venue.usePref;

/** How hard the opponent is. */
const level = pref<Level>("picklefun.game.level", ["easy", "normal", "hard"]);
export const pickLevel = level.pick;
export const useLevel = level.usePref;

/** Singles or doubles. */
const mode = pref<Mode>("picklefun.game.mode", ["singles", "doubles"]);
export const pickMode = mode.pick;
export const useMode = mode.usePref;

/** How long a match is: to 7 points or to 11. */
const matchTo = pref<"7" | "11">("picklefun.game.matchTo", ["7", "11"]);
export const pickMatchTo = matchTo.pick;
export const useMatchTo = matchTo.usePref;
