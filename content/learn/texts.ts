import type { ArticleText } from "@/lib/learn";
import type { WrittenLang } from "@/lib/learnMeta";
import { FAULTS_EN } from "./faults/en";
import { FAULTS_ES } from "./faults/es";
import { FAULTS_JA } from "./faults/ja";
import { FAULTS_KO } from "./faults/ko";
import { FAULTS_VI } from "./faults/vi";
import { FAULTS_ZH } from "./faults/zh";
import { KITCHEN_RULE_EN } from "./kitchen-rule/en";
import { KITCHEN_RULE_ES } from "./kitchen-rule/es";
import { KITCHEN_RULE_JA } from "./kitchen-rule/ja";
import { KITCHEN_RULE_KO } from "./kitchen-rule/ko";
import { KITCHEN_RULE_VI } from "./kitchen-rule/vi";
import { KITCHEN_RULE_ZH } from "./kitchen-rule/zh";
import { PICKLEBALL_RULES_EN } from "./pickleball-rules/en";
import { PICKLEBALL_RULES_ES } from "./pickleball-rules/es";
import { PICKLEBALL_RULES_JA } from "./pickleball-rules/ja";
import { PICKLEBALL_RULES_KO } from "./pickleball-rules/ko";
import { PICKLEBALL_RULES_VI } from "./pickleball-rules/vi";
import { PICKLEBALL_RULES_ZH } from "./pickleball-rules/zh";
import { SCORING_EN } from "./scoring/en";
import { SCORING_ES } from "./scoring/es";
import { SCORING_JA } from "./scoring/ja";
import { SCORING_KO } from "./scoring/ko";
import { SCORING_VI } from "./scoring/vi";
import { SCORING_ZH } from "./scoring/zh";
import { SERVE_RULES_EN } from "./serve-rules/en";
import { SERVE_RULES_ES } from "./serve-rules/es";
import { SERVE_RULES_JA } from "./serve-rules/ja";
import { SERVE_RULES_KO } from "./serve-rules/ko";
import { SERVE_RULES_VI } from "./serve-rules/vi";
import { SERVE_RULES_ZH } from "./serve-rules/zh";
import { TWO_BOUNCE_EN } from "./two-bounce-rule/en";
import { TWO_BOUNCE_ES } from "./two-bounce-rule/es";
import { TWO_BOUNCE_JA } from "./two-bounce-rule/ja";
import { TWO_BOUNCE_KO } from "./two-bounce-rule/ko";
import { TWO_BOUNCE_VI } from "./two-bounce-rule/vi";
import { TWO_BOUNCE_ZH } from "./two-bounce-rule/zh";

/** Every article's text, by slug and language. Each language here is listed in the article's `written`. */
export const TEXTS: Record<string, Partial<Record<WrittenLang, ArticleText>>> = {
  "pickleball-rules": { zh: PICKLEBALL_RULES_ZH, en: PICKLEBALL_RULES_EN, ja: PICKLEBALL_RULES_JA, vi: PICKLEBALL_RULES_VI, es: PICKLEBALL_RULES_ES, ko: PICKLEBALL_RULES_KO },
  scoring: { zh: SCORING_ZH, en: SCORING_EN, ja: SCORING_JA, vi: SCORING_VI, es: SCORING_ES, ko: SCORING_KO },
  "kitchen-rule": { zh: KITCHEN_RULE_ZH, en: KITCHEN_RULE_EN, ja: KITCHEN_RULE_JA, vi: KITCHEN_RULE_VI, es: KITCHEN_RULE_ES, ko: KITCHEN_RULE_KO },
  "two-bounce-rule": { zh: TWO_BOUNCE_ZH, en: TWO_BOUNCE_EN, ja: TWO_BOUNCE_JA, vi: TWO_BOUNCE_VI, es: TWO_BOUNCE_ES, ko: TWO_BOUNCE_KO },
  "serve-rules": { zh: SERVE_RULES_ZH, en: SERVE_RULES_EN, ja: SERVE_RULES_JA, vi: SERVE_RULES_VI, es: SERVE_RULES_ES, ko: SERVE_RULES_KO },
  faults: { zh: FAULTS_ZH, en: FAULTS_EN, ja: FAULTS_JA, vi: FAULTS_VI, es: FAULTS_ES, ko: FAULTS_KO },
};
