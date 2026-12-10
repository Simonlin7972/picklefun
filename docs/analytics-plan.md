# 匹克坊 指標與數據追蹤計劃

> 寫於 2026-12-10。對應 [`growth-roadmap.md`](growth-roadmap.md) 的五個目標與第 3、6 個月檢查點。原則：**先不花錢**。

## 北極星指標

**每週在球場上用匹克坊的場次** ＝ 計分器每週完成的場次（`score_finish`），M3 起加上球敘場次。

教學帶來第一次造訪，工具讓人每週回來；這個數字對應〔社〕的「每週 500 場」，也最能預告 iOS 付費版的需求。

## 工具與限制（2026-12 確認）

| 工具 | 費用 | 能看什麼 | 不能看什麼 |
|---|---|---|---|
| Vercel Web Analytics（Hobby） | 免費 | 瀏覽數、訪客、來源、UTM、國家、裝置；3D 教學每一章各算一頁 | **自訂事件**：Hobby 收不到也查不到（API 回 402，要 Pro） |
| Google Search Console | 免費 | 曝光、點擊、排名、查詢字 | 站內行為 |
| 瀏覽器本機的 `visit` 分組 | 免費 | 新訪客或第幾天回來（隨每個事件送出） | 跨裝置 |

**缺口：** 計分、章節完成、導流點擊這些事件現在送出去了，但 Vercel 免費版不會記下來。要看到它們，二選一：

1. 接一個有免費額度的產品分析工具（加在 `lib/analytics.ts` 的 `send()`，其他地方都不用改）。
2. 升級 Vercel Pro。

在決定之前，事件照樣在程式裡送出；開發模式會在瀏覽器 console 印出 `[track]`，可以先檢查。

## 指標樹

| 階段 | 指標 | 來源 |
|---|---|---|
| 獲取 | 每月訪客、搜尋來源占比、曝光和排名 | Vercel、Search Console |
| 啟用 | 3D 載入完成率（`scene_ready` ÷ 首頁瀏覽）、選擇學習目的（`welcome_pick`） | 事件 |
| 學習 | 各章瀏覽（虛擬頁面 `/{chapter}`，免費可看）、章節完成、練習題答對率 | 瀏覽數＋事件 |
| 內容導流 | 文章 → 3D（`open_3d`）、文章 → 工具（`open_tool`） | 事件 |
| 使用工具 | 計分開始 → 完成的比例、每週完成場次（北極星） | 事件 |
| 留存 | `visit` 為 `d1-7`、`d8-30`、`30+` 的事件占比 | 事件屬性 |
| 推薦 | 分享卡分享率 | 事件、UTM |
| 變現 | 贊助、聯盟、序號、App Store 點擊 | `outbound` 事件、Portaly、App Store Connect |
| 底線 | 3D 載入時間、Core Web Vitals、錯誤 | `scene_ready`、Vercel 執行錯誤紀錄 |

## 事件字典

命名：`物件_動作`，小寫加底線。每個事件自動帶上：

- `lang`：頁面語言（`<html lang>`）
- `visit`：這個瀏覽器第一次來是多久以前，`new`／`d1-7`／`d8-30`／`30+`（存在 localStorage 的 `pf-first-seen`，只送分組）
- `app`：`pwa`（從主畫面開）或 `web`

**不送：** 球員名字、比分、任何使用者輸入的文字。

| 範圍 | 事件 | 屬性 | 狀態 |
|---|---|---|---|
| 3D 教學 | `scene_ready` | `ms`（<2000、2000-4000…20000+） | ✅ P0 |
| | `welcome_shown` / `welcome_pick` | `intent` | ✅ |
| | `next_chapter` | `from`、`to` | ✅ |
| | `open_article` | `from`、`slug` | ✅ |
| | `chapter_complete` | `chapter` | P1 |
| | `quiz_answer` | `chapter`、`correct` | P1 |
| | `course_complete` | — | P1 |
| 文章、規則卡 | `open_3d` | `from`、`chapter`、`demo` | ✅ |
| | `article_read` | `slug`（讀到 75%） | P1 |
| | `open_tool` | `from`、`tool` | P1 |
| | `rules_card_get` | `method` | P1 |
| 計分器 | `score_start` | `win_at`、`mode`（single／rotation） | ✅ P0 |
| | `score_finish` | `how`（live／typed）、`win_at`、`mode`、`rallies`、`minutes` | ✅ P0 |
| | `score_abort` | `rallies` | ✅ P0 |
| | `rotation_start` | `players`、`win_at` | ✅ P0 |
| | `score_voice` | `on` | ✅ P0 |
| | `open_3d`（from=score） | 「看不懂報分」連到 3D | ✅ P0 |
| 手指匹克 | `game_start` / `game_finish` / `card_share` | 照舊 | ✅ |
| 變現、導流 | `outbound` | `type`（sponsor／affiliate／booking／app_store）、`target` | P1 |
| 場地（M2） | `court_search` / `booking_click` | `city`、`filter` / `court` | M2 |
| 球敘（M3） | 開球敘、加入、每輪記分 | 以資料庫為準 | M3 |

程式入口：`lib/analytics.ts` 的 `track()`。瀏覽數由 `components/SiteAnalytics.tsx` 掛在兩個根 layout；3D 首頁由 `components/Experience.tsx` 自己回報每一章。

## UTM 規則

所有從站外連進來的連結都帶 UTM，Vercel 免費版就看得到。

| 參數 | 填什麼 | 例子 |
|---|---|---|
| `utm_source` | 平台 | `instagram`、`threads`、`facebook`、`line`、`youtube` |
| `utm_medium` | 形式 | `social`（貼文）、`bio`（個人檔案連結）、`story`、`qr`、`partner` |
| `utm_campaign` | 哪一篇或哪個合作 | `2026-12-kitchen-reel`、`newbie-day-01`、`court-xx` |
| `utm_content` | 同一篇裡的不同位置（選填） | `cta`、`comment` |

例：`https://picklefun.app/score?utm_source=instagram&utm_medium=bio&utm_campaign=score-launch`

全小寫、用連字號，同一個活動在所有平台用同一個 `utm_campaign`。

## 分階段

- **P0（已完成 2026-12-10）**：瀏覽數涵蓋所有頁面、`track()` 統一入口（帶 `lang`、`visit`、`app`）、計分器事件、`scene_ready`、UTM 規則。
- **P1（M1–M2）**：決定免費事件工具並接上；章節完成、練習題、文章閱讀、`open_tool`、`outbound`；Search Console 每週看一次。
- **P2（M3 起）**：球敘、預約以資料庫為準；iOS 用同一份事件字典，網站到 App Store 的連結帶 campaign 參數。

## 什麼時候看

- **每週 10 分鐘**：北極星、Search Console 曝光和排名、計分完成率。
- **每月**：上面的指標樹，加上各變現管道收入。
- **第 3、6 個月**：對照 roadmap 檢查點的表格。
