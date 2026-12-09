import { ImageResponse } from "next/og";
import { CARD_FOOTER, CARD_SUB, CARD_TITLE, cardText, RULE_SECTIONS } from "@/lib/rulesCard";
import type { Lang } from "@/lib/zones";

const LANGS: Lang[] = ["zh", "en"];
const WIDTH = 1080;
/** Chinese is more compact than English, so its card is a little shorter. */
const HEIGHT: Record<Lang, number> = { zh: 1440, en: 1600 };

// Both cards are drawn at build time.
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

/**
 * The site's rounded typeface at one weight, cut down to just the characters the card
 * uses, so a Chinese font stays small. Google sends TrueType to a client that does not
 * ask for anything newer.
 */
async function loadFont(text: string, weight: number): Promise<ArrayBuffer> {
  "use cache";
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error("No TrueType font in the Google Fonts response");
  return fetch(url).then((r) => r.arrayBuffer());
}

export async function GET(_request: Request, { params }: RouteContext<"/rules/[lang]/card.png">) {
  const { lang: raw } = await params;
  if (!(LANGS as string[]).includes(raw)) return new Response("Not found", { status: 404 });
  const lang = raw as Lang;
  const text = cardText(lang);
  const [regular, bold] = await Promise.all([loadFont(text, 500), loadFont(text, 800)]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f1f5f9", padding: 48, fontFamily: "GoRound" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "white", borderRadius: 40, padding: "52px 60px" }}>
          <div style={{ display: "flex", alignItems: "center", paddingBottom: 30, borderBottom: "2px solid #e2e8f0" }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                backgroundImage: "radial-gradient(circle at 36% 30%, #ecfccb, #bef264 45%, #84cc16)",
                marginRight: 26,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 50, fontWeight: 800, color: "#0f172a", lineHeight: 1.15 }}>{CARD_TITLE[lang]}</div>
              <div style={{ display: "flex", fontSize: 24, color: "#64748b", marginTop: 6 }}>
                <span style={{ fontWeight: 800, color: "#334155" }}>Pickle</span>
                <span style={{ fontWeight: 800, color: "#65a30d" }}>Fun</span>
                <span style={{ marginLeft: 10 }}>· {CARD_SUB[lang]}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between", paddingTop: 30 }}>
            {RULE_SECTIONS.map((section) => (
              <div key={section.id} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 800, color: "#0f172a" }}>
                  <div style={{ width: 9, height: 32, borderRadius: 5, background: section.color, marginRight: 14 }} />
                  {section.title[lang]}
                </div>
                {section.points.map((point) => (
                  <div key={point.en} style={{ display: "flex", fontSize: 24, lineHeight: 1.45, color: "#334155", marginTop: 6 }}>
                    <div style={{ width: 9, height: 9, borderRadius: 5, background: section.color, marginTop: 14, marginRight: 14, flexShrink: 0 }} />
                    <div style={{ display: "flex", flex: 1 }}>{point[lang]}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", fontSize: 20, color: "#94a3b8", marginTop: 26, paddingTop: 18, borderTop: "2px solid #e2e8f0" }}>
            {CARD_FOOTER[lang]}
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
