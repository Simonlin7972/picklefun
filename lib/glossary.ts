import type { ChapterId } from "./store";
import type { Bilingual, ZoneId } from "./zones";

export type TermGroup = "court" | "shots" | "rules" | "scoring";

export type Term = {
  id: string;
  term: Bilingual;
  def: Bilingual;
  group: TermGroup;
  /** A part of the court to highlight for this term. */
  zone?: ZoneId;
  /** The chapter that demonstrates this term. */
  chapter?: ChapterId;
};

export const TERM_GROUPS: { id: TermGroup; label: Bilingual }[] = [
  { id: "court", label: { zh: "場地", en: "Court" } },
  { id: "shots", label: { zh: "擊球", en: "Shots" } },
  { id: "rules", label: { zh: "規則", en: "Rules" } },
  { id: "scoring", label: { zh: "計分", en: "Scoring" } },
];

export const TERMS: Term[] = [
  // Court
  {
    id: "kitchen",
    group: "court",
    zone: "kitchen",
    term: { zh: "廚房（非截擊區）", en: "Kitchen (Non-Volley Zone, NVZ)" },
    def: { zh: "球網兩側各 2.13 公尺的區域，站在裡面不能截擊。", en: "The 7 ft zone on each side of the net, where you may not volley." },
  },
  {
    id: "kitchenLine",
    group: "court",
    zone: "nvzLine",
    term: { zh: "廚房線", en: "Kitchen line" },
    def: { zh: "廚房的邊界線，算廚房的一部分。", en: "The line that bounds the kitchen. It counts as part of the kitchen." },
  },
  {
    id: "baseline",
    group: "court",
    zone: "baseline",
    term: { zh: "底線", en: "Baseline" },
    def: { zh: "球場最後面的線，發球要站在它後面。", en: "The line at the back of the court. You serve from behind it." },
  },
  {
    id: "sideline",
    group: "court",
    zone: "sideline",
    term: { zh: "邊線", en: "Sideline" },
    def: { zh: "球場左右兩側的線。", en: "The lines along each side of the court." },
  },
  {
    id: "centerline",
    group: "court",
    zone: "centerline",
    term: { zh: "中線", en: "Centerline" },
    def: { zh: "把後場分成左右兩個發球區的線。", en: "The line that splits the back of the court into two service courts." },
  },
  {
    id: "serviceCourt",
    group: "court",
    zone: "rightService",
    term: { zh: "發球區", en: "Service court" },
    def: {
      zh: "廚房線到底線之間的左右兩塊。右邊叫偶數區，左邊叫奇數區。",
      en: "The two boxes between the kitchen line and the baseline. The right one is the even court, the left one the odd court.",
    },
  },
  // Shots
  {
    id: "serve",
    group: "shots",
    chapter: "serve",
    term: { zh: "發球", en: "Serve" },
    def: { zh: "每一分的第一球，下手打到對角的發球區。", en: "The shot that starts each rally, hit underhand into the diagonal service court." },
  },
  {
    id: "dropServe",
    group: "shots",
    term: { zh: "落地發球", en: "Drop serve" },
    def: { zh: "讓球自然落地彈起後再發，不能用力往下丟。", en: "A serve hit after letting the ball drop and bounce. You may not throw it down." },
  },
  {
    id: "return",
    group: "shots",
    chapter: "bounce",
    term: { zh: "接發球", en: "Return of serve" },
    def: { zh: "把發球打回去的那一拍，一定要等球落地。", en: "The shot that sends the serve back. The serve must bounce first." },
  },
  {
    id: "volley",
    group: "shots",
    chapter: "kitchen",
    term: { zh: "截擊", en: "Volley" },
    def: { zh: "球落地之前直接打。", en: "Hitting the ball out of the air, before it bounces." },
  },
  {
    id: "groundstroke",
    group: "shots",
    term: { zh: "落地擊球", en: "Groundstroke" },
    def: { zh: "球落地彈起之後才打。", en: "Hitting the ball after it has bounced." },
  },
  {
    id: "dink",
    group: "shots",
    chapter: "cases",
    term: { zh: "丁克（小球）", en: "Dink" },
    def: { zh: "在網前輕輕把球推過網，讓它落在對方廚房。", en: "A soft shot from near the net that drops into the opponents' kitchen." },
  },
  {
    id: "thirdDrop",
    group: "shots",
    chapter: "cases",
    term: { zh: "第三拍放小球", en: "Third shot drop" },
    def: {
      zh: "發球方的第二次擊球，輕輕吊進對方廚房，好讓自己上網。",
      en: "The serving side's second hit, lifted softly into the opponents' kitchen so the serving side can come to the net.",
    },
  },
  {
    id: "drive",
    group: "shots",
    term: { zh: "抽球", en: "Drive" },
    def: { zh: "又平又快的用力擊球。", en: "A hard, flat, fast shot." },
  },
  {
    id: "lob",
    group: "shots",
    term: { zh: "高吊球", en: "Lob" },
    def: { zh: "把球打高，越過網前對手的頭頂。", en: "A high shot sent over the head of an opponent at the net." },
  },
  {
    id: "smash",
    group: "shots",
    term: { zh: "殺球", en: "Overhead smash" },
    def: { zh: "把高球由上往下用力扣殺。", en: "A hard downward hit on a high ball." },
  },
  // Rules
  {
    id: "twoBounce",
    group: "rules",
    chapter: "bounce",
    term: { zh: "雙彈跳規則", en: "Two-bounce rule" },
    def: {
      zh: "發球和接發球都要先落地一次，之後才能截擊。",
      en: "The serve and the return must each bounce once before anyone may volley.",
    },
  },
  {
    id: "fault",
    group: "rules",
    term: { zh: "失誤（犯規）", en: "Fault" },
    def: { zh: "任何違反規則、讓這一球結束的情況。", en: "Any rule violation that ends the rally." },
  },
  {
    id: "rally",
    group: "rules",
    term: { zh: "來回球", en: "Rally" },
    def: { zh: "從發球到這一球結束之間的連續對打。", en: "Continuous play from the serve until a fault ends it." },
  },
  {
    id: "deadBall",
    group: "rules",
    term: { zh: "死球", en: "Dead ball" },
    def: { zh: "出現失誤後，這一球就結束了。", en: "The ball after a fault, when the rally is over." },
  },
  {
    id: "lineCall",
    group: "rules",
    chapter: "cases",
    term: { zh: "判線", en: "Line call" },
    def: {
      zh: "判斷球在界內還是界外。壓線算界內，自己這邊的球自己判。",
      en: "Deciding whether a ball was in or out. On the line is in, and each side calls its own lines.",
    },
  },
  {
    id: "doubleBounce",
    group: "rules",
    chapter: "cases",
    term: { zh: "兩跳", en: "Double bounce" },
    def: { zh: "球在同一邊落地兩次，算那一邊失誤。", en: "The ball bouncing twice on one side, a fault for that side." },
  },
  {
    id: "footFault",
    group: "rules",
    term: { zh: "腳步犯規", en: "Foot fault" },
    def: {
      zh: "發球時踩到底線，或截擊時踩到廚房。",
      en: "Touching the baseline while serving, or the kitchen while volleying.",
    },
  },
  {
    id: "momentum",
    group: "rules",
    chapter: "kitchen",
    term: { zh: "慣性", en: "Momentum" },
    def: {
      zh: "截擊後身體往前的衝力。被它帶進廚房也算犯規。",
      en: "Your forward movement after a volley. If it carries you into the kitchen, that is a fault.",
    },
  },
  // Scoring
  {
    id: "sideOutScoring",
    group: "scoring",
    chapter: "score",
    term: { zh: "發球得分制", en: "Side-out scoring" },
    def: { zh: "只有發球方贏球才得分，最常見的計分方式。", en: "Only the serving team can score. This is the usual way to score." },
  },
  {
    id: "sideOut",
    group: "scoring",
    chapter: "score",
    term: { zh: "換發球", en: "Side out" },
    def: { zh: "發球方的發球機會用完，發球權換給對方。", en: "The serving team has lost its serve, and the other team serves." },
  },
  {
    id: "scoreCall",
    group: "scoring",
    chapter: "score",
    term: { zh: "報分", en: "Calling the score" },
    def: {
      zh: "發球前要念三個數字：發球方得分、接球方得分、第幾發球員。",
      en: "Before serving you call three numbers: the serving team's score, the receiving team's score, and the server number.",
    },
  },
  {
    id: "serverNumber",
    group: "scoring",
    chapter: "score",
    term: { zh: "1 號、2 號發球員", en: "First and second server" },
    def: {
      zh: "雙打每隊兩人輪流發球。每次拿到發球權，站右邊的人是 1 號。",
      en: "In doubles both partners serve in turn. Each time a team gets the serve, the player on the right is server 1.",
    },
  },
  {
    id: "zeroZeroTwo",
    group: "scoring",
    chapter: "score",
    term: { zh: "0–0–2", en: "0–0–2" },
    def: {
      zh: "開局的報分。先發球的隊伍只有一位發球員，所以從 2 號開始。",
      en: "The score called to start a game. The first serving team gets only one server, so it starts on server 2.",
    },
  },
  {
    id: "winByTwo",
    group: "scoring",
    chapter: "score",
    term: { zh: "11 分、領先 2 分", en: "To 11, win by 2" },
    def: { zh: "先拿到 11 分而且領先 2 分的隊伍獲勝。", en: "The first team to reach 11 points with a 2-point lead wins." },
  },
  {
    id: "rallyScoring",
    group: "scoring",
    term: { zh: "每球得分制", en: "Rally scoring" },
    def: { zh: "不管誰發球，贏球就得分。部分比賽採用。", en: "Whoever wins the rally scores, whoever served. Some events use it." },
  },
  {
    id: "pickled",
    group: "scoring",
    term: { zh: "被醃了", en: "Pickled" },
    def: { zh: "一分都沒拿到就輸掉，例如 0 比 11。", en: "Losing a game without scoring a point, such as 11–0." },
  },
];
