import type { ArticleText } from "@/lib/learn";
import type { WrittenLang } from "@/lib/learnMeta";
import { TWO_BOUNCE_ZH } from "./two-bounce-rule/zh";

/** Every article's text, by slug and language. Each language here is listed in the article's `written`. */
export const TEXTS: Record<string, Partial<Record<WrittenLang, ArticleText>>> = {
  "two-bounce-rule": { zh: TWO_BOUNCE_ZH },
};
