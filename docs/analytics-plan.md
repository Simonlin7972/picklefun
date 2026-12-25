# 匹克坊 指標與數據追蹤計劃

> 寫於 2026-12-10。對應 [`growth-roadmap.md`](growth-roadmap.md) 的五個目標與第 3、6 個月檢查點。原則：**先不花錢**。

## 北極星指標

**每週在球場上用匹克坊的場次** ＝ 計分器每週完成的場次（`score_finish`），M3 起加上球敘場次。

教學帶來第一次造訪，工具讓人每週回來；這個數字對應〔社〕的「每週 500 場」，也最能預告 iOS 付費版的需求。

## 工具與限制（2026-12 確認）

| 工具 | 費用 | 能看什麼 | 不能看什麼 |
|---|---|---|---|
| Vercel Web Analytics（Hobby） | 免費 | 瀏覽數、訪客、來源網站、國家、裝置；3D 教學每一章各算一頁 | **自訂事件**：Hobby 收不到也查不到（API 回 402，要 Pro）；**UTM**：也回 402，要到 GA4 看 |
| Google Analytics 4 | 免費 | 自訂事件、漏斗、留存、分群；事件屬性要在 GA 後台註冊成「自訂維度」才看得到 | 量體大時會抽樣；會寫 cookie |
| Google Search Console | 免費 | 曝光、點擊、排名、查詢字 | 站內行為 |
| 瀏覽器本機的 `visit` 分組 | 免費 | 新訪客或第幾天回來（隨每個事件送出） | 跨裝置 |

**決定（2026-12-11）：** 事件送到 GA4。PostHog 免費版只能開 1 個專案，已經給別的產品用了。

- 程式：`lib/analytics.ts` 的 `send()` 同時送 Vercel 和 GA4；GA4 標籤由 `components/SiteAnalytics.tsx` 載入。
- 只有設了 `NEXT_PUBLIC_GA_ID`（GA4 評估 ID，`G-` 開頭）才會載入 GA。這個變數只設在 Vercel 的 **Production** 環境，預覽和本機開發都不會送資料。
- 開發模式會在瀏覽器 console 印出 `[track]`，可以先檢查。

**GA4 設定（2026-12-11 建好）：**

- 帳戶 SimonLin（89441943）→ 資源 **PickleFun**（569181006），台灣時區、新台幣。
- 網頁資料串流「PickleFun web」`https://picklefun.app`，評估 ID **`G-7EBKV6J3CR`**，加強型評估保持預設開啟。
- Vercel `picklefun` 專案的 Production 環境已設 `NEXT_PUBLIC_GA_ID=G-7EBKV6J3CR`。
- 事件資料保留期改成 14 個月（免費上限，預設只有 2 個月，看不到年度留存）。
- 已註冊的事件範圍自訂維度（15 個，免費上限 50）：`mode`、`win_at`、`how`、`rallies`、`minutes`、`visit`、`app`、`page_lang`（參數 `lang`）、`chapter`、`from`、`intent`、`slug`、`load_ms`（參數 `ms`）、`level`、`venue`。之後新增事件屬性時，記得也到「管理 → 自訂定義」註冊。**待註冊（請喝咖啡上線時）：**`type`、`target`、`cur`。

**GA 關鍵事件（2026-12-12 標記）：** `score_finish`（北極星）、`game_finish`、`rotation_start`。報表裡的「關鍵事件」數字就是這三個。`purchase` 是 GA 預設的，用不到。

**基準與目標：** 2026-12-08 上線，前 4 天約 526 位訪客、2,174 次瀏覽，79% 手機、76% 台灣，看得到的來源以 IG、Threads 為主，Google 搜尋幾乎沒有。資料累積到 2026-12-25 左右（約 2 週）再定每週目標，先盯：每週 `score_finish` 場次、每週訪客、3D 看到第二章的比例（現在 42%）、訪客中用過計分器或手指匹克的比例、回訪率（`visit` 不是 `new` 的使用者占比）。

**排除自己的測試流量：** 在要排除的瀏覽器打開任何一頁並加上 `?internal=1`（例如 `picklefun.app/?internal=1`），之後這個瀏覽器就不會送任何資料給 GA 和 Vercel，重開也一樣。要恢復就開 `?internal=0`。每台手機、每個瀏覽器各要設一次，清掉網站資料會失效。**主畫面 app 要另外設**（iPhone 上它和 Safari 不共用資料，也沒有網址列）：打開 app → 3D 首頁右上「⋯」→「關於這裡」→ 連點 logo 7 下，最下面出現 `This device is not counted in analytics` 就成功了，再點 7 下恢復。被排除時，瀏覽器 console 會印一行 `[analytics] This browser is excluded`。沒用 GA 的 IP 篩選，因為家裡的 IP 會變，手機用行動網路也篩不到。

**2026-12-12 – 12-24 的實況（GA4）：** 297 位使用者、回訪 15 位（約 5%）。`score_finish` 14 場全部來自 Simon 自己的主畫面 app，其他人是 0。3D 首頁約 228 位使用者，118 位等到 `scene_ready`（約 52%）。這段期間的計分數字不要當基準。

**每週目標（2026-12-25 定）：** 訪客 150（現在 80）、等到 3D 載入 70%（現在約 52%）、打完至少一場的人 5 位（不含 Simon，現在 0）。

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
| | `score_finish` | `how`（live 逐球／typed 事後輸入比分／result 交流場只按「打完了」，2026-12-25 起）、`win_at`、`mode`、`rallies`、`minutes` | ✅ P0 |
| | `score_abort` | `rallies` | ✅ P0 |
| | `score_cancel` | `rotation`, `rallies`（中止後按「取消這場」，不留紀錄） | ✅ P1 |
| | `rotation_start` | `players`、`win_at` | ✅ P0 |
| | `score_voice` | `on` | ✅ P0 |
| | `open_3d`（from=score） | 「看不懂報分」連到 3D | ✅ P0 |
| 手指匹克 | `game_start` / `game_finish` / `card_share` | 照舊 | ✅ |
| 變現、導流 | `outbound` | `type`（sponsor／affiliate／booking／app_store）、`target`；贊助另帶 `from` | ✅ 贊助（2026-12-11），其他 P1 |
| 請喝咖啡 | `sponsor_open` | `from`（menu／course／score） | ✅ |
| | `sponsor_qr` | `from`（手機存下街口 QR） | ✅ |
| | `sponsor_paid` | `cur`（twd／jpy／usd）。Stripe 付款後導回 `/?sponsor=thanks` 時送出；網址誰都打得開，只是大概的完成數，收入以 Stripe 後台為準。計畫見 [`donation-plan.md`](donation-plan.md) | ✅ |
| 場地（M2） | `court_search` / `booking_click` | `city`、`filter` / `court` | M2 |
| 球敘（M3） | 開球敘、加入、每輪記分 | 以資料庫為準 | M3 |

程式入口：`lib/analytics.ts` 的 `track()`。瀏覽數由 `components/SiteAnalytics.tsx` 掛在兩個根 layout；3D 首頁由 `components/Experience.tsx` 自己回報每一章。

## UTM 規則

所有從站外連進來的連結都帶 UTM，在 GA4 的「流量開發」報表看（Vercel 免費版看不到 UTM）。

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
