import { DEFAULT_LANG, langOfSlug, tr, type Lang } from "./i18n";
import { SHARE_SIZE, SHARE_TYPE } from "./shareCard";
import type { ShareText } from "./shareCopy";

/**
 * The pieces each page's opengraph-image and twitter-image routes share. Each route draws one
 * picture per language, under the id "card", so its alt text can be in the page's language.
 */
export const SHARE_ID = "card";

/** The page's language from the route's params, which come as a promise or as they are. */
export async function shareLang(params: Promise<{ lang: string }> | { lang: string }): Promise<Lang> {
  return langOfSlug((await params).lang) ?? DEFAULT_LANG;
}

export function shareMeta(alt: string) {
  return [{ id: SHARE_ID, alt, size: SHARE_SIZE, contentType: SHARE_TYPE }];
}

/** A page's words for its picture, in its language. */
export const shareWords = (text: ShareText, lang: Lang) => ({
  title: tr(text.title, lang),
  line: tr(text.line, lang),
  note: tr(text.note, lang),
  lang,
});
