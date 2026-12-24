import { cacheLife } from "next/cache";
import { tr } from "@/lib/i18n";
import { drawShareCard, sharePicture } from "@/lib/shareCard";
import { RULES_SHARE } from "@/lib/shareCopy";
import { shareLang, shareMeta, shareWords } from "@/lib/shareRoute";
import { GET as drawRulesCard } from "./card.png/route";

type Props = { params: Promise<{ lang: string }> };

export async function generateImageMetadata({ params }: Props) {
  return shareMeta(tr(RULES_SHARE.alt, await shareLang(params)));
}

/** The court with the page's own rules card laid over it, in the page's language. */
export default async function Image({ params }: Props) {
  return sharePicture(await rulesPicture((await params).lang));
}

/** Drawn once per language and kept, as lib/shareCard.tsx says why. */
async function rulesPicture(slug: string): Promise<Uint8Array<ArrayBuffer>> {
  "use cache";
  cacheLife("max");
  const card = await drawRulesCard(new Request("http://localhost/rules/card.png"), { params: Promise.resolve({ lang: slug }) });
  return drawShareCard({
    photo: "public/learn/media/kitchen-inside.jpg",
    shift: 40,
    sheet: Buffer.from(await card.arrayBuffer()),
    ...shareWords(RULES_SHARE, await shareLang({ lang: slug })),
  });
}
