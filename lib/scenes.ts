import type { Bilingual, CameraView } from "./zones";

export type SceneId = "park" | "tokyo" | "sydney" | "taipei" | "fuji";

type Vec3 = [number, number, number];

export type SkyConfig =
  | {
      /** The physical sky shader, for plain daylight. */
      kind: "physical";
      turbidity: number;
      rayleigh: number;
      mieCoefficient: number;
      mieDirectionalG: number;
    }
  | {
      /** A painted sky: three colours from the horizon up, plus a glow around one direction. */
      kind: "gradient";
      top: string;
      mid: string;
      horizon: string;
      /** How far up the sky the middle colour sits, from 0 (horizon) to 1 (straight up). */
      midAt: number;
      /** `disc`: the sun itself drawn at the glow's centre, as its angular radius in radians. */
      glow?: { dir: Vec3; color: string; tightness: number; strength: number; disc?: number };
      /** Brightness of the stars, or 0 for none. */
      stars?: number;
    };

export type FenceKind = "chainlink" | "mesh" | "wood" | "none";

/**
 * How the finished frame is developed, like a photographer's look for the location.
 * Applied after the scene is drawn: ambient occlusion, glow, tone mapping and a colour grade.
 */
export type PostConfig = {
  /** Overall brightness before tone mapping (three.js's ACES curve). 1 leaves it as lit. */
  exposure: number;
  /** Darkening where surfaces meet, in metres of reach and strength. */
  ao: { radius: number; intensity: number };
  /** Glow around bright lights, for scenes after dark. */
  bloom: { intensity: number; threshold: number; radius: number } | null;
  grade: {
    /** Contrast around mid grey: 0 leaves it, positive deepens it. */
    contrast: number;
    /** 1 leaves colour as is; above 1 is richer. */
    saturation: number;
    /** Tints for the dark and bright parts of the frame, as in split toning. */
    shadows: string;
    highlights: string;
    /** How strongly the tints show, from 0 to 1. */
    tint: number;
  };
  /** Darkening toward the frame's corners, from 0 to 1. */
  vignette: number;
};

/** How the court itself is painted and fenced, so it belongs to its location. */
export type CourtTheme = {
  surround: string;
  court: string;
  kitchen: string;
  line: string;
  /** Lower is glossier. */
  roughness: number;
  /** A rain-wet surface that mirrors the lights around it. */
  wet: boolean;
  fence: FenceKind;
  fenceColor: string;
  /** Height of a wire fence in metres. Three metres when not given. */
  fenceHeight?: number;
  /** A dark windscreen on the lower part of the fence. */
  screen: boolean;
};

export type SceneConfig = {
  id: SceneId;
  name: Bilingual;
  /** Direction to the key light: the sun, or the floodlights at night. Only the direction matters. */
  sun: Vec3;
  sky: SkyConfig;
  fog: { color: string; near: number; far: number };
  light: { intensity: number; color: string };
  /** Soft fill from the sky above and the ground below. */
  fill: { sky: string; ground: string; intensity: number } | null;
  /** Strength of the sky's reflected light. */
  env: number;
  /**
   * A photographed panorama that lights the scene and shows in its reflections on the better
   * tiers, in place of the painted sky. Its sun is clipped out (the key light is the sun), and
   * `sunU` says where across the panorama it was, from 0 to 1, so it can be turned to match `sun`.
   * The file is public/assets/<id>/env.hdr.
   */
  hdri: { intensity: number; sunU: number };
  /** Half the width of the area that casts shadows, in metres. */
  shadow: number;
  post: PostConfig;
  /** Colour of the land around the court, or null when the scene supplies its own ground. */
  ground: string | null;
  court: CourtTheme;
  /** The establishing shot that frames the court with the landmark over it. */
  view: CameraView | null;
  viewPortrait: CameraView | null;
};

// The riverside courts in the Erchong floodway: royal blue with a paler kitchen, on green, inside a low galvanised fence.
const PARK_COURT: CourtTheme = {
  surround: "#2f7d55",
  court: "#2358c2",
  kitchen: "#56a9ea",
  line: "#f6f7f4",
  roughness: 0.88,
  wet: false,
  fence: "chainlink",
  fenceColor: "#aeb4ba",
  fenceHeight: 1.25,
  screen: false,
};

export const SCENES: Record<SceneId, SceneConfig> = {
  park: {
    id: "park",
    name: { zh: "新北大都會公園", en: "New Taipei Metropolitan Park", ja: "新北大都会公園", vi: "Công viên Đại đô hội Tân Bắc", es: "Parque Metropolitano de Nuevo Taipéi", ko: "신베이 메트로폴리탄 공원" },
    // A clear afternoon: the sun is high behind the camera's right shoulder.
    sun: [16, 24, 12],
    sky: {
      kind: "gradient",
      // A deep blue overhead paling to a hazy white along the horizon, where the city's air lies.
      top: "#1c58b4",
      mid: "#5e9ce0",
      horizon: "#d6e5f1",
      midAt: 0.3,
      glow: { dir: [0.51, 0.77, 0.38], color: "#fff3d2", tightness: 90, strength: 0.5 },
    },
    // Thick enough that the far side of the town fades out, so the rows of buildings read apart.
    fog: { color: "#d3e2ee", near: 350, far: 9000 },
    light: { intensity: 3.6, color: "#fff3df" },
    fill: null,
    env: 0.34,
    // Noon Grass by Greg Zaal, from Poly Haven (CC0).
    hdri: { intensity: 0.5, sunU: 0.309 },
    shadow: 24,
    post: {
      exposure: 1,
      ao: { radius: 2.4, intensity: 4.9 },
      bloom: null,
      grade: { contrast: 0.05, saturation: 1.04, shadows: "#2b3f63", highlights: "#ffe6c2", tint: 0.22 },
      vignette: 0.22,
    },
    ground: null,
    court: PARK_COURT,
    view: { position: [3.2, 2.3, 14.6], target: [0.85, 3.6, 3.45], fov: 54 },
    viewPortrait: { position: [2.4, 2.4, 16], target: [0.2, 4.6, 4], fov: 70 },
  },
  tokyo: {
    id: "tokyo",
    name: { zh: "東京鐵塔", en: "Tokyo Tower", ja: "東京タワー", vi: "Tháp Tokyo", es: "Torre de Tokio", ko: "도쿄 타워" },
    // Night: the key light is the court's own floodlights.
    sun: [7, 15, 9],
    sky: {
      kind: "gradient",
      top: "#04081a",
      mid: "#0b1638",
      horizon: "#28315a",
      midAt: 0.32,
      glow: { dir: [-0.35, 0.1, -0.93], color: "#6a3018", tightness: 6, strength: 0.22 },
      stars: 0.55,
    },
    fog: { color: "#0d1430", near: 150, far: 3200 },
    light: { intensity: 2.3, color: "#e6edff" },
    fill: { sky: "#3d4a7d", ground: "#20222c", intensity: 0.85 },
    env: 0.55,
    // Shanghai Bund by Greg Zaal, from Poly Haven (CC0).
    hdri: { intensity: 0.14, sunU: 0.098 },
    shadow: 13,
    post: {
      exposure: 1.05,
      ao: { radius: 1.8, intensity: 4.2 },
      bloom: { intensity: 0.8, threshold: 0.85, radius: 0.62 },
      grade: { contrast: 0.06, saturation: 1.06, shadows: "#14245a", highlights: "#ffd7a0", tint: 0.32 },
      vignette: 0.32,
    },
    ground: null,
    court: {
      surround: "#2c3b3c",
      court: "#2a4db3",
      kitchen: "#191d5c",
      line: "#eef1f6",
      roughness: 0.42,
      wet: true,
      fence: "chainlink",
      fenceColor: "#1f6b4a",
      screen: false,
    },
    view: { position: [4.2, 2.0, 13.2], target: [0.6, 4.4, 2.8], fov: 54 },
    viewPortrait: { position: [3.6, 2.2, 15], target: [0.4, 6.4, 4], fov: 72 },
  },
  sydney: {
    id: "sydney",
    name: { zh: "雪梨歌劇院", en: "Sydney Opera House", ja: "シドニー・オペラハウス", vi: "Nhà hát Opera Sydney", es: "Ópera de Sídney", ko: "시드니 오페라 하우스" },
    // Golden hour: the sun is low over the harbour, to the left of the bridge.
    sun: [-55, 34, -80],
    sky: {
      kind: "gradient",
      top: "#7fa8d8",
      mid: "#f3d9b0",
      horizon: "#f6b862",
      midAt: 0.14,
      glow: { dir: [-0.56, 0.2, -0.8], color: "#ffd690", tightness: 14, strength: 0.45, disc: 0.014 },
    },
    fog: { color: "#f0cfa2", near: 350, far: 9000 },
    light: { intensity: 3.7, color: "#ffc98f" },
    fill: { sky: "#b9d0ec", ground: "#c9a880", intensity: 0.55 },
    env: 0.5,
    // Lake Pier by Alexander Scholten, from Poly Haven (CC0).
    hdri: { intensity: 0.37, sunU: 0.612 },
    shadow: 24,
    post: {
      exposure: 1,
      ao: { radius: 2.4, intensity: 4.6 },
      bloom: null,
      grade: { contrast: 0.04, saturation: 1.04, shadows: "#36487a", highlights: "#ffd08e", tint: 0.28 },
      vignette: 0.24,
    },
    ground: null,
    court: {
      surround: "#d6b98c",
      court: "#2f7fc0",
      kitchen: "#1c5f97",
      line: "#fbfaf5",
      roughness: 0.82,
      wet: false,
      fence: "none",
      fenceColor: "#000000",
      screen: false,
    },
    view: { position: [-2.6, 2.3, 14.4], target: [-1.3, 4.1, 3.4], fov: 56 },
    viewPortrait: { position: [-3.6, 2.3, 15], target: [0.2, 6.6, 4], fov: 72 },
  },
  taipei: {
    id: "taipei",
    name: { zh: "台北 101", en: "Taipei 101", ja: "台北101", vi: "Taipei 101", es: "Taipei 101", ko: "타이베이 101" },
    // The blue hour: the sun is down, the last afterglow lies along the horizon and the first stars are out.
    sun: [-30, 34, -28],
    sky: {
      kind: "gradient",
      top: "#0c1238",
      mid: "#43357a",
      horizon: "#e47a4c",
      midAt: 0.16,
      glow: { dir: [0.25, 0.03, -0.97], color: "#ff8a48", tightness: 4, strength: 0.4 },
      stars: 1,
    },
    fog: { color: "#7c5878", near: 250, far: 7000 },
    light: { intensity: 1.7, color: "#ffc2a0" },
    fill: { sky: "#8a7fc8", ground: "#4a3848", intensity: 1.25 },
    env: 0.9,
    // The Sky Is On Fire by Greg Zaal and Rico Cilliers, from Poly Haven (CC0).
    hdri: { intensity: 0.5, sunU: 0.672 },
    shadow: 14,
    post: {
      exposure: 1,
      ao: { radius: 1.95, intensity: 4.2 },
      bloom: { intensity: 0.75, threshold: 0.82, radius: 0.62 },
      grade: { contrast: 0.05, saturation: 1.04, shadows: "#2a2456", highlights: "#ffb98a", tint: 0.3 },
      vignette: 0.28,
    },
    ground: null,
    court: {
      surround: "#1f6d57",
      court: "#565b69",
      kitchen: "#2f9578",
      line: "#f4f5f2",
      roughness: 0.7,
      wet: false,
      fence: "mesh",
      fenceColor: "#15171a",
      screen: false,
    },
    view: { position: [3.4, 2.0, 13.8], target: [0.4, 5.3, 3], fov: 58 },
    viewPortrait: { position: [2.2, 2.2, 15], target: [0, 8.6, 4], fov: 76 },
  },
  fuji: {
    id: "fuji",
    name: { zh: "富士山", en: "Mount Fuji", ja: "富士山", vi: "Núi Phú Sĩ", es: "Monte Fuji", ko: "후지산" },
    // Early morning: the sun is low in the east, to the right of the mountain.
    sun: [68, 34, 26],
    sky: {
      kind: "gradient",
      top: "#6c9ddc",
      mid: "#cfe0f2",
      horizon: "#f8dcc0",
      midAt: 0.28,
      glow: { dir: [0.92, 0.12, -0.36], color: "#ffe2bf", tightness: 4, strength: 0.4 },
    },
    fog: { color: "#dce7f3", near: 500, far: 24000 },
    light: { intensity: 3.4, color: "#ffeed8" },
    fill: { sky: "#cfe0f5", ground: "#7f8c6c", intensity: 0.55 },
    env: 0.5,
    // Lakeside by Greg Zaal, from Poly Haven (CC0).
    hdri: { intensity: 1.5, sunU: 0.605 },
    shadow: 20,
    post: {
      exposure: 1,
      ao: { radius: 2.4, intensity: 4.6 },
      bloom: null,
      grade: { contrast: 0.03, saturation: 1.03, shadows: "#3b5a86", highlights: "#fff0da", tint: 0.2 },
      vignette: 0.2,
    },
    ground: null,
    court: {
      surround: "#5d7a4e",
      court: "#b85a40",
      kitchen: "#c98f4e",
      line: "#f7f4ec",
      roughness: 0.92,
      wet: false,
      fence: "wood",
      fenceColor: "#8a6a4a",
      screen: false,
    },
    view: { position: [3.2, 2.6, 16.5], target: [0.4, 4.4, 4.8], fov: 42 },
    viewPortrait: { position: [2.2, 2.6, 19], target: [0, 5.6, 6], fov: 60 },
  },
};

export const SCENE_LIST = Object.values(SCENES);
