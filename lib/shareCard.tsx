import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { LOGO_HOLES } from "@/components/ui/Logo";
import { isChinese, type Lang } from "@/lib/i18n";
import { koreanFont } from "@/lib/koreanFont";
import { alpha, BRAND, CARD, COLOR, PALETTE } from "@/lib/tokens";

/**
 * The share picture of a page, in the look of the site's own: the 3D court on the right,
 * fading into the dark on the left, where the logo, the page's name and a line about it sit.
 * Every page's picture is drawn by this one template, so a link from any part of the site
 * looks like the rest. The court shots are taken from the running site by promo/tools/og.mjs
 * and kept in assets/og; the articles use their own stills.
 */

export const SHARE_SIZE = { width: 1200, height: 630 };
/** Sent as a JPEG: the court shot makes a PNG of it close to 1 MB, too big for some chat apps' previews. */
export const SHARE_TYPE = "image/jpeg";

/**
 * The face each language is drawn in, as on the rules card: the rounded one, which also has the
 * Vietnamese and Spanish letters; a rounded Japanese face; a face drawn for Simplified Chinese;
 * and the site's rounded Korean face, read from the project rather than Google.
 */
const FACE: Record<Lang, string> = {
  zh: "Chiron GoRound TC",
  en: "Chiron GoRound TC",
  vi: "Chiron GoRound TC",
  es: "Chiron GoRound TC",
  ja: "M PLUS Rounded 1c",
  "zh-Hans": "Noto Sans SC",
  ko: "NanumSquareRound",
};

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
  /** The court shot, a JPEG, from the project's root: a 1200 × 630 one in assets/og, or an article's still. */
  photo: string;
  /** How far right to move the shot, so what it is of sits clear of the words (or of the phone, moved left). */
  shift: number;
  title: string;
  line: string;
  /** Small print under the line. */
  note: string;
  /** The language the words are in; Traditional Chinese if not given. */
  lang?: Lang;
  /** A screenshot of the page on a phone (390 pt wide, from the project's root), shown in an iPhone over the court. */
  phone?: string;
  /** A portrait picture of what the page gives you (the rules card), laid over the court like a sheet of paper. */
  sheet?: Buffer;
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

/** A portrait sheet standing at the right, tilted a little, its foot cut off by the bottom edge. */
function Sheet({ src, ratio }: { src: string; ratio: number }) {
  const w = 340;
  return (
    <div
      style={{
        position: "absolute",
        right: 110,
        top: 70,
        display: "flex",
        borderRadius: 18,
        overflow: "hidden",
        transform: "rotate(3deg)",
        boxShadow: `0 30px 80px ${alpha(PALETTE.black, 0.55)}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page */}
      <img src={src} width={w} height={Math.round(w * ratio)} alt="" />
    </div>
  );
}

const asData = async (file: string) => `data:image/jpeg;base64,${await readFile(join(process.cwd(), file), "base64")}`;

/** The court shot, cut to the picture's shape: an article's 16:9 still would otherwise be stretched. */
const backdropOf = async (file: string) =>
  `data:image/jpeg;base64,${(await sharp(join(process.cwd(), file)).resize(SHARE_SIZE.width, SHARE_SIZE.height, { fit: "cover" }).jpeg({ quality: 90 }).toBuffer()).toString("base64")}`;

/** Room for the words beside the court: the column's width less its padding. */
const ROOM = 516;

/** How wide a line is in ems: a Chinese or Japanese character is about as wide as it is tall, a Latin letter a little over half that. */
const ems = (text: string) => [...text].reduce((n, c) => n + (/[\u2E80-\uFFEF]/.test(c) ? 1 : c === " " ? 0.28 : 0.56), 0);

/** The title as large as fits on one line, up to the most it is ever drawn. */
const titleSize = (title: string) => Math.max(52, Math.min(76, Math.floor(ROOM / ems(title))));

/**
 * The line under it a little smaller when that keeps it on one line (a long Chinese question);
 * a line that would need to shrink much further wraps instead, as English and Spanish do.
 */
function lineSize(line: string) {
  const fit = Math.floor(ROOM / ems(line));
  return fit >= 32 ? Math.min(38, fit) : 38;
}

/** A drawn picture, sent as the route's response. */
export const sharePicture = (jpeg: Uint8Array<ArrayBuffer>) => new Response(jpeg, { headers: { "content-type": SHARE_TYPE } });

/**
 * A page's share picture, drawn once and kept. With Cache Components the image routes are
 * prerendered (the ones under app/[lang] on their first request), and reading the court shot,
 * a font or running sharp outside a cache stops that prerender, so the route answered 500.
 * Drawn inside "use cache", the whole picture is one cached value. A rules sheet is a picture
 * of its own, so that route caches its drawing itself, with drawShareCard.
 */
export async function shareCard(card: Omit<ShareCard, "sheet">): Promise<Response> {
  return sharePicture(await cachedShareCard(card));
}

async function cachedShareCard(card: Omit<ShareCard, "sheet">): Promise<Uint8Array<ArrayBuffer>> {
  "use cache";
  cacheLife("max");
  return drawShareCard(card);
}

/** The picture as JPEG bytes, not cached: call it from inside a "use cache" function. */
export async function drawShareCard({ photo, shift, title, line, note, lang = "zh", phone, sheet }: ShareCard): Promise<Uint8Array<ArrayBuffer>> {
  const [backdrop, screen] = await Promise.all([backdropOf(photo), phone ? asData(phone) : null]);
  const brandTag = isChinese(lang) ? "匹克坊" : null;
  const words = `${title}${line}${note}${brandTag ?? ""}9:41`;
  const face = FACE[lang];
  const [regular, bold, brand] = await Promise.all([
    lang === "ko" ? koreanFont(500) : loadFont(face, 500, words),
    lang === "ko" ? koreanFont(800) : loadFont(face, 800, words),
    loadFont("Baloo 2", 800, "PickleFun"),
  ]);
  const card = sheet ? await sharp(sheet).resize({ width: 680 }).png().toBuffer({ resolveWithObject: true }) : null;

  // Moved left, the shot is drawn larger so it still reaches the right edge.
  const wide = SHARE_SIZE.width + Math.max(0, -shift);

  const picture = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK, fontFamily: "Face" }}>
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
              {brandTag && <span style={{ fontSize: 30, fontWeight: 800, color: PALETTE.slate[300], marginLeft: 14, marginTop: 4 }}>{brandTag}</span>}
            </div>
          </div>
          <div style={{ fontSize: titleSize(title), fontWeight: 800, color: "white", lineHeight: 1.1, marginTop: 40 }}>{title}</div>
          <div style={{ fontSize: lineSize(line), fontWeight: 800, color: LIME, lineHeight: 1.25, marginTop: 22 }}>{line}</div>
          <div style={{ fontSize: 24, fontWeight: 500, color: PALETTE.slate[400], lineHeight: 1.4, marginTop: 18 }}>{note}</div>
        </div>
        {screen && <Phone screen={screen} />}
        {card && <Sheet src={`data:image/png;base64,${card.data.toString("base64")}`} ratio={card.info.height / card.info.width} />}
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "Face", data: regular, weight: 500, style: "normal" },
        { name: "Face", data: bold, weight: 800, style: "normal" },
        { name: "Baloo", data: brand, weight: 800, style: "normal" },
      ],
    },
  );
  const jpeg = await sharp(Buffer.from(await picture.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Uint8Array(jpeg);
}
