import type { Bilingual, Lang } from "./zones";
import { tr } from "@/lib/i18n";

/** The rules on one card: what a beginner needs on court, and nothing more. */

export type RuleSection = { id: string; title: Bilingual; color: string; points: Bilingual[] };

export const CARD_TITLE: Bilingual = { zh: "匹克球規則速查卡", en: "Pickleball rules at a glance" };
/** The page holds the rules and the glossary; the image holds just the rules. */
export const PAGE_TITLE: Bilingual = { zh: "匹克球規則術語速查", en: "Pickleball rules and terms" };

export const CARD_SUB: Bilingual = { zh: "雙打新手版", en: "Doubles, for beginners" };

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: "serve",
    title: { zh: "發球", en: "Serve" },
    color: "#65a30d",
    points: [
      { zh: "下手發球，擊球點在腰部以下。", en: "Serve underhand, hitting the ball below your waist." },
      { zh: "從右邊或左邊，發到對角的發球區。", en: "Serve diagonally into the opposite service court." },
      { zh: "要越過廚房，壓到廚房線算失誤。", en: "Clear the kitchen: landing on the kitchen line is a fault." },
      { zh: "每人只有一次發球機會。擦網落在發球區照打，不重發。", en: "One try per server. A serve that clips the net and lands in is played, not replayed." },
    ],
  },
  {
    id: "bounce",
    title: { zh: "雙彈跳", en: "Two-bounce rule" },
    color: "#0891b2",
    points: [
      { zh: "接發球要等球落地一次才能打。", en: "The return of serve must bounce before it is hit." },
      { zh: "發球方打第三拍前，也要等球落地一次。", en: "The serving side must let the third shot bounce too." },
      { zh: "兩邊各彈一次之後，才可以截擊（球沒落地就打）。", en: "After one bounce on each side, volleys are allowed." },
    ],
  },
  {
    id: "kitchen",
    title: { zh: "廚房（非截擊區）", en: "Kitchen (non-volley zone)" },
    color: "#ca8a04",
    points: [
      { zh: "網前 2.13 公尺內，腳踩在裡面或線上時不能截擊。", en: "The 7 ft by the net: no volleying with a foot in it or on its line." },
      { zh: "截擊後衝進廚房也算犯規，球打完了也一樣。", en: "Stepping in from the momentum of a volley is a fault, even after the rally ends." },
      { zh: "球落地後可以進廚房打，打完退回線後。", en: "You may step in to hit a ball that has bounced. Step back out after." },
    ],
  },
  {
    id: "score",
    title: { zh: "計分", en: "Scoring" },
    color: "#ea580c",
    points: [
      { zh: "只有發球方贏球才得分，先到 11 分、領先 2 分獲勝。", en: "Only the serving team scores. First to 11, winning by 2." },
      { zh: "報分：發球方分數－接球方分數－第幾發球員，例如 4-2-1。", en: "Call: serving score, receiving score, server number, e.g. 4-2-1." },
      { zh: "兩位發球員都輸球才換發；開局 0-0-2 只有一位。", en: "The serve passes after both servers lose a rally; the game opens at 0-0-2 with one." },
      { zh: "得分後發球員換邊繼續發；分數偶數時，第一位發球員在右邊。", en: "After a point the server switches sides. Even score: the starting server is on the right." },
    ],
  },
  {
    id: "lines",
    title: { zh: "界線與失誤", en: "Lines and faults" },
    color: "#dc2626",
    points: [
      { zh: "壓線算界內（發球壓廚房線除外）。", en: "A ball on the line is in (except a serve on the kitchen line)." },
      { zh: "球落地才算出界。落地前被球打到身體，算你失誤。", en: "A ball is out only once it lands out. If it hits you first, you lose the rally." },
      { zh: "同一邊落地兩次、打到網子沒過、打出界，都是失誤。", en: "Two bounces on one side, into the net, or out: all faults." },
    ],
  },
];

export const CARD_FOOTER: Bilingual = { zh: "PickleFun 匹克坊 · picklefun.vercel.app", en: "PickleFun · picklefun.vercel.app" };

/** Every character the card prints in a language, so the font can be fetched for just those. */
export function cardText(lang: Lang): string {
  const parts = [CARD_TITLE, CARD_SUB, CARD_FOOTER, ...RULE_SECTIONS.flatMap((s) => [s.title, ...s.points])];
  return parts.map((p) => tr(p, lang)).join("") + "PickleFun0123456789-–·.:";
}
