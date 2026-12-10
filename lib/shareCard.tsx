import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_HOLES } from "@/components/ui/Logo";
import { alpha, BRAND, CARD, COLOR, PALETTE } from "@/lib/tokens";

/**
 * The share picture of a page, in the look of the site's own: the 3D court on the right,
 * fading into the dark on the left, where the logo, the page's name and a line about it sit.
 * The court shots are taken from the running site by promo/tools/og.mjs and kept in assets/og.
 */

export const SHARE_SIZE = { width: 1200, height: 630 };

const INK = CARD.ink;
const LIME = COLOR.accent;

/**
 * A Google font at one weight, cut down to just the characters the picture uses, so a
 * Chinese font stays small. Google sends TrueType to a client that does not ask for anything newer.
 */
async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  "use cache";
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error(`No TrueType ${family} in the Google Fonts response`);
  return fetch(url).then((r) => r.arrayBuffer());
}

/** The logo ball, its holes drawn in the background's colour. */
function Ball({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <defs>
        <radialGradient id="fill" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={BRAND.logoLight} />
          <stop offset="0.45" stopColor={BRAND.logoBase} />
          <stop offset="1" stopColor={BRAND.logoShade} />
        </radialGradient>
      </defs>
      <circle cx={24} cy={24} r={22} fill="url(#fill)" />
      {LOGO_HOLES.map(([d, deg, rx, ry]) => {
        const a = (deg * Math.PI) / 180;
        const x = +(24 + d * Math.cos(a)).toFixed(2);
        const y = +(24 + d * Math.sin(a)).toFixed(2);
        return <ellipse key={`${d}-${deg}`} cx={x} cy={y} rx={rx} ry={ry} fill={INK} transform={`rotate(${deg} ${x} ${y})`} />;
      })}
    </svg>
  );
}

export type ShareCard = {
  /** The court shot, a 1200 × 630 JPEG in assets/og. */
  photo: string;
  /** How far right to move the shot, so what it is of sits clear of the words (or of the phone, moved left). */
  shift: number;
  title: string;
  line: string;
  /** Small print under the line. */
  note: string;
  /** A screenshot of the page on a phone (390 pt wide, in assets/og), shown in an iPhone over the court. */
  phone?: string;
};

/** The phone's screen width in the picture; its frame and corners follow from it. */
const PHONE_W = 300;
const BEZEL = 11;
/** iOS's status bar, scaled from its 54 pt on a 390 pt screen. */
const STATUS_H = Math.round((54 * PHONE_W) / 390);

/**
 * An iPhone standing at the right, its foot cut off by the bottom edge: a dark frame with a
 * thin metal rim, the status bar with the time and the Dynamic Island, then the page.
 */
function Phone({ screen }: { screen: string }) {
  const r = 46;
  return (
    <div
      style={{
        position: "absolute",
        right: 96,
        top: 64,
        display: "flex",
        flexDirection: "column",
        padding: BEZEL,
        borderRadius: r + BEZEL,
        background: CARD.phone,
        border: `3px solid ${CARD.bezel}`,
        boxShadow: `0 30px 80px ${alpha(PALETTE.black, 0.55)}, 0 0 0 1px ${alpha(PALETTE.white, 0.06)}`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: PHONE_W, borderRadius: r, overflow: "hidden", background: INK }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: STATUS_H, padding: "0 26px 0 30px" }}>
          <span style={{ fontSize: 15, fontWeight: 800, color: "white" }}>9:41</span>
          <div style={{ width: 94, height: 27, borderRadius: 14, background: "black" }} />
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 22, height: 11, borderRadius: 3, border: `1.5px solid ${alpha(PALETTE.white, 0.6)}`, padding: 1.5, display: "flex" }}>
              <div style={{ flex: 1, borderRadius: 1.5, background: "white" }} />
            </div>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page */}
        <img src={screen} width={PHONE_W} height={Math.round((PHONE_W * 1580) / 780)} alt="" />
      </div>
    </div>
  );
}

const asData = async (file: string) => `data:image/jpeg;base64,${await readFile(join(process.cwd(), "assets/og", file), "base64")}`;

export async function shareCard({ photo, shift, title, line, note, phone }: ShareCard) {
  const [backdrop, screen] = await Promise.all([asData(photo), phone ? asData(phone) : null]);
  const words = `${title}${line}${note}匹克坊9:41`;
  const [regular, bold, brand] = await Promise.all([
    loadFont("Chiron GoRound TC", 500, words),
    loadFont("Chiron GoRound TC", 800, words),
    loadFont("Baloo 2", 800, "PickleFun"),
  ]);

  // Moved left, the shot is drawn larger so it still reaches the right edge.
  const wide = SHARE_SIZE.width + Math.max(0, -shift);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK, fontFamily: "GoRound" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page */}
        <img src={backdrop} width={wide} height={Math.round((wide * SHARE_SIZE.height) / SHARE_SIZE.width)} style={{ position: "absolute", top: 0, left: shift }} alt="" />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundImage: `linear-gradient(90deg, ${INK} 0%, ${alpha(INK, 0.94)} 30%, ${alpha(INK, 0.55)} 50%, ${alpha(INK, 0)} 66%)`,
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px", width: 660 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Ball size={64} />
            <div style={{ display: "flex", alignItems: "center", marginLeft: 18 }}>
              <span style={{ fontFamily: "Baloo", fontSize: 44, color: "white" }}>Pickle</span>
              <span style={{ fontFamily: "Baloo", fontSize: 44, color: LIME }}>Fun</span>
              <span style={{ fontSize: 30, fontWeight: 800, color: PALETTE.slate[300], marginLeft: 14, marginTop: 4 }}>匹克坊</span>
            </div>
          </div>
          <div style={{ fontSize: 76, fontWeight: 800, color: "white", lineHeight: 1.1, marginTop: 40 }}>{title}</div>
          <div style={{ fontSize: 38, fontWeight: 800, color: LIME, marginTop: 22 }}>{line}</div>
          <div style={{ fontSize: 24, fontWeight: 500, color: PALETTE.slate[400], marginTop: 18 }}>{note}</div>
        </div>
        {screen && <Phone screen={screen} />}
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "GoRound", data: regular, weight: 500, style: "normal" },
        { name: "GoRound", data: bold, weight: 800, style: "normal" },
        { name: "Baloo", data: brand, weight: 800, style: "normal" },
      ],
    },
  );
}
