import * as THREE from "three";

// All textures are generated in the browser, so the scene needs no image downloads.

/** Seeded PRNG so the generated textures are identical on every render. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return { canvas, ctx: canvas.getContext("2d")! };
}

function tiled(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, srgb: boolean) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Fine sand-like grain used as a bump map on the acrylic court surface. */
export function grainTexture(repeatX: number, repeatY: number) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(7);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 96 + rand() * 64;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return tiled(canvas, repeatX, repeatY, false);
}

/** Soft light/dark blotches that break up flat paint so the surface reads as used. */
export function wearTexture(seed: number) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(seed);
  ctx.fillStyle = "#f4f4f4";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 20 + rand() * 90;
    const dark = rand() > 0.45;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.012 + rand() * 0.022;
    g.addColorStop(0, dark ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return tiled(canvas, 1, 1, true);
}

/** One square cell of net mesh: dark threads on a transparent background. */
export function netTexture(repeatX: number, repeatY: number) {
  const size = 64;
  const { canvas, ctx } = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#15171a";
  ctx.fillRect(0, 0, size, 8);
  ctx.fillRect(0, 0, 8, size);
  return tiled(canvas, repeatX, repeatY, true);
}

/** One diamond of chain-link fence wire on a transparent background. */
export function chainLinkTexture(repeatX: number, repeatY: number) {
  const size = 64;
  const { canvas, ctx } = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = "#26382e";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(size + 8, size + 8);
  ctx.moveTo(size + 8, -8);
  ctx.lineTo(-8, size + 8);
  ctx.stroke();
  return tiled(canvas, repeatX, repeatY, true);
}

/**
 * Building facade: a grid of windows. At dusk the facade is dark and some windows
 * are lit; `lights` holds only the lit windows, for use as an emissive map.
 */
export function windowTextures(dusk: boolean) {
  const cols = 12;
  const rows = 28;
  const cell = 6;
  const face = makeCanvas(1);
  const glow = makeCanvas(1);
  for (const { canvas } of [face, glow]) {
    canvas.width = cols * cell;
    canvas.height = rows * cell;
  }
  const rand = rng(dusk ? 5 : 6);
  face.ctx.fillStyle = dusk ? "#1b1e26" : "#b8bfc5";
  face.ctx.fillRect(0, 0, cols * cell, rows * cell);
  glow.ctx.fillStyle = "#000000";
  glow.ctx.fillRect(0, 0, cols * cell, rows * cell);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = dusk && rand() < 0.28;
      const x = c * cell + 2;
      const y = r * cell + 2;
      face.ctx.fillStyle = lit ? "#ffd9a0" : dusk ? "#2a303c" : "#5d7487";
      face.ctx.fillRect(x, y, cell - 3, cell - 3);
      if (lit) {
        glow.ctx.fillStyle = "#ffcf8a";
        glow.ctx.fillRect(x, y, cell - 3, cell - 3);
      }
    }
  }
  return { map: tiled(face.canvas, 1, 1, true), lights: tiled(glow.canvas, 1, 1, true) };
}
