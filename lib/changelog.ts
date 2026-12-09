import type { Bilingual } from "./zones";

/** One day's updates, as a visitor would want to hear about them. */
export type ChangelogDay = {
  /** YYYY-MM-DD */
  date: string;
  items: Bilingual[];
};

/**
 * What changed, newest day first, shown in the more menu's "What's new" popup.
 * Written for visitors, not developers: when a commit changes something they can see or use, add a line here.
 */
export const CHANGELOG: ChangelogDay[] = [
  {
    date: "2026-12-09",
    items: [
      {
        zh: "新增第 8 章「練習」：看一球判斷好球、犯規或重打，還有看完一分後喊出下一個比分，答完會慢動作重播並說明原因。",
        en: "New chapter 8, Practice: watch a play and call it good, fault or replay, or watch a rally and pick the next score call. Each answer replays in slow motion with the reason.",
      },
      {
        zh: "學習進度：看完的章節會打勾，章節列下方顯示完成幾章，右上選單可以重設。",
        en: "Lesson progress: chapters you finish get a tick, a bar under the tabs shows how many are done, and the menu can reset it.",
      },
      {
        zh: "右上選單新增「模擬比賽」，一鍵看完整一局雙打。",
        en: "A new “Watch a game” item in the menu plays a whole doubles game in one tap.",
      },
      {
        zh: "計分章節收起面板時，比分會用大字顯示在球場上方。",
        en: "With the scoring panel folded, the score call shows in large type over the court.",
      },
      {
        zh: "加入擊球音效：擊球、落地、掛網各有聲音，擊球越快越響。不想聽可以在選單關掉。",
        en: "Ball sounds: hits, bounces and the net each have their own sound, louder for faster shots. Turn them off in the menu.",
      },
      {
        zh: "球在遠景和手機上更容易看清楚，夜景也不會暗掉。",
        en: "The ball is easier to see from far away and on phones, and stays bright at night.",
      },
      {
        zh: "畫面只顯示正在飛的那一球的軌跡，不再留下一堆舊路線。",
        en: "Only the shot in play shows its path, instead of every earlier one.",
      },
      {
        zh: "修正視角拉遠時球場地面會閃爍的問題。",
        en: "Fixed the court floor flickering when zoomed out.",
      },
      {
        zh: "全站換上一致的新圖示，箭頭統一成細線條。",
        en: "New, consistent icons across the site, with every arrow drawn as a simple chevron.",
      },
    ],
  },
  {
    date: "2026-12-08",
    items: [
      {
        zh: "正式命名「匹克坊 PickleFun」，換上新 Logo 與圖示，課程面板可以收合。",
        en: "Now called PickleFun, with a new logo and icons, and a lesson panel that folds away.",
      },
      {
        zh: "五個真實地標場景：新北大都會公園、東京鐵塔下的芝公園、雪梨歌劇院、台北 101 旁的頂樓、富士山下的湖畔，還有散步、野餐、放風箏的路人。",
        en: "Five landmark locations: New Taipei Metropolitan Park, Shiba Park under Tokyo Tower, the Sydney Opera House, a rooftop by Taipei 101 and a lake below Mount Fuji, with people walking, picnicking and flying kites.",
      },
      {
        zh: "畫面質感升級：更自然的光影、光暈與每個場景專屬的色調。",
        en: "A richer picture: softer shadows, glow and a colour grade for each location.",
      },
      {
        zh: "計分章節可以看完整的雙打模擬比賽，四位球員會發球、放小球、截擊、殺球，附上講解和每分紀錄。",
        en: "The scoring chapter plays whole doubles rallies: four players serve, dink, volley and smash, with commentary and a rally log.",
      },
      {
        zh: "新增廚房、計分、常見情況與名詞解釋四章。",
        en: "New chapters on the kitchen, scoring, common situations and a glossary.",
      },
      {
        zh: "第一版上線：在照真實比例做的 3D 球場上，學球場導覽、發球和雙彈跳規則。",
        en: "First release: a 3D court built to real proportions, with chapters on the court, the serve and the two-bounce rule.",
      },
      {
        zh: "會記住你的語言、場景和章節；分享網址就能直接打開同一章。",
        en: "Your language, location and chapter are remembered, and a shared link opens the same chapter.",
      },
      {
        zh: "可以安裝成 App，沒網路也能看；手機會自動調整畫質，跑起來更順。",
        en: "Install it as an app and use it offline; phones adjust the picture quality to stay smooth.",
      },
      {
        zh: "新增操作說明與鍵盤快捷鍵：← → 換章，空白鍵播放／暫停。",
        en: "Added a how-to guide and keyboard shortcuts: ← → changes chapter, Space plays or pauses.",
      },
    ],
  },
];
