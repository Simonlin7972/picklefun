// Downloads the surface textures the scenes use from Poly Haven (all CC0) and writes them,
// as WebP, to public/assets/shared/<name>/{color,normal,arm}.webp, plus a manifest with each
// texture's real-world size and average colour.
//
//   node scripts/fetch-materials.mjs            fetch every surface in SURFACES
//   node scripts/fetch-materials.mjs --preview  also write a contact sheet of the colour maps to the temp folder
//
// Uses sharp, which Next.js already installs. Textures are 1k: they repeat every metre or
// two, so more pixels would only show up a step from the camera.

import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/assets/shared");
const MANIFEST = path.join(ROOT, "components/scene/materials/surfaces.json");

/** Surface name → Poly Haven asset. */
const SURFACES = {
  grass: "leafy_grass",
  asphalt: "asphalt_floor",
  gravel: "gravel_floor",
  concrete: "brushed_concrete",
  stone: "concrete_floor_01",
  wood: "fine_grained_wood",
};

const MAPS = { color: "Diffuse", normal: "nor_gl", arm: "arm" };

/** Other textures, from the three.js examples (MIT licence). */
const EXTRAS = {
  "water/normals.webp": "https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/textures/waternormals.jpg",
};

async function get(url, as = "json") {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return as === "json" ? res.json() : Buffer.from(await res.arrayBuffer());
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** The average colour in linear light, which is what the shader divides by to keep a surface's tone. */
async function meanLinear(buffer) {
  const { data, info } = await sharp(buffer).resize(128, 128).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += info.channels) for (let c = 0; c < 3; c++) sum[c] += toLinear(data[i + c] / 255);
  const n = data.length / info.channels;
  return sum.map((s) => +(s / n).toFixed(4));
}

async function main() {
  const manifest = {};
  const previews = [];
  for (const [name, id] of Object.entries(SURFACES)) {
    const [files, info] = await Promise.all([get(`https://api.polyhaven.com/files/${id}`), get(`https://api.polyhaven.com/info/${id}`)]);
    const dir = path.join(OUT, name);
    await mkdir(dir, { recursive: true });
    let mean = null;
    for (const [file, key] of Object.entries(MAPS)) {
      const source = await get(files[key]["1k"].jpg.url, "buffer");
      const quality = file === "normal" ? 90 : 82;
      await writeFile(path.join(dir, `${file}.webp`), await sharp(source).webp({ quality }).toBuffer());
      if (file === "color") {
        mean = await meanLinear(source);
        previews.push(await sharp(source).resize(256, 256).toBuffer());
      }
    }
    // Poly Haven gives the real size in millimetres.
    const metres = +(info.dimensions[0] / 1000).toFixed(2);
    // CC0 asks for no credit, but the manifest keeps it for public/assets/CREDITS.md.
    const author = Object.keys(info.authors).join(", ");
    manifest[name] = { id, author, metres, mean };
    console.log(`${name}: ${id}, ${metres} m, mean ${mean.join(" ")}`);
  }
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");

  for (const [file, url] of Object.entries(EXTRAS)) {
    const target = path.join(OUT, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, await sharp(await get(url, "buffer")).webp({ quality: 90 }).toBuffer());
    console.log(`${file}: ${url}`);
  }

  if (process.argv.includes("--preview")) {
    const sheet = sharp({ create: { width: 256 * previews.length, height: 256, channels: 3, background: "#000" } });
    const file = path.join(os.tmpdir(), "surfaces-preview.jpg");
    await sheet.composite(previews.map((input, i) => ({ input, left: i * 256, top: 0 }))).jpeg().toFile(file);
    console.log(`preview: ${file}`);
  }
}

await main();
