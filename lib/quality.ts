import { create } from "zustand";

/**
 * Rendering quality. Devices start at medium, a weak phone lower, and any device steps down a
 * level when the frame rate stays poor, so the court keeps moving smoothly.
 */
export type Tier = "low" | "medium" | "high";

const ORDER: Tier[] = ["low", "medium", "high"];

export type Quality = {
  /** Range for the canvas pixel ratio: fewer pixels is the biggest saving on a sharp phone screen. */
  dpr: [number, number];
  /** Size of the sun's shadow map. */
  shadow: number;
  /** The glow around lamps and lit landmarks. */
  bloom: boolean;
  /** Resolution the sky is baked at for lighting. */
  env: number;
  /**
   * The finishing passes (ambient occlusion, tone mapping, colour grade, film grain).
   * Without them the frame is drawn straight to the screen, as on the weakest devices.
   */
  post: boolean;
  /** Contact shading in corners and under objects: off, at half resolution, or full. */
  ao: "off" | "half" | "full";
  /** Edge smoothing inside the finishing passes: multisampled, or the cheaper SMAA filter. */
  aa: "msaa" | "smaa";
  /** Light the scene from the location's photographed sky, rather than the painted one. */
  hdri: boolean;
  /** Shadows that soften with distance from what casts them (samples per pixel), or 0 for hard ones. */
  softShadows: number;
  /** A soft darkening on the court right under players, the net and benches. Its resolution, or 0 for none. */
  contactShadows: number;
  /** Floodlights that light the court, rather than only glowing. */
  lamps: boolean;
  /** Photographed grain, bumps and sheen on the ground, paths and timber (about 5 MB), over the painted colours. */
  surfaces: boolean;
  /** Size of the mirror open water draws the scene into each frame, or 0 for water that only reflects the sky. */
  reflections: number;
  /** Rooms seen through the windows of towers, shifting as the camera moves, rather than flat painted panes. */
  interiors: boolean;
  /** Blades of grass standing on the lawns and swaying in the wind, or 0 for the painted lawn alone. */
  grass: number;
  /** Small signs of life: petals on the breeze, rings on still water, moths at the lamps. */
  ambient: boolean;
};

export const QUALITY: Record<Tier, Quality> = {
  high: { dpr: [1, 2], shadow: 4096, bloom: true, env: 256, post: true, ao: "full", aa: "msaa", hdri: true, softShadows: 10, contactShadows: 1024, lamps: true, surfaces: true, reflections: 512, interiors: true, grass: 50000, ambient: true },
  medium: { dpr: [1, 1.5], shadow: 2048, bloom: true, env: 256, post: true, ao: "half", aa: "smaa", hdri: true, softShadows: 0, contactShadows: 512, lamps: true, surfaces: true, reflections: 256, interiors: true, grass: 15000, ambient: true },
  low: { dpr: [1, 1], shadow: 1024, bloom: false, env: 128, post: false, ao: "off", aa: "smaa", hdri: false, softShadows: 0, contactShadows: 0, lamps: false, surfaces: false, reflections: 0, interiors: false, grass: 0, ambient: false },
};

const isTier = (v: unknown): v is Tier => ORDER.includes(v as Tier);

/** The graphics chip's name, where the browser tells it. */
function gpuName(): string {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return "";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch {
    return "";
  }
}

/** Software rendering, and entry-level phone graphics. */
const WEAK_GPU = /swiftshader|llvmpipe|software|basic render|mali-[4t]|mali-g(31|51|52|57)\b|adreno( \(tm\))? [1-5]\d\d\b|powervr|videocore/i;

/** A starting level from what the device says about itself. `?quality=low` (or medium, high) forces one, for testing. */
function detect(): Tier {
  const asked = new URLSearchParams(window.location.search).get("quality");
  if (isTier(asked)) return asked;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency || 4;
  if (WEAK_GPU.test(gpuName()) || (memory !== undefined && memory <= 2) || cores <= 2) return "low";
  // Every device starts at medium. High held even a recent laptop to 35–40 frames a second
  // until the frame-rate watch stepped it down some seconds in, and that step rebuilt every
  // shader with a visible stall. High is still there for testing with `?quality=high`.
  return "medium";
}

type QualityState = {
  tier: Tier;
  /** Set by `?quality=`: the level stays put, so a test sees the tier it asked for. */
  forced: boolean;
  /** The level the canvas was created at; antialiasing cannot change after that. */
  initial: Tier;
  /** Steps down one level, as far as the lowest. */
  lower: () => void;
};

export const useQuality = create<QualityState>((set) => {
  const tier = typeof window === "undefined" ? "high" : detect();
  const forced = typeof window !== "undefined" && isTier(new URLSearchParams(window.location.search).get("quality"));
  return {
    tier,
    forced,
    initial: tier,
    lower: () => set((s) => ({ tier: ORDER[Math.max(0, ORDER.indexOf(s.tier) - 1)] })),
  };
});
