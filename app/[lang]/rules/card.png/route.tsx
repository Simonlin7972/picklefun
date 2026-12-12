import { ImageResponse } from "next/og";
import { CARD_FOOTER, CARD_SUB, CARD_TITLE, cardText, RULE_SECTIONS } from "@/lib/rulesCard";
import { ENABLED_LOCALES, langOfSlug, tr, type Lang } from "@/lib/i18n";
import { koreanFont } from "@/lib/koreanFont";
import { BRAND, COLOR, PALETTE } from "@/lib/tokens";

const WIDTH = 1080;
/** Each language takes its own room: Chinese is the most compact, Japanese the longest. */
const HEIGHT: Record<Lang, number> = { zh: 1440, "zh-Hans": 1440, en: 1600, vi: 1760, es: 1760, ja: 1800, ko: 1600 };

/**
 * The face each card is drawn in, as on the site: the rounded one, which also has the
 * Vietnamese and Spanish letters; a rounded Japanese face for Japanese; a face drawn for
 * Simplified Chinese; and for Korean the site's NanumSquareRound, read from the project.
 */
const FONT: Record<Lang, string> = {
  zh: "Chiron GoRound TC",
  en: "Chiron GoRound TC",
  vi: "Chiron GoRound TC",
  es: "Chiron GoRound TC",
  ja: "M PLUS Rounded 1c",
  "zh-Hans": "Noto Sans SC",
  ko: "NanumSquareRound",
};

// Every language's card is drawn at build time.
export function generateStaticParams() {
  return ENABLED_LOCALES.map((l) => ({ lang: l.slug }));
}

/**
 * A face at one weight, cut down to just the characters the card uses, so a Chinese font
 * stays small. Google sends TrueType to a client that does not ask for anything newer.
 */
async function loadFont(family: string, text: string, weight: number): Promise<ArrayBuffer> {
  "use cache";
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family.replaceAll(" ", "+")}:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error("No TrueType font in the Google Fonts response");
  return fetch(url).then((r) => r.arrayBuffer());
}

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/rules/card.png">) {
  const lang = langOfSlug((await params).lang);
  if (!lang) return new Response("Not found", { status: 404 });
  const text = cardText(lang);
  const [regular, bold] = await Promise.all(
    lang === "ko"
      ? [koreanFont(500), koreanFont(800)]
      : [loadFont(FONT[lang], text, 500), loadFont(FONT[lang], text, 800)],
  );

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PALETTE.slate[100], padding: 48, fontFamily: "GoRound", wordBreak: lang === "ko" ? "keep-all" : "normal" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "white", borderRadius: 40, padding: "52px 60px" }}>
          <div style={{ display: "flex", alignItems: "center", paddingBottom: 30, borderBottom: `2px solid ${PALETTE.slate[200]}` }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                backgroundImage: `radial-gradient(circle at 36% 30%, ${BRAND.logoLight}, ${BRAND.logoBase} 45%, ${BRAND.logoShade})`,
                marginRight: 26,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 50, fontWeight: 800, color: PALETTE.slate[900], lineHeight: 1.15 }}>{tr(CARD_TITLE, lang)}</div>
              <div style={{ display: "flex", fontSize: 24, color: PALETTE.slate[500], marginTop: 6 }}>
                <span style={{ fontWeight: 800, color: PALETTE.slate[700] }}>Pickle</span>
                <span style={{ fontWeight: 800, color: COLOR.accentOnLight }}>Fun</span>
                <span style={{ marginLeft: 10 }}>· {tr(CARD_SUB, lang)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between", paddingTop: 30 }}>
            {RULE_SECTIONS.map((section) => (
              <div key={section.id} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 800, color: PALETTE.slate[900] }}>
                  <div style={{ width: 9, height: 32, borderRadius: 5, background: section.color, marginRight: 14 }} />
                  {tr(section.title, lang)}
                </div>
                {section.points.map((point) => (
                  <div key={point.en} style={{ display: "flex", fontSize: 24, lineHeight: 1.45, color: PALETTE.slate[700], marginTop: 6 }}>
                    <div style={{ width: 9, height: 9, borderRadius: 5, background: section.color, marginTop: 14, marginRight: 14, flexShrink: 0 }} />
                    <div style={{ display: "flex", flex: 1 }}>{tr(point, lang)}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", fontSize: 20, color: PALETTE.slate[400], marginTop: 26, paddingTop: 18, borderTop: `2px solid ${PALETTE.slate[200]}` }}>
            {tr(CARD_FOOTER, lang)}
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT[lang],
      fonts: [
        { name: "GoRound", data: regular, weight: 500, style: "normal" },
        { name: "GoRound", data: bold, weight: 800, style: "normal" },
      ],
    },
  );
}
