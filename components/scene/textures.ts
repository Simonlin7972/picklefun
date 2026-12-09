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
export function chainLinkTexture(repeatX: number, repeatY: number, color = "#26382e") {
  const size = 64;
  const { canvas, ctx } = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = color;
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

/**
 * The whole playing surface painted on one sheet: surround, court and kitchen.
 * Used where the surface is a single mirror-like slab. Sizes are in metres.
 */
export function courtPaintTexture(
  size: { w: number; d: number; courtW: number; courtD: number; kitchenD: number },
  colors: { surround: string; court: string; kitchen: string },
) {
  const scale = 1024 / size.d;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size.w * scale);
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const rect = (w: number, d: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(canvas.width / 2 - (w * scale) / 2, canvas.height / 2 - (d * scale) / 2, w * scale, d * scale);
  };
  rect(size.w, size.d, colors.surround);
  rect(size.courtW, size.courtD, colors.court);
  rect(size.courtW, size.kitchenD, colors.kitchen);
  // Faint puddle-like patches, so the sheen is uneven the way a wet court is.
  const rand = rng(53);
  for (let i = 0; i < 160; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const r = 18 + rand() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.02 + rand() * 0.04;
    g.addColorStop(0, rand() > 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * A building facade as a grid of windows. `litRatio` of them are lit; `lights`
 * holds only those, for use as an emissive map.
 */
export function facadeTexture(opts: {
  wall: string;
  glass: string;
  lit: string[];
  litRatio: number;
  cols: number;
  rows: number;
  seed: number;
  /** Width of the frame around each pane, in pixels of an 8-pixel cell. */
  frame?: number;
}) {
  const cell = 8;
  const frame = opts.frame ?? 2;
  const w = opts.cols * cell;
  const h = opts.rows * cell;
  const make = () => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return { canvas, ctx: canvas.getContext("2d")! };
  };
  const face = make();
  const glow = make();
  const rand = rng(opts.seed);
  face.ctx.fillStyle = opts.wall;
  face.ctx.fillRect(0, 0, w, h);
  glow.ctx.fillStyle = "#000000";
  glow.ctx.fillRect(0, 0, w, h);
  for (let r = 0; r < opts.rows; r++) {
    // Whole floors tend to be lit or dark together, as in a real office block.
    const floorBias = rand() < 0.3 ? 0.35 : rand() < 0.2 ? -0.5 : 0;
    for (let c = 0; c < opts.cols; c++) {
      const lit = rand() < opts.litRatio + floorBias;
      const x = c * cell + frame / 2;
      const y = r * cell + frame / 2;
      const color = opts.lit[Math.floor(rand() * opts.lit.length)];
      face.ctx.fillStyle = lit ? color : opts.glass;
      face.ctx.fillRect(x, y, cell - frame, cell - frame);
      if (lit) {
        glow.ctx.globalAlpha = 0.55 + rand() * 0.45;
        glow.ctx.fillStyle = color;
        glow.ctx.fillRect(x, y, cell - frame, cell - frame);
        glow.ctx.globalAlpha = 1;
      }
    }
  }
  const finish = (canvas: HTMLCanvasElement) => {
    const tex = tiled(canvas, 1, 1, true);
    tex.magFilter = THREE.LinearFilter;
    return tex;
  };
  return { map: finish(face.canvas), lights: finish(glow.canvas) };
}

/** Stone or concrete paving: slabs with darker joints and slight colour variation between slabs. */
export function pavingTexture(base: string, joint: string, repeatX: number, repeatY: number, seed = 3) {
  const size = 512;
  const tiles = 4;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(seed);
  const step = size / tiles;
  ctx.fillStyle = joint;
  ctx.fillRect(0, 0, size, size);
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      ctx.fillStyle = base;
      ctx.fillRect(c * step + 1.5, r * step + 1.5, step - 3, step - 3);
      const shade = rand();
      ctx.fillStyle = shade > 0.5 ? `rgba(255,255,255,${(shade - 0.5) * 0.14})` : `rgba(0,0,0,${(0.5 - shade) * 0.14})`;
      ctx.fillRect(c * step + 1.5, r * step + 1.5, step - 3, step - 3);
    }
  }
  // Fine speckle, like the grain of granite or the aggregate in concrete.
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }
  return tiled(canvas, repeatX, repeatY, true);
}

/** Timber boards running along the texture's x axis, each a slightly different tone. */
export function plankTexture(base: string, repeatX: number, repeatY: number, seed = 5) {
  const size = 256;
  const boards = 8;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(seed);
  const step = size / boards;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let b = 0; b < boards; b++) {
    const shade = rand();
    ctx.fillStyle = shade > 0.5 ? `rgba(255,240,210,${(shade - 0.5) * 0.3})` : `rgba(30,15,0,${(0.5 - shade) * 0.34})`;
    ctx.fillRect(0, b * step, size, step);
    // Grain streaks
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(40,22,8,${0.03 + rand() * 0.07})`;
      ctx.fillRect(rand() * size, b * step + rand() * step, 20 + rand() * 90, 1);
    }
    ctx.fillStyle = "rgba(20,10,0,0.55)";
    ctx.fillRect(0, b * step, size, 1.5);
  }
  return tiled(canvas, repeatX, repeatY, true);
}

/** Mottled ground cover: grass, gravel or forest floor, depending on the colours. */
export function mottledTexture(base: string, light: string, dark: string, repeat: number, seed = 9) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 520; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? light : dark);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.1 + rand() * 0.16;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 14000; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }
  return tiled(canvas, repeat, repeat, true);
}

/** A soft round glow that fades to nothing, for lamp halos and light pools. */
export function glowTexture() {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.45)");
  g.addColorStop(0.6, "rgba(255,255,255,0.1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The lit front of a drinks vending machine: rows of cans and bottles over a row of buttons. */
export function vendingTexture(seed: number) {
  const { canvas, ctx } = makeCanvas(1);
  canvas.width = 128;
  canvas.height = 224;
  const rand = rng(seed);
  ctx.fillStyle = "#d9dde2";
  ctx.fillRect(0, 0, 128, 224);
  ctx.fillStyle = "#f7fbff";
  ctx.fillRect(8, 8, 112, 124);
  const drinks = ["#e23b2e", "#f2c531", "#2f7fd6", "#3fae5a", "#f08a2c", "#f4f4f4", "#7a4bc2", "#22b6c4"];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      const x = 12 + col * 13.3;
      const y = 14 + row * 40;
      ctx.fillStyle = drinks[Math.floor(rand() * drinks.length)];
      ctx.fillRect(x, y, 9, 24);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(x + 1.5, y + 3, 2, 14);
      ctx.fillStyle = rand() > 0.5 ? "#2f6fe0" : "#e0452f";
      ctx.fillRect(x, y + 28, 9, 4);
    }
  }
  ctx.fillStyle = "#2a2e36";
  ctx.fillRect(8, 142, 70, 30);
  ctx.fillStyle = "#8fd3ff";
  ctx.fillRect(88, 144, 28, 12);
  ctx.fillStyle = "#15171b";
  ctx.fillRect(20, 184, 88, 26);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Cream ceramic tiles laid in chevrons, as on the Opera House shells. */
export function shellTileTexture(repeatX: number, repeatY: number) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(77);
  ctx.fillStyle = "#f2ecdc";
  ctx.fillRect(0, 0, size, size);
  // Bands of matt and glossy tiles alternate, which is what gives the shells their sheen pattern.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i === 0 ? "rgba(214,202,176,0.5)" : "rgba(255,255,255,0.35)";
    ctx.beginPath();
    const y0 = i * (size / 2);
    ctx.moveTo(0, y0);
    ctx.lineTo(size / 2, y0 + size / 4);
    ctx.lineTo(size, y0);
    ctx.lineTo(size, y0 + 10);
    ctx.lineTo(size / 2, y0 + size / 4 + 10);
    ctx.lineTo(0, y0 + 10);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(150,138,112,0.35)";
  ctx.lineWidth = 1;
  for (let y = -size; y < size * 2; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size / 2, y + size / 4);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(120,100,70,0.05)";
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }
  return tiled(canvas, repeatX, repeatY, true);
}

/** The joints between the shells' tile panels, as a height map: chevrons of grout over flat tiles. */
export function shellJointTexture(repeatX: number, repeatY: number) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;
  for (let y = -size; y < size * 2; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size / 2, y + size / 4);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  return tiled(canvas, repeatX, repeatY, false);
}

/**
 * The concrete ribs under a shell, which fan from its foot up to the ridge: pale ridges with
 * shadowed grooves between them, across the texture's x. Use as both colour and bump map.
 */
export function shellRibTexture(repeatX: number) {
  const w = 128;
  const h = 8;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, w, 0);
  // One rib: a rounded crest, falling into a narrow groove at each side.
  g.addColorStop(0, "#5e574c");
  g.addColorStop(0.08, "#b8ae9c");
  g.addColorStop(0.5, "#e6dfd0");
  g.addColorStop(0.92, "#b8ae9c");
  g.addColorStop(1, "#5e574c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  return tiled(canvas, repeatX, 1, true);
}

/** Short streaks of light and dark, used as a bump map so open water catches the sun in broken glints. */
export function rippleTexture(repeatX: number, repeatY: number) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  const rand = rng(61);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 10 + rand() * 46;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${0.1 + rand() * 0.25})` : `rgba(0,0,0,${0.1 + rand() * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 1.2 + rand() * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wrap around the edge so the tile repeats without a seam.
    if (x + w / 2 > size) {
      ctx.beginPath();
      ctx.ellipse(x - size, y, w / 2, 1.2 + rand() * 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return tiled(canvas, repeatX, repeatY, false);
}
