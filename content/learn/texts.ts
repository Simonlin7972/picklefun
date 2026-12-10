import type { ArticleText } from "@/lib/learn";
import type { WrittenLang } from "@/lib/learnMeta";
import { FAULTS_ZH } from "./faults/zh";
import { KITCHEN_RULE_ZH } from "./kitchen-rule/zh";
import { PICKLEBALL_RULES_ZH } from "./pickleball-rules/zh";
import { SCORING_ZH } from "./scoring/zh";
import { SERVE_RULES_ZH } from "./serve-rules/zh";
import { TWO_BOUNCE_ZH } from "./two-bounce-rule/zh";

/** Every article's text, by slug and language. Each language here is listed in the article's `written`. */
export const TEXTS: Record<string, Partial<Record<WrittenLang, ArticleText>>> = {
  "pickleball-rules": { zh: PICKLEBALL_RULES_ZH },
  scoring: { zh: SCORING_ZH },
  "kitchen-rule": { zh: KITCHEN_RULE_ZH },
  "two-bounce-rule": { zh: TWO_BOUNCE_ZH },
  "serve-rules": { zh: SERVE_RULES_ZH },
  faults: { zh: FAULTS_ZH },
};
