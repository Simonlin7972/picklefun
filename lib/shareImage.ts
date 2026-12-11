import { COLOR, PALETTE, TEAM_COLOR } from "./tokens";

/**
 * Pictures to send to the group chat after a game or a night, drawn on this phone: a portrait
 * card in the site's dark look, sized for a chat or a story. Nothing leaves the phone except
 * through the share sheet the player opens.
 */

const W = 1080;
const H = 1350;
const PAD = 88;
const FONT = '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif';
const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

function card(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, H);
  glow.addColorStop(0, COLOR.pageGlow);
  glow.addColorStop(0.7, COLOR.page);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // The ball and the name, top left; the footer says where it came from.
  ctx.fillStyle = COLOR.accent;
  ctx.beginPath();
  ctx.arc(PAD + 22, PAD + 22, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = font(700, 40);
  ctx.textBaseline = "middle";
  ctx.fillText("PickleFun 匹克坊", PAD + 64, PAD + 24);
  ctx.fillStyle = PALETTE.slate[400];
  ctx.font = font(500, 30);
  ctx.textAlign = "right";
  ctx.fillText("計分器", W - PAD, PAD + 24);
  ctx.textAlign = "left";
  return [canvas, ctx];
}

/** Text cut to fit a width, with … at the end when it had to be. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t}…`;
}

export type MatchCard = {
  date: string;
  teams: Record<"A" | "B", { name: string; players: string }>;
  score: Record<"A" | "B", number>;
  winner: "A" | "B" | null;
  note: string;
};

/** One match: who won, the score, and who played. */
export function matchPicture({ date, teams, score, winner, note }: MatchCard): HTMLCanvasElement {
  const [canvas, ctx] = card();
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.slate[400];
  ctx.font = font(500, 34);
  ctx.fillText(date, W / 2, 390);
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(800, 72);
  ctx.fillText(fit(ctx, winner ? `${teams[winner].name}獲勝` : "未完賽", W - PAD * 2), W / 2, 490);

  // The score, the winner's first.
  const first = winner ?? "A";
  const second = first === "A" ? "B" : "A";
  ctx.font = font(800, 260);
  ctx.fillText(`${score[first]}`, W / 2 - 230, 730);
  ctx.fillText(`${score[second]}`, W / 2 + 230, 730);
  ctx.fillStyle = PALETTE.slate[600];
  ctx.fillRect(W / 2 - 50, 720, 100, 16);

  // The two teams, side by side under their numbers.
  for (const [team, x] of [
    [first, W / 2 - 230],
    [second, W / 2 + 230],
  ] as const) {
    ctx.fillStyle = TEAM_COLOR[team === "A" ? "a" : "b"];
    ctx.beginPath();
    ctx.arc(x, 910, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = team === winner ? PALETTE.white : PALETTE.slate[300];
    ctx.font = font(700, 44);
    ctx.fillText(fit(ctx, teams[team].name, 400), x, 980);
    ctx.fillStyle = PALETTE.slate[400];
    ctx.font = font(500, 36);
    ctx.fillText(fit(ctx, teams[team].players, 420), x, 1040);
  }

  ctx.fillStyle = PALETTE.slate[500];
  ctx.font = font(500, 30);
  ctx.fillText(note, W / 2, H - PAD - 10);
  return canvas;
}

export type TableRow = { name: string; played: number; won: number };

/** A night's or a season's table: name, games, wins and win rate, best first. */
export function tablePicture(title: string, subtitle: string, rows: TableRow[]): HTMLCanvasElement {
  const [canvas, ctx] = card();
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(800, 72);
  ctx.fillText(fit(ctx, title, W - PAD * 2), PAD, 270);
  ctx.fillStyle = PALETTE.slate[400];
  ctx.font = font(500, 34);
  ctx.fillText(fit(ctx, subtitle, W - PAD * 2), PAD, 345);

  const shown = rows.slice(0, 12);
  const top = 440;
  // Rows as tall as fits, up to a roomy 100 for a short table.
  const rowH = Math.min(100, (H - top - PAD - 90) / Math.max(1, shown.length));
  const size = Math.round(Math.min(44, rowH * 0.5));
  const cols = { name: PAD + 70, played: W - PAD - 300, won: W - PAD - 160, rate: W - PAD };
  ctx.fillStyle = PALETTE.slate[500];
  ctx.font = font(500, 28);
  ctx.textAlign = "right";
  ctx.fillText("場", cols.played, top);
  ctx.fillText("勝", cols.won, top);
  ctx.fillText("勝率", cols.rate, top);
  shown.forEach((r, i) => {
    const mid = top + 40 + rowH * i + rowH / 2;
    ctx.fillStyle = PALETTE.slate[800];
    ctx.fillRect(PAD, mid - rowH / 2, W - PAD * 2, 2);
    ctx.textAlign = "left";
    ctx.fillStyle = i < 3 ? COLOR.accent : PALETTE.slate[500];
    ctx.font = font(700, size * 0.85);
    ctx.fillText(`${i + 1}`, PAD, mid);
    ctx.fillStyle = PALETTE.white;
    ctx.font = font(700, size);
    ctx.fillText(fit(ctx, r.name, cols.played - cols.name - 80), cols.name, mid);
    ctx.textAlign = "right";
    ctx.font = font(600, size * 0.95);
    ctx.fillStyle = PALETTE.slate[300];
    ctx.fillText(`${r.played}`, cols.played, mid);
    ctx.fillText(`${r.won}`, cols.won, mid);
    ctx.fillStyle = PALETTE.white;
    ctx.fillText(r.played ? `${Math.round((r.won / r.played) * 100)}%` : "—", cols.rate, mid);
  });
  if (rows.length > shown.length) {
    ctx.textAlign = "left";
    ctx.fillStyle = PALETTE.slate[500];
    ctx.font = font(500, 30);
    ctx.fillText(`還有 ${rows.length - shown.length} 人`, PAD, top + 40 + rowH * shown.length + 40);
  }
  return canvas;
}

/**
 * Hands a file to the phone's share sheet, or saves it where sharing files is not supported.
 * Says which happened; a share the player cancels is "cancelled".
 */
export async function shareFile(file: File, title: string): Promise<"shared" | "saved" | "cancelled"> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "saved";
}

export async function sharePicture(canvas: HTMLCanvasElement, name: string, title: string) {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return "cancelled" as const;
  return shareFile(new File([blob], `${name}.png`, { type: "image/png" }), title);
}
