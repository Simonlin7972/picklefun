/** The clips recorded from the 3D court by scripts/capture.ts, all drawn at this size. */
export const CLIP_SIZE = { width: 960, height: 540 };

export const clipSrc = (clip: string, ext: "mp4" | "jpg") => `/learn/media/${clip}.${ext}`;
