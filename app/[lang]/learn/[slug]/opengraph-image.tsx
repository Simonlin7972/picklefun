import { clipSrc } from "@/components/learn/clips";
import { tr } from "@/lib/i18n";
import { articleBySlug, articleText } from "@/lib/learn";
import { shareCard } from "@/lib/shareCard";
import { ARTICLE_NOTE, ARTICLE_SHARE_STILL, articleShareTitle } from "@/lib/shareCopy";
import { shareLang, shareMeta } from "@/lib/shareRoute";

type Props = { params: Promise<{ lang: string; slug: string }> };

async function load(params: Props["params"]) {
  const lang = await shareLang(params);
  const article = articleBySlug((await params).slug);
  const text = article && articleText(article, lang);
  return { lang, article, text };
}

export async function generateImageMetadata({ params }: Props) {
  const { text } = await load(params);
  return shareMeta(text?.title ?? "PickleFun");
}

/** The article's name and question over its still from the 3D court. */
export default async function Image({ params }: Props) {
  const { lang, article, text } = await load(params);
  if (!article || !text) return new Response("Not found", { status: 404 });
  const still = ARTICLE_SHARE_STILL[article.slug] ?? article.cover;
  return shareCard({
    photo: `public${clipSrc(still, "jpg")}`,
    // Drawn larger and moved left, so the far half of the court, where the still's play ends, sits clear of the words.
    shift: -160,
    ...articleShareTitle(text.title),
    note: tr(ARTICLE_NOTE, lang),
    lang,
  });
}
