import type { ArticleText } from "@/lib/learn";
import type { WrittenLang } from "@/lib/learnMeta";
import { FAULTS_EN } from "./faults/en";
import { FAULTS_ZH } from "./faults/zh";
import { KITCHEN_RULE_EN } from "./kitchen-rule/en";
import { KITCHEN_RULE_ZH } from "./kitchen-rule/zh";
import { PICKLEBALL_RULES_EN } from "./pickleball-rules/en";
import { PICKLEBALL_RULES_ZH } from "./pickleball-rules/zh";
import { SCORING_EN } from "./scoring/en";
import { SCORING_ZH } from "./scoring/zh";
import { SERVE_RULES_EN } from "./serve-rules/en";
import { SERVE_RULES_ZH } from "./serve-rules/zh";
import { TWO_BOUNCE_EN } from "./two-bounce-rule/en";
import { TWO_BOUNCE_ZH } from "./two-bounce-rule/zh";

/** Every article's text, by slug and language. Each language here is listed in the article's `written`. */
export const TEXTS: Record<string, Partial<Record<WrittenLang, ArticleText>>> = {
  "pickleball-rules": { zh: PICKLEBALL_RULES_ZH, en: PICKLEBALL_RULES_EN },
  scoring: { zh: SCORING_ZH, en: SCORING_EN },
  "kitchen-rule": { zh: KITCHEN_RULE_ZH, en: KITCHEN_RULE_EN },
  "two-bounce-rule": { zh: TWO_BOUNCE_ZH, en: TWO_BOUNCE_EN },
  "serve-rules": { zh: SERVE_RULES_ZH, en: SERVE_RULES_EN },
  faults: { zh: FAULTS_ZH, en: FAULTS_EN },
};
