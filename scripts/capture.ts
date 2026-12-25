/**
 * Records the article clips listed in content/media.ts from the 3D court.
 *
 *   npm run capture                        every clip, 16:9
 *   npm run capture -- two-bounce-fault    only the clips named
 *   npm run capture -- --tall              9:16, for short videos
 *
 * It needs the site running as a production build on port 3100 (npm run build, then
 * npm start -- -p 3100; CAPTURE_URL to point elsewhere), Google Chrome installed, and
 * ffmpeg on the PATH. A dev server works too but is slow, and a hot reload in the middle
 * of a clip spoils it. Each clip is played frame by frame with
 * the page's clock in the script's hands (see lib/capture.ts), so a clip comes out
 * the same every time it is recorded.
 */
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";
import { CLIPS, type Clip } from "../content/media.ts";

const BASE = process.env.CAPTURE_URL ?? "http://localhost:3100";
const OUT = "public/learn/media";
const FPS = 30;
/** Time for the camera to fly to the chapter's view before recording starts. */
const SETTLE = 2.5;
const HOLD = 1;
/** How long each part of the court stays lit in a court tour clip. */
const ZONE_TIME = 1.6;
/** Starting the court can take minutes on a busy machine, and longer on a dev server. */
const LOAD_TIMEOUT = 600_000;
/** Drawn at this size, then scaled down to OUT_SCALE of it: the smaller file looks sharper for it. */
const SIZES = { wide: { width: 1280, height: 720 }, tall: { width: 720, height: 1280 } };
const OUT_SCALE = 0.75;

const args = process.argv.slice(2);
const tall = args.includes("--tall");
const wanted = args.filter((a) => !a.startsWith("--"));
const clips = wanted.length ? CLIPS.filter((c) => wanted.includes(c.id)) : CLIPS;
const unknown = wanted.filter((id) => !CLIPS.some((c) => c.id === id));
if (unknown.length) {
  console.error(`No such clip: ${unknown.join(", ")}. The clips are listed in content/media.ts.`);
  process.exit(1);
}

function ffmpeg(...rest: string[]) {
  const run = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...rest], { stdio: "inherit" });
  if (run.status !== 0) throw new Error(`ffmpeg failed: ffmpeg ${rest.join(" ")}`);
}

/** The page's clock, in seconds. It only moves when a frame is drawn. */
let now = 0;
const frame = (page: Page) => page.evaluate((t) => window.__capture!.advance(t), (now += 1 / FPS));

/** Draws frames until the court is up: textures, shaders and any new location loaded. */
async function untilReady(page: Page, label: string) {
  const deadline = Date.now() + LOAD_TIMEOUT;
  while (!(await page.evaluate(() => window.__capture!.ready()))) {
    if (Date.now() > deadline) {
      const status = await page.evaluate(() => window.__capture!.status());
      throw new Error(`${label}: the court did not finish loading: ${JSON.stringify(status)}`);
    }
    await frame(page);
    // Some of the loading happens between frames; give it real time too.
    await page.waitForTimeout(50);
  }
}

async function record(page: Page, clip: Clip, name: string) {
  const { chapter, demo, scene, serveSide, skip, zones } = clip;
  await page.evaluate((shot) => window.__capture!.open(shot), { chapter, demo, scene, serveSide, skip });
  await untilReady(page, clip.id);
  // Let the chapter's camera arrive, then put it where the clip wants it.
  for (let i = 0; i < SETTLE * FPS; i++) await frame(page);
  if (clip.view) await page.evaluate((v) => window.__capture!.view(v.position, v.target, v.fov), clip.view);

  await page.evaluate(() => window.__capture!.restart());
  const duration = zones ? zones.length * ZONE_TIME : await page.evaluate(() => window.__capture!.duration());
  if (!duration) throw new Error(`${clip.id}: there is no demonstration to record`);
  const count = Math.ceil((duration + (clip.hold ?? HOLD)) * FPS);

  const dir = await mkdtemp(join(tmpdir(), "picklefun-capture-"));
  try {
    for (let i = 0; i < count; i++) {
      // The last part stays lit to the end, so the still shows it too.
      const zone = zones?.[Math.min(Math.floor(i / FPS / ZONE_TIME), zones.length - 1)];
      if (zone) await page.evaluate((z) => window.__capture!.highlight(z), zone);
      await frame(page);
      await writeFile(join(dir, `${String(i).padStart(5, "0")}.png`), await page.screenshot({ type: "png" }));
    }
    const { width } = tall ? SIZES.tall : SIZES.wide;
    const scale = ["-vf", `scale=${Math.round(width * OUT_SCALE)}:-2:flags=lanczos`];
    const frames = ["-framerate", String(FPS), "-i", join(dir, "%05d.png"), ...scale];
    const out = join(OUT, name);
    // About 300 KB a clip: small enough to play as soon as it scrolls into view. H.264
    // plays everywhere; VP9 came out three times the size on the grass, so there is no WebM.
    ffmpeg(...frames, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28", "-preset", "slow", "-movflags", "+faststart", "-an", `${out}.mp4`);
    // The still before the clip plays: its last frame, with the whole play drawn on the court.
    ffmpeg("-i", join(dir, `${String(count - 1).padStart(5, "0")}.png`), ...scale, "-q:v", "4", `${out}.jpg`);
    if (zones) await page.evaluate(() => window.__capture!.highlight(null));
    console.log(`${name}: ${count} frames, ${(count / FPS).toFixed(1)} s`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=metal"],
});
try {
  const page = await browser.newPage({ viewport: tall ? SIZES.tall : SIZES.wide, deviceScaleFactor: 1 });
  // The court loads once; every clip after that is opened on the same page.
  await page.goto(`${BASE}/?${new URLSearchParams({ ch: clips[0].chapter, capture: "1", quality: "high" })}`);
  await page.waitForFunction(() => window.__capture !== undefined, null, { timeout: LOAD_TIMEOUT });
  // A dev server puts its badge in the corner; keep it out of the picture.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  for (const clip of clips) await record(page, clip, tall ? `${clip.id}-tall` : clip.id);
} finally {
  await browser.close();
}
