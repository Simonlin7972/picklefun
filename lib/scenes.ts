import type { Bilingual, CameraView } from "./zones";

export type SceneId = "park" | "tokyo" | "sydney" | "taipei" | "fuji";

export type SceneConfig = {
  id: SceneId;
  name: Bilingual;
  /** Direction to the sun. Only the direction matters, not the length. */
  sun: [number, number, number];
  /** Where the sky is drawn as if the sun were, when that differs from the light. Lower gives a dusk sky. */
  skySun?: [number, number, number];
  sky: { turbidity: number; rayleigh: number; mieCoefficient: number; mieDirectionalG: number };
  fog: { color: string; near: number; far: number };
  light: { intensity: number; color: string };
  /** Strength of the sky's fill light. */
  env: number;
  /** Colour of the land around the court, or null when the scene supplies its own ground. */
  ground: string | null;
  /** The establishing shot that frames the court with the landmark behind it. */
  view: CameraView | null;
  viewPortrait: CameraView | null;
};

/**
 * Every landmark sits along this horizontal direction from the court, so one
 * establishing shot frames all of them. It points away from the scenic camera.
 */
export const LANDMARK_DIR: [number, number] = [-0.385, -0.923];

/** A point `distance` metres from the court toward the landmarks, shifted `right` metres sideways. */
export function toward(distance: number, right = 0): [number, number, number] {
  const [dx, dz] = LANDMARK_DIR;
  // The camera's right-hand direction when it looks along LANDMARK_DIR.
  return [dx * distance - dz * right, 0, dz * distance + dx * right];
}

const SCENIC: CameraView = { position: [7.5, 4.2, 18], target: [0, 3, 0] };
const SCENIC_PORTRAIT: CameraView = { position: [9.6, 5.5, 23], target: [0, 4.5, 0] };

export const SCENES: Record<SceneId, SceneConfig> = {
  park: {
    id: "park",
    name: { zh: "公園球場", en: "Park court" },
    sun: [14, 22, 9],
    sky: { turbidity: 5, rayleigh: 0.9, mieCoefficient: 0.004, mieDirectionalG: 0.8 },
    fog: { color: "#cddfee", near: 50, far: 380 },
    light: { intensity: 3.6, color: "#fff3df" },
    env: 0.32,
    ground: "#6b8a52",
    view: null,
    viewPortrait: null,
  },
  tokyo: {
    id: "tokyo",
    name: { zh: "東京鐵塔", en: "Tokyo Tower" },
    // Dusk: the sun sets to the left of the tower, so the sky behind it glows.
    sun: [-84, 40, -53],
    // The sky is painted with the sun almost set, while the light stays high enough to read the court.
    skySun: [-84, 5, -53],
    sky: { turbidity: 10, rayleigh: 3, mieCoefficient: 0.005, mieDirectionalG: 0.8 },
    fog: { color: "#e2bca4", near: 150, far: 9000 },
    light: { intensity: 4.4, color: "#ffc592" },
    env: 0.9,
    ground: "#5f7052",
    view: SCENIC,
    viewPortrait: SCENIC_PORTRAIT,
  },
  sydney: {
    id: "sydney",
    name: { zh: "雪梨歌劇院", en: "Sydney Opera House" },
    sun: [50, 80, 40],
    sky: { turbidity: 2.5, rayleigh: 0.7, mieCoefficient: 0.004, mieDirectionalG: 0.8 },
    fog: { color: "#cfe3f2", near: 300, far: 12000 },
    light: { intensity: 3.9, color: "#fff8ec" },
    env: 0.38,
    ground: null,
    view: SCENIC,
    viewPortrait: SCENIC_PORTRAIT,
  },
  taipei: {
    id: "taipei",
    name: { zh: "台北 101", en: "Taipei 101" },
    sun: [92, 70, 38],
    sky: { turbidity: 9, rayleigh: 1.2, mieCoefficient: 0.005, mieDirectionalG: 0.8 },
    fog: { color: "#d5dde0", near: 200, far: 9000 },
    light: { intensity: 3.3, color: "#fff0dc" },
    env: 0.35,
    ground: "#6b8a52",
    view: SCENIC,
    viewPortrait: SCENIC_PORTRAIT,
  },
  fuji: {
    id: "fuji",
    name: { zh: "富士山", en: "Mount Fuji" },
    sun: [60, 55, 50],
    sky: { turbidity: 1.8, rayleigh: 0.9, mieCoefficient: 0.004, mieDirectionalG: 0.8 },
    fog: { color: "#d3e2f0", near: 400, far: 30000 },
    light: { intensity: 3.6, color: "#fff6e6" },
    env: 0.34,
    ground: "#5f8250",
    view: SCENIC,
    viewPortrait: SCENIC_PORTRAIT,
  },
};

export const SCENE_LIST = Object.values(SCENES);
