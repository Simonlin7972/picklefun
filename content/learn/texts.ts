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
import { RULE_CHANGES_EN } from "./rule-changes/en";
import { RULE_CHANGES_ES } from "./rule-changes/es";
import { RULE_CHANGES_JA } from "./rule-changes/ja";
import { RULE_CHANGES_KO } from "./rule-changes/ko";
import { RULE_CHANGES_VI } from "./rule-changes/vi";
import { RULE_CHANGES_ZH } from "./rule-changes/zh";
import { SINGLES_RULES_EN } from "./singles-rules/en";
import { SINGLES_RULES_ES } from "./singles-rules/es";
import { SINGLES_RULES_JA } from "./singles-rules/ja";
import { SINGLES_RULES_KO } from "./singles-rules/ko";
import { SINGLES_RULES_VI } from "./singles-rules/vi";
import { SINGLES_RULES_ZH } from "./singles-rules/zh";
import { RALLY_SCORING_EN } from "./rally-scoring/en";
import { RALLY_SCORING_ES } from "./rally-scoring/es";
import { RALLY_SCORING_JA } from "./rally-scoring/ja";
import { RALLY_SCORING_KO } from "./rally-scoring/ko";
import { RALLY_SCORING_VI } from "./rally-scoring/vi";
import { RALLY_SCORING_ZH } from "./rally-scoring/zh";
import { COURT_DIMENSIONS_EN } from "./court-dimensions/en";
import { COURT_DIMENSIONS_ES } from "./court-dimensions/es";
import { COURT_DIMENSIONS_JA } from "./court-dimensions/ja";
import { COURT_DIMENSIONS_KO } from "./court-dimensions/ko";
import { COURT_DIMENSIONS_VI } from "./court-dimensions/vi";
import { COURT_DIMENSIONS_ZH } from "./court-dimensions/zh";
import { WHAT_IS_PICKLEBALL_EN } from "./what-is-pickleball/en";
import { WHAT_IS_PICKLEBALL_ES } from "./what-is-pickleball/es";
import { WHAT_IS_PICKLEBALL_JA } from "./what-is-pickleball/ja";
import { WHAT_IS_PICKLEBALL_KO } from "./what-is-pickleball/ko";
import { WHAT_IS_PICKLEBALL_VI } from "./what-is-pickleball/vi";
import { WHAT_IS_PICKLEBALL_ZH } from "./what-is-pickleball/zh";
import { VS_TENNIS_BADMINTON_EN } from "./vs-tennis-badminton/en";
import { VS_TENNIS_BADMINTON_ES } from "./vs-tennis-badminton/es";
import { VS_TENNIS_BADMINTON_JA } from "./vs-tennis-badminton/ja";
import { VS_TENNIS_BADMINTON_KO } from "./vs-tennis-badminton/ko";
import { VS_TENNIS_BADMINTON_VI } from "./vs-tennis-badminton/vi";
import { VS_TENNIS_BADMINTON_ZH } from "./vs-tennis-badminton/zh";
import { GLOSSARY_EN } from "./glossary/en";
import { GLOSSARY_ES } from "./glossary/es";
import { GLOSSARY_JA } from "./glossary/ja";
import { GLOSSARY_KO } from "./glossary/ko";
import { GLOSSARY_VI } from "./glossary/vi";
import { GLOSSARY_ZH } from "./glossary/zh";
import { DINK_EN } from "./dink/en";
import { DINK_ES } from "./dink/es";
import { DINK_JA } from "./dink/ja";
import { DINK_KO } from "./dink/ko";
import { DINK_VI } from "./dink/vi";
import { DINK_ZH } from "./dink/zh";
import { THIRD_SHOT_DROP_EN } from "./third-shot-drop/en";
import { THIRD_SHOT_DROP_ES } from "./third-shot-drop/es";
import { THIRD_SHOT_DROP_JA } from "./third-shot-drop/ja";
import { THIRD_SHOT_DROP_KO } from "./third-shot-drop/ko";
import { THIRD_SHOT_DROP_VI } from "./third-shot-drop/vi";
import { THIRD_SHOT_DROP_ZH } from "./third-shot-drop/zh";

/** Every article's text, by slug and language. Each language here is listed in the article's `written`. */
export const TEXTS: Record<string, Partial<Record<WrittenLang, ArticleText>>> = {
  "pickleball-rules": { zh: PICKLEBALL_RULES_ZH, en: PICKLEBALL_RULES_EN, ja: PICKLEBALL_RULES_JA, vi: PICKLEBALL_RULES_VI, es: PICKLEBALL_RULES_ES, ko: PICKLEBALL_RULES_KO },
  scoring: { zh: SCORING_ZH, en: SCORING_EN, ja: SCORING_JA, vi: SCORING_VI, es: SCORING_ES, ko: SCORING_KO },
  "kitchen-rule": { zh: KITCHEN_RULE_ZH, en: KITCHEN_RULE_EN, ja: KITCHEN_RULE_JA, vi: KITCHEN_RULE_VI, es: KITCHEN_RULE_ES, ko: KITCHEN_RULE_KO },
  "two-bounce-rule": { zh: TWO_BOUNCE_ZH, en: TWO_BOUNCE_EN, ja: TWO_BOUNCE_JA, vi: TWO_BOUNCE_VI, es: TWO_BOUNCE_ES, ko: TWO_BOUNCE_KO },
  "serve-rules": { zh: SERVE_RULES_ZH, en: SERVE_RULES_EN, ja: SERVE_RULES_JA, vi: SERVE_RULES_VI, es: SERVE_RULES_ES, ko: SERVE_RULES_KO },
  faults: { zh: FAULTS_ZH, en: FAULTS_EN, ja: FAULTS_JA, vi: FAULTS_VI, es: FAULTS_ES, ko: FAULTS_KO },
  "rule-changes": { zh: RULE_CHANGES_ZH, en: RULE_CHANGES_EN, ja: RULE_CHANGES_JA, vi: RULE_CHANGES_VI, es: RULE_CHANGES_ES, ko: RULE_CHANGES_KO },
  "singles-rules": { zh: SINGLES_RULES_ZH, en: SINGLES_RULES_EN, ja: SINGLES_RULES_JA, vi: SINGLES_RULES_VI, es: SINGLES_RULES_ES, ko: SINGLES_RULES_KO },
  "rally-scoring": { zh: RALLY_SCORING_ZH, en: RALLY_SCORING_EN, ja: RALLY_SCORING_JA, vi: RALLY_SCORING_VI, es: RALLY_SCORING_ES, ko: RALLY_SCORING_KO },
  "court-dimensions": { zh: COURT_DIMENSIONS_ZH, en: COURT_DIMENSIONS_EN, ja: COURT_DIMENSIONS_JA, vi: COURT_DIMENSIONS_VI, es: COURT_DIMENSIONS_ES, ko: COURT_DIMENSIONS_KO },
  "what-is-pickleball": { zh: WHAT_IS_PICKLEBALL_ZH, en: WHAT_IS_PICKLEBALL_EN, ja: WHAT_IS_PICKLEBALL_JA, vi: WHAT_IS_PICKLEBALL_VI, es: WHAT_IS_PICKLEBALL_ES, ko: WHAT_IS_PICKLEBALL_KO },
  "vs-tennis-badminton": { zh: VS_TENNIS_BADMINTON_ZH, en: VS_TENNIS_BADMINTON_EN, ja: VS_TENNIS_BADMINTON_JA, vi: VS_TENNIS_BADMINTON_VI, es: VS_TENNIS_BADMINTON_ES, ko: VS_TENNIS_BADMINTON_KO },
  glossary: { zh: GLOSSARY_ZH, en: GLOSSARY_EN, ja: GLOSSARY_JA, vi: GLOSSARY_VI, es: GLOSSARY_ES, ko: GLOSSARY_KO },
  dink: { zh: DINK_ZH, en: DINK_EN, ja: DINK_JA, vi: DINK_VI, es: DINK_ES, ko: DINK_KO },
  "third-shot-drop": { zh: THIRD_SHOT_DROP_ZH, en: THIRD_SHOT_DROP_EN, ja: THIRD_SHOT_DROP_JA, vi: THIRD_SHOT_DROP_VI, es: THIRD_SHOT_DROP_ES, ko: THIRD_SHOT_DROP_KO },
};
