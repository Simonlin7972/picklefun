import { encode } from "uqr";
import { alpha, BRAND, CARD, COLOR, PALETTE } from "@/lib/tokens";
import { LOGO_HOLES } from "../ui/Logo";

/**
 * The score card: an upright picture of a finished game to share, drawn in the browser. A
 * photo of the court at the top, the score large, how the game went, and a code that opens
 * the game.
 */

/** 4:5, the tallest a post shows in a feed without cropping. */
export const CARD_W = 1080;
export const CARD_H = 1350;
/** The photo fills this much of the top; the rest is the card's dark ground. */
const PHOTO_H = 860;
const PAD = 64;
const INK = CARD.ink;
const LIME = COLOR.accent;
const WHITE = PALETTE.white;

export type CardData = {
  /** The game's name, the record badge and the dare, in the player's language. */
  words: { title: string; record: string; dare: string };
  /** The score: a practice game's points, or a match's final score written out, such as 11–7. */
  score: number | string;
  record: boolean;
  /** Singles or doubles, and the difficulty, as the results name them. */
  board: string;
  venue: string;
  stats: { label: string; value: number }[];
  /** Where the code leads, and how it is written under it. */
  link: string;
  shown: string;
  /** A frame of the game's court, if one could be taken. */
  photo: HTMLCanvasElement | null;
};

/** The site's fonts, as the page loaded them, read from the custom properties next/font sets. */
function fonts() {
  const css = getComputedStyle(document.body);
  return {
    round: css.getPropertyValue("--font-goround").trim() || "sans-serif",
    numbers: css.getPropertyValue("--font-baloo").trim() || "sans-serif",
  };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** The PickleFun ball, its holes cut out, as the Logo draws it. */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 48;
  const layer = document.createElement("canvas");
  layer.width = layer.height = Math.ceil(size);
  const l = layer.getContext("2d")!;
  l.scale(s, s);
  const g = l.createRadialGradient(17.3, 14.4, 0, 17.3, 14.4, 38.4);
  g.addColorStop(0, BRAND.logoLight);
  g.addColorStop(0.45, BRAND.logoBase);
  g.addColorStop(1, BRAND.logoShade);
  l.fillStyle = g;
  l.beginPath();
  l.arc(24, 24, 22, 0, Math.PI * 2);
  l.fill();
  l.globalCompositeOperation = "destination-out";
  for (const [d, deg, rx, ry] of LOGO_HOLES) {
    const a = (deg * Math.PI) / 180;
    l.beginPath();
    l.ellipse(24 + d * Math.cos(a), 24 + d * Math.sin(a), rx, ry, a, 0, Math.PI * 2);
    l.fill();
  }
  ctx.drawImage(layer, x, y);
}

/** The court photo, cropped to fill the top of the card, fading into the card's ground. */
function drawPhoto(ctx: CanvasRenderingContext2D, photo: HTMLCanvasElement | null) {
  if (photo && photo.width > 0 && photo.height > 0) {
    const want = CARD_W / PHOTO_H;
    let sw = photo.width;
    let sh = sw / want;
    if (sh > photo.height) {
      sh = photo.height;
      sw = sh * want;
    }
    // An upright frame has sky at the top and the near court at the bottom: the middle holds
    // the landmark, the far court and the players.
    const sy = Math.min(Math.max(photo.height * 0.36 - sh / 2, 0), photo.height - sh);
    const sx = (photo.width - sw) / 2;
    ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, CARD_W, PHOTO_H);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, PHOTO_H);
    g.addColorStop(0, CARD.skyTop);
    g.addColorStop(1, CARD.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CARD_W, PHOTO_H);
  }
  // Dark at the top for the title, and into the ground at the bottom for the score.
  const top = ctx.createLinearGradient(0, 0, 0, 260);
  top.addColorStop(0, alpha(INK, 0.7));
  top.addColorStop(1, alpha(INK, 0));
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, CARD_W, 260);
  const bottom = ctx.createLinearGradient(0, PHOTO_H - 420, 0, PHOTO_H);
  bottom.addColorStop(0, alpha(INK, 0));
  bottom.addColorStop(0.7, alpha(INK, 0.85));
  bottom.addColorStop(1, INK);
  ctx.fillStyle = bottom;
  ctx.fillRect(0, PHOTO_H - 420, CARD_W, 420);
}

/** A QR code for `text`, dark on a white tile with its quiet zone. */
function drawCode(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number) {
  const { data, size: n } = encode(text, { ecc: "M", border: 2 });
  ctx.fillStyle = WHITE;
  roundRect(ctx, x, y, size, size, 20);
  ctx.fill();
  const cell = size / n;
  ctx.fillStyle = INK;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) if (data[r][c]) ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
}

/** Sets the font at `size`, or smaller if the text would run wider than `room`. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, room: number, weight: number, size: number, family: string) {
  ctx.font = `${weight} ${size}px ${family}`;
  const w = ctx.measureText(text).width;
  if (w > room) ctx.font = `${weight} ${Math.floor((size * room) / w)}px ${family}`;
}

/** Draws the card and gives it back as a PNG. */
export async function drawCard(d: CardData): Promise<Blob> {
  const { round, numbers } = fonts();
  const words = `${d.words.title}PickleFun${d.words.record}${d.words.dare}${d.board}${d.venue}${d.stats.map((s) => s.label).join("")}${d.shown}`;
  // The Chinese font comes in slices by character: load the ones the card uses before drawing.
  await Promise.all([
    document.fonts.load(`800 60px ${round}`, words),
    document.fonts.load(`500 30px ${round}`, words),
    document.fonts.load(`800 100px ${numbers}`, "0123456789"),
  ]).catch(() => {});

  const canvas = document.createElement("canvas");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  drawPhoto(ctx, d.photo);

  // Title, top left; the location, top right.
  ctx.textBaseline = "alphabetic";
  drawLogo(ctx, PAD, 64, 84);
  ctx.fillStyle = WHITE;
  ctx.textAlign = "left";
  // A longer name shrinks to stay clear of the location, written after it at the top right.
  ctx.font = `500 30px ${round}`;
  const venueRoom = CARD_W - PAD * 2 - 108 - ctx.measureText(d.venue).width - 32;
  fitFont(ctx, d.words.title, venueRoom, 800, 58, round);
  ctx.fillText(d.words.title, PAD + 108, 120);
  ctx.font = `800 28px ${round}`;
  ctx.fillText("Pickle", PAD + 110, 160);
  const pickle = ctx.measureText("Pickle").width;
  ctx.fillStyle = LIME;
  ctx.fillText("Fun", PAD + 110 + pickle, 160);
  ctx.textAlign = "right";
  ctx.fillStyle = alpha(WHITE, 0.85);
  ctx.font = `500 30px ${round}`;
  ctx.fillText(d.venue, CARD_W - PAD, 116);

  // The score, large, with what it was scored at above it. A record lifts it all a little.
  ctx.textAlign = "center";
  const mid = CARD_W / 2;
  let labelY = 600;
  if (d.record) {
    ctx.font = `800 34px ${round}`;
    const w = ctx.measureText(d.words.record).width + 56;
    ctx.fillStyle = LIME;
    roundRect(ctx, mid - w / 2, 520, w, 60, 30);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(d.words.record, mid, 562);
    labelY = 636;
  }
  ctx.fillStyle = alpha(WHITE, 0.8);
  ctx.font = `500 36px ${round}`;
  ctx.fillText(d.board, mid, labelY);
  ctx.fillStyle = WHITE;
  // A match's score is two numbers and a dash: smaller, to fit.
  ctx.font = `800 ${String(d.score).length > 3 ? 230 : 300}px ${numbers}`;
  ctx.shadowColor = alpha(PALETTE.black, 0.45);
  ctx.shadowBlur = 30;
  ctx.fillText(String(d.score), mid, labelY + 270);
  ctx.shadowBlur = 0;

  // How the game went, four tiles in a row.
  const gap = 24;
  const tileW = (CARD_W - PAD * 2 - gap * (d.stats.length - 1)) / d.stats.length;
  const tileY = 970;
  d.stats.forEach((s, i) => {
    const x = PAD + i * (tileW + gap);
    ctx.fillStyle = alpha(WHITE, 0.08);
    roundRect(ctx, x, tileY, tileW, 134, 28);
    ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.font = `800 72px ${numbers}`;
    ctx.fillText(String(s.value), x + tileW / 2, tileY + 74);
    ctx.fillStyle = alpha(WHITE, 0.7);
    fitFont(ctx, s.label, tileW - 20, 500, 28, round);
    ctx.fillText(s.label, x + tileW / 2, tileY + 114);
  });

  // A dare and the way in: the address, and a code that opens the game.
  const code = 136;
  const footY = CARD_H - 56 - code;
  drawCode(ctx, d.link, CARD_W - PAD - code, footY, code);
  ctx.textAlign = "left";
  ctx.fillStyle = WHITE;
  fitFont(ctx, d.words.dare, CARD_W - PAD * 2 - code - 32, 800, 44, round);
  ctx.fillText(d.words.dare, PAD, footY + 64);
  ctx.fillStyle = alpha(WHITE, 0.6);
  ctx.font = `500 30px ${round}`;
  ctx.fillText(d.shown, PAD, footY + 110);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The card could not be drawn"))), "image/png"));
}
