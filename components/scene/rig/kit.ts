import * as THREE from "three";
import type { Look } from "../Athlete";

/*
 * What a player wears, painted in the browser: the shirt with its side panels
 * and number, the shorts with their piping, the paddle face and the grip wrap.
 * Each is painted once per look and shared by every body that wears it.
 */

/** The colours and number a look falls back to when it does not set them. */
export function kitOf(look: Look) {
  return {
    trim: look.trim ?? "#f7f4ee",
    paddleTrim: look.paddleTrim ?? "#c8f560",
    number: look.number ?? "",
  };
}

const FONT = '"Avenir Next Condensed", "Avenir Next", "Helvetica Neue", Arial, sans-serif';

function paint(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A light speckle, so flat colour reads as cloth. Seeded, so every load paints the same. */
function grain(x: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  const img = x.getImageData(0, 0, w, h);
  const d = img.data;
  let s = 7;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const n = ((s / 2147483647) - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  x.putImageData(img, 0, 0);
}

/** A colour darkened (k < 0) or lightened toward white (k > 0). */
function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  if (k < 0) c.multiplyScalar(1 + k);
  else c.lerp(new THREE.Color("#ffffff"), k);
  return `#${c.getHexString()}`;
}

function roundRect(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(l + r, t);
  x.lineTo(l + w - r, t);
  x.quadraticCurveTo(l + w, t, l + w, t + r);
  x.lineTo(l + w, t + h - r);
  x.quadraticCurveTo(l + w, t + h, l + w - r, t + h);
  x.lineTo(l + r, t + h);
  x.quadraticCurveTo(l, t + h, l, t + h - r);
  x.lineTo(l, t + r);
  x.quadraticCurveTo(l, t, l + r, t);
  x.closePath();
}

/**
 * The shirt, wrapped round the torso lathe: u runs from the chest (0) through
 * the left side (0.25), the back (0.5) and the right side (0.75). The lathe
 * stretches it about 1.6 times taller than wide, so lettering is drawn wide.
 */
function shirt(look: Look) {
  const { trim, number } = kitOf(look);
  return paint(1024, 512, (x, w, h) => {
    x.fillStyle = look.shirt;
    x.fillRect(0, 0, w, h);
    for (const u of [0.25, 0.75]) {
      const pw = 0.08 * w;
      x.fillStyle = shade(look.shirt, -0.25);
      x.fillRect(u * w - pw / 2, 0, pw, h);
      x.fillStyle = trim;
      x.fillRect(u * w - pw / 2 - 6, 0, 6, h);
      x.fillRect(u * w + pw / 2, 0, 6, h);
    }
    x.fillStyle = trim;
    x.fillRect(0, h - 16, w, 7);
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (number) {
      x.save();
      x.translate(0.5 * w, 0.6 * h);
      x.scale(1.6, 1);
      x.font = `800 170px ${FONT}`;
      x.lineJoin = "round";
      x.lineWidth = 16;
      x.strokeStyle = shade(look.shirt, -0.4);
      x.strokeText(number, 0, 0);
      x.fillStyle = trim;
      x.fillText(number, 0, 0);
      x.restore();
      // Small number over the left chest.
      x.save();
      x.translate(0.085 * w, 0.42 * h);
      x.scale(1.6, 1);
      x.font = `800 48px ${FONT}`;
      x.fillStyle = trim;
      x.fillText(number, 0, 0);
      x.restore();
    }
    // A ball badge over the right chest.
    x.save();
    x.translate(0.915 * w, 0.42 * h);
    x.scale(1.6, 1);
    x.fillStyle = trim;
    x.beginPath();
    x.arc(0, 0, 17, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = look.shirt;
    for (const [a, b] of [[-6, -6], [6, -6], [0, 0], [-6, 6], [6, 6]]) {
      x.beginPath();
      x.arc(a, b, 3, 0, Math.PI * 2);
      x.fill();
    }
    x.restore();
    grain(x, w, h, 12);
  });
}

/** The shorts: piping down each side in the shirt colour, and a band round the hem. */
function shorts(look: Look) {
  return paint(512, 256, (x, w, h) => {
    x.fillStyle = look.shorts;
    x.fillRect(0, 0, w, h);
    x.fillStyle = look.shirt;
    for (const u of [0.25, 0.75]) x.fillRect(u * w - 6, 0, 12, h);
    x.fillRect(0, h - 22, w, 14);
    grain(x, w, h, 10);
  });
}

/** The paddle face: carbon weave, a sweep of colour, an inset border and the wordmark. Mapped over the 20 by 26 cm face. */
function paddle(look: Look) {
  const { paddleTrim } = kitOf(look);
  const t = paint(400, 520, (x, w, h) => {
    x.fillStyle = look.paddle;
    x.fillRect(0, 0, w, h);
    for (let yy = 0; yy < h; yy += 8)
      for (let xx = 0; xx < w; xx += 8) {
        x.fillStyle = ((xx + yy) / 8) % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.14)";
        x.fillRect(xx, yy, 8, 8);
      }
    x.fillStyle = paddleTrim;
    x.globalAlpha = 0.9;
    x.beginPath();
    x.moveTo(0, h * 0.78);
    x.lineTo(w, h * 0.56);
    x.lineTo(w, h * 0.63);
    x.lineTo(0, h * 0.86);
    x.closePath();
    x.fill();
    x.globalAlpha = 1;
    x.strokeStyle = paddleTrim;
    x.lineWidth = 7;
    roundRect(x, 26, 26, w - 52, h - 52, 52);
    x.stroke();
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = `800 54px ${FONT}`;
    x.fillStyle = "#ffffff";
    x.fillText("PICKLE", w / 2, h * 0.3);
    x.fillStyle = paddleTrim;
    x.fillText("FUN", w / 2, h * 0.41);
  });
  // The face's UVs are its own x and y in metres, centred on the middle.
  t.repeat.set(1 / 0.2, 1 / 0.26);
  t.offset.set(0.5, 0.5);
  return t;
}

/** An overgrip wound diagonally up the handle. */
function grip() {
  return paint(64, 256, (x, w, h) => {
    x.fillStyle = "#ece8de";
    x.fillRect(0, 0, w, h);
    x.strokeStyle = "rgba(0,0,0,.22)";
    x.lineWidth = 3;
    for (let y = -64; y < h + 64; y += 18) {
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(w, y + 40);
      x.stroke();
    }
    grain(x, w, h, 14);
  });
}

export type KitTextures = { shirt: THREE.Texture; shorts: THREE.Texture; paddle: THREE.Texture; grip: THREE.Texture };

const cache = new Map<string, KitTextures>();
let wrap: THREE.Texture | null = null;

/** The painted textures for a look, made on first use and shared after. Null where there is no page to paint on. */
export function kitTextures(look: Look): KitTextures | null {
  if (typeof document === "undefined") return null;
  const key = JSON.stringify([look.shirt, look.shorts, look.paddle, look.trim, look.paddleTrim, look.number]);
  let k = cache.get(key);
  if (!k) {
    wrap ??= grip();
    k = { shirt: shirt(look), shorts: shorts(look), paddle: paddle(look), grip: wrap };
    cache.set(key, k);
  }
  return k;
}
