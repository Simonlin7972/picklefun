# 匹克坊多語系 SEO 計畫（2026/12 – 2027/12）

> 寫於 2026-12-11，用 seo-plan skill 的流程整理（現況盤點 → 競爭 → 結構 → 內容 → 技術 → 分期執行）。
> 這份管「怎麼讓每個語言都排得上去」：技術、各語言的內容、外部連結、AI 搜尋和衡量。
> 繁中文章寫什麼、怎麼寫，在 [`content-plan.md`](content-plan.md)；各國對手和市場，在 [`competitive-analysis-tw.md`](competitive-analysis-tw.md)。三份互相引用，不重複寫。

## 一句話策略

**每個語言都用同一套武器：把規則講對、講好懂，再用 3D 讓人看見。** 英文市場大但擠，只打長尾和「看得懂」的需求；日文、越南文、西文的規則內容很弱，是最容易拿到前幾名的地方。所有語言共用同一個網域、同一批 3D 素材，一套技術做好，每加一個語言只需要寫和校稿。

---

## 1. 現況盤點（2026-12-11）

### 已經做好的

| 項目 | 狀況 |
|---|---|
| 網域與結構 | 單一網域 `picklefun.app`，語言放子目錄（`/en`、`/ja`、`/vi`、`/es`、`/zh-hans`，繁中在原網址）。這是多語 SEO 最好的結構，權重集中在一個網域 |
| 語言開關 | 7 種語言都已上線（韓文 12 月中開啟）；3D 教學、規則速查卡的介面文字 100% 翻譯 |
| hreflang | 首頁、規則卡、文章都有，文章只列實際存在的語言，有英文版時 x-default 指英文 |
| 語言轉址 | 爬蟲拿到網址本身的語言，不會被轉走；不支援的語言（德文、法文…）轉到英文 |
| sitemap、robots | 自動產生，文章帶 `lastModified` 和各語言版本；robots 全部開放 |
| 文章 | 繁中 6 篇規則基石文（簡中自動轉換），每篇有 3D 影片、FAQ、相關文章、規則版本與更新日期 |
| 結構化資料 | 文章頁有 `Article`、`FAQPage`、`BreadcrumbList` |
| 3D ↔ 文章互連 | 3D 章節面板、更多選單、規則卡都連到文章；文章用 `?ch=&demo=` 開到對應的 3D 示範 |
| 事件 | 文章 → 3D、文章 → 計分器等事件送到 GA4 |
| 線上 | 2026-12-11 線上 sitemap 已有 28 個網址，包含 6 篇文章 |

### 問題與缺口

| # | 問題 | 影響 | 嚴重度 |
|---|---|---|---|
| 1 | **還不知道有沒有被收錄**。Google Search Console 和 Bing Webmaster 還沒確認，網路搜尋 `site:picklefun.app` 找不到任何頁面 | 不知道問題在哪 | 高 |
| 2 | **外語文章 0 篇**。`/en/learn`、`/ja/learn` 等都是 404，外語能排名的只有首頁和規則卡兩頁 | 外語市場幾乎沒有可以排名的頁面 | 高 |
| 3 | **工具頁只有繁中**。`/score`、`/game` 不在語言目錄下，`<html lang="zh-Hant">`，沒有 `/en/score` | 外國讀者從文章點到計分器會看到中文；也拿不到「pickleball score keeper」這類工具字 | 高 |
| 4 | **新網域，外部連結 0** | 英文市場沒有連結很難進前頁 | 高 |
| 5 | ~~**首頁標題沒有關鍵字**~~（12/11 已改）。繁中 title 是「PickleFun \| 匹克坊」，沒有「匹克球」；英文是 “Pickleball starter simulator”，沒人搜 simulator；H1 是章節名「場地導覽／Court tour」 | 首頁是權重最高的頁，卻沒對準任何字 | 中高 |
| 6 | **作者是「PickleFun」組織**，沒有作者頁、關於頁，也沒寫規則怎麼查證 | E-E-A-T 訊號弱，規則類屬於「要講對」的內容 | 中 |
| 7 | ~~首頁沒有 `WebSite`~~（12/11 已補，作者頁除外）。首頁沒有 `WebSite`、`Organization`；`/learn` 索引頁沒有 `CollectionPage`／`ItemList`；計分器沒有 `WebApplication` | 少了品牌和工具的結構化訊號 | 中 |
| 8 | **字型太重、速度沒量準**。文章頁光字型就載 19 個檔、2.2 MB（圓體中文分片＋日文圓體）；12/11 Lighthouse 在這台電腦跑不起來（x64 Node），PageSpeed 免費額度也用完 | 行動版 LCP 可能被字型拖慢 | 中高 |
| 9 | 沒有 Bing Webmaster、IndexNow | ChatGPT 搜尋、Copilot 用的是 Bing 的索引 | 中 |
| 10 | 譯稿過期檢查還沒做（content-plan 有規劃） | 繁中原稿改了，外語版會悄悄變錯 | 中（開始翻譯前要有） |
| 11 | 封面重複（規則入門＝雙彈跳、計分＝發球），OG 圖沒有標題字，3D 卡片圖片 `alt` 是空的 | 分享預覽、圖片搜尋吃虧 | 低 |

**簡中的定位**：簡中版靠 Google 接新加坡、馬來西亞和海外華人。中國大陸的百度要另外的主機和備案，成本高，這份計畫不做。

---

## 2. 市場與競爭：先打哪裡

2026-12-11 用各語言搜尋「規則」類關鍵字，看前幾名是誰：

| 語言 | 主要國家 | 搜尋引擎 | 前幾名是誰 | 競爭 | 機會 |
|---|---|---|---|---|---|
| 繁中 | 台灣、香港 | Google | 英文品牌部落格、方格子個人文章、PICKLEBALL.TW 資料站 | 中低 | 高：見 content-plan |
| 簡中 | 新加坡、馬來西亞、海外華人 | Google | 很少專門內容 | 低 | 中：自動轉換，幾乎零成本 |
| 英文 | 美、加、英、澳、菲、新、印 | Google、Bing | USA Pickleball、Wilson、Selkirk、AARP、Dummies、pickleball.com、Pickleheads、PPA | **很高** | 中：大字搶不到，長尾和「影片、看得懂」可以 |
| 日文 | 日本 | Google（Yahoo! JAPAN 也是 Google 的結果） | HEAD 品牌文、Oggi 生活雜誌、長野縣的 PDF、外國網站 | **低** | 高：日本人愛圖解，3D 很對味 |
| 越南文 | 越南 | Google（Cốc Cốc 很小） | 一位教練的 Substack，其餘是**英文網頁** | **很低** | 很高：越南文搜尋卻排出英文頁，代表好的越南文內容幾乎沒有 |
| 西文 | 西班牙、墨西哥、阿根廷、美國西語人口 | Google | Wilson 西文版、協會的 PDF、零售商部落格 | 中低 | 高：拉美人口大；用語要兼顧西班牙和拉美 |
| 韓文 | 韓國 | **Naver 為主**，Google 次之 | YouTube 教學影片、Naver Blog 個人文；**找不到韓文的官方規則書**，大家引用 USA Pickleball | 很低 | 高：Naver「피클볼」搜尋量一年 2.2 倍（2026/10），還沒有像樣的韓文規則網站；但玩家約 1 萬人，市場最小 |

### 順序

1. **英文先做 6 篇基石**：英文是其他外語翻譯的底稿，也是 x-default，同時接到菲律賓、新加坡、印度、澳洲。
2. **越南文和日文同時開**：兩邊的搜尋結果都很弱，排名最快，誰先找到母語校稿的人誰先上。
3. **西文、韓文**：等前三個語言的流程跑順再開。韓文的對手最少，但要另外經營 Naver（見 4.2），成本比其他語言高一點。

競品分析原本排的是英 → 日 → 越 → 西，這裡把越南文提前，原因是今天看到越南文的搜尋結果最弱。

---

## 3. 目標與 KPI

新網域通常 3–6 個月才看得到搜尋流量，所以前 3 個月看「收錄和曝光」，之後才看點擊和排名。

| 指標 | 現在 | 3 個月（2027-03） | 6 個月（2027-06） | 12 個月（2027-12） |
|---|---|---|---|---|
| 已收錄頁數（GSC） | 未知 | 40 | 120 | 250 |
| 有文章的語言 | 繁、簡 | 繁、簡、英、越或日 | 6 種（韓文可能還沒） | 7 種全部 |
| 每月搜尋曝光 | 0 | 2 萬 | 15 萬 | 60 萬 |
| 每月搜尋點擊 | 0 | 600 | 6,000 | 25,000 |
| 進前 10 名的關鍵字 | 0 | 每個已上線語言至少 3 個長尾字 | 日、越各 1 個主字（「ルール」「luật」） | 英文 1 個以上中型字；每語言「規則」主字前 10 |
| 搜尋來源占全站流量 | 0% | 25% | 40% | 50% |
| 外部連結的網域數 | 約 0 | 15 | 50 | 120 |
| 文章 → 3D／計分器點擊率 | 剛開始量 | 15% | 20% | 20% |

前兩列和最後一列是自己控制得了的；曝光和點擊是推估，第一次看到 GSC 數字之後再校正。

---

## 4. 六個策略支柱

### 4.1 技術：一次做好，每個語言都受益

- **工具頁搬進語言目錄**：`/[lang]/score`、`/[lang]/game`，舊網址 301 到 `/score`（繁中）。這是外語導流的最後一哩路，也是工具字的排名頁。
- **首頁對準關鍵字**：每個語言的 title、description、H1 改成「規則＋3D」，例如繁中「匹克球規則 3D 教學｜匹克坊」、英文 “Learn Pickleball Rules in 3D | PickleFun”。H1 放在畫面上一直都在的地方（不是章節名）。
- **結構化資料補齊**：見第 6 節。
- **作者與關於頁**：`/[lang]/about` 寫清楚誰做的、規則依據什麼、怎麼更新；文章的 `author` 改成具名的人（Person），連到關於頁。
- **譯稿過期檢查**：每份譯稿記錄依據的原稿版本，原稿改過就在 build 時列出來。
- **速度**：量首頁和文章的行動版 LCP、INP、CLS；文章頁目標都在「良好」。3D 首頁的 LCP 由說明文字和封面圖撐住，3D 晚一點載入沒關係。
- **Bing**：Bing Webmaster 從 GSC 匯入，加 IndexNow，發文時主動通知。

### 4.2 每個語言一套規則群

同一個 slug、同一批 3D 影片，各語言**重新寫**標題、描述和內文，不是逐字翻譯（流程見 content-plan〈怎麼翻，才不會變成垃圾內容〉）。開寫前，各語言都要看一次 Google 自動完成和前 10 名，下面是起點：

| 主題 | 繁中 | 英文 | 日文 | 越南文 | 西文 | 韓文 |
|---|---|---|---|---|---|---|
| 規則入門 | 匹克球規則 | pickleball rules for beginners | ピックルボール ルール | luật pickleball | reglas del pickleball | 피클볼 규칙 |
| 計分 | 匹克球計分 | how to keep score in pickleball | ピックルボール 点数 数え方 | cách tính điểm pickleball | cómo se cuentan los puntos en pickleball | 피클볼 점수 계산 |
| 廚房 | 匹克球廚房區 | pickleball kitchen rule | ピックルボール キッチン | vùng bếp pickleball | cocina pickleball (zona de no volea) | 피클볼 키친（논발리존） |
| 雙彈跳 | 匹克球雙彈跳 | two bounce rule pickleball | ツーバウンドルール | luật hai lần nảy pickleball | regla del doble bote | 피클볼 투 바운스 룰 |
| 發球 | 匹克球發球規則 | pickleball serve rules 2026 | ピックルボール サーブ ルール | luật giao bóng pickleball | reglas del saque pickleball | 피클볼 서브 규칙 |
| 犯規 | 匹克球犯規 | pickleball faults | ピックルボール 反則 フォルト | lỗi trong pickleball | faltas en pickleball | 피클볼 폴트（반칙） |
| 計分器（工具頁） | 匹克球計分器 | pickleball score keeper | ピックルボール 点数 アプリ | app tính điểm pickleball | marcador de pickleball | 피클볼 점수 앱 |

各語言的重點：

- **英文**：不碰 “pickleball rules” 這種大字，先打問題型長尾（“can you step in the kitchen after the ball bounces”、“serve rules 2026 feet”、“how to keep score doubles”），標題帶 “in 3D”、“with animations”。
- **日文**：「わかりやすく」「図解」「動画」是需求；報分要寫片假名讀法；用語對照日本ピックルボール協會。
- **越南文**：最在意「2026 mới nhất（最新）」，年度規則更新文要最先翻；分享走 Zalo、Facebook 社團。
- **西文**：一篇同時照顧西班牙（pista、pala）和拉美（cancha、paleta），第一次出現兩種說法並列；有 padel 背景的人很多，可以寫「從 padel 轉過來」。
- **韓文**：Naver 的搜尋結果首頁大半是 Naver 自家的 Blog、Cafe 和知識iN，網站排名只是其中一塊。所以要做兩件事：網站本身到 **Naver Search Advisor**（免費）登錄、提交 sitemap 和 RSS；再開一個 Naver Blog，每篇文章寫一篇摘要版連回網站。用語：「키친」並註「논발리존」、「투 바운스 룰」、「딩크」，報分用「0-0-2」三碼；很多人從網球、羽球、桌球轉來，可以用「跟網球哪裡不一樣」切入。Google 在韓國也有不小的占比，網站本身照常做。

### 4.3 工具頁就是 SEO 頁

計分器在每個語言都是「有人在找工具」的字，而且直接把人留在產品裡。每個語言的 `/score` 要有：對準工具字的 title、一段 150–300 字可被收錄的使用說明、`WebApplication` 結構化資料，以及連到計分文章。

### 4.4 3D 素材：別人沒有、可以被引用的原創內容

- 影片沒有字，所有語言共用；每篇文章至少一段只有匹克坊有的 3D 示範。
- **規則卡做成可以嵌入的圖**：提供「嵌入這張圖」的程式碼，附回連到匹克坊。球會、教練、部落格引用時就是自然的外部連結。
- **短影音**：同一段 3D，配各語言字幕，發到 YouTube Shorts、TikTok、Reels，說明欄連回該語言的文章。YouTube 本身也是各國第二大的搜尋引擎。
- 圖片補 `alt`（各語言），讓 Google 圖片搜尋也能帶人進來。

### 4.5 權威與外部連結（各市場分開做）

| 市場 | 管道 | 做法 |
|---|---|---|
| 全球英文 | Reddit r/Pickleball、Product Hunt、Show HN | 以「3D 互動規則教學」介紹，不硬推；回答規則問題時附上對應的 3D 連結 |
| 全球 | 教練與球會 | 免費教材包：規則卡 PDF、QR code、可投影的 3D 教學模式；換取他們網站上的連結 |
| 台灣、香港 | 球會、運動中心、方格子、PTT | 見 content-plan 和 roadmap |
| 日本 | note、X、地方協會與球會 | 投稿「3D で見るルール」系列；聯絡在辦體驗會的球會 |
| 越南 | Facebook 社團、Zalo、球館 | 越南的規則內容彼此矛盾，主打「依 2026 官方規則」 |
| 西語 | 協會、padel 社群、WhatsApp 群 | 跟 padel 俱樂部合作「從 padel 到 pickleball」 |
| 韓國 | Naver Blog、Naver Cafe、Naver Band、KakaoTalk 開放聊天室、당근 | 大韓匹克球協會正在找數位合作（AR、學校教育），可以提供 3D 教學給入門課用；俱樂部多在 Band／開放聊天室公告 |
| 全部 | 目錄與工具清單 | 匹克球資源清單、App 目錄、教育資源列表 |

原則：不買連結、不交換連結農場，寧可少而相關。

### 4.6 AI 搜尋（GEO）

- 每篇開頭 2–3 句直接回答，加上 FAQ。這已經在做，要維持。
- 標明規則版本和更新日期，AI 摘要偏好可以查證的來源。
- 確認 Bing 收錄（ChatGPT 搜尋用的是 Bing）。
- robots 繼續允許 AI 爬蟲，讓匹克坊能被引用。`llms.txt` 對 Google 沒有作用，可以做但不優先。
- 每季用 ChatGPT、Perplexity、Google AI 摘要，各語言問 5 個規則問題，記錄有沒有引用到匹克坊。

---

## 5. 網站結構

```
/[lang]/                 3D 教學（首頁）：title 和 H1 對準「規則＋3D」
/[lang]/learn            文章索引：依主題群分組，本身是 hub
/[lang]/learn/<slug>     文章：slug 各語言共用，有該語言的版本才產生
/[lang]/rules            規則速查卡：對準「規則懶人包／圖解／cheat sheet」
/[lang]/score            計分器（從 /score 搬過來）
/[lang]/game             手指匹克（從 /game 搬過來）
/[lang]/about            關於、作者、規則查證方式（新）
```

繁中仍然在不帶語言的網址（`/learn/…`、`/score`），其他語言帶前綴。

**內部連結規則**：
- 每篇連回所屬的 hub（規則入門），hub 連到所有 spoke。
- 每篇至少連 2 篇同群文章、1 個 3D 示範、1 個工具。
- 新文章上線時，回頭在 2 篇舊文章加連結。
- 3D 章節面板和規則卡已經會自動連到該語言的文章。

---

## 6. 結構化資料

| 頁面 | 結構化資料 | 現況 |
|---|---|---|
| 首頁 | `WebSite`（含 `inLanguage`）、`Organization`（logo、`sameAs` 社群帳號） | 缺 |
| 文章 | `Article`（`author` 改為 `Person`、`publisher` 加 logo、`dateModified`、`inLanguage`）、`FAQPage`、`BreadcrumbList` | 有，作者要改 |
| 文章索引 | `CollectionPage`＋`ItemList` | 缺 |
| 規則卡 | `Article` 或 `LearningResource`＋`ImageObject` | 缺 |
| 計分器 | `WebApplication`（免費，`offers` 價格 0） | 缺 |
| 關於 | `AboutPage`＋`Person` | 頁面還沒有 |

`FAQPage` 現在在 Google 幾乎不會出現豐富結果，但對 AI 摘要理解問答仍然有幫助，所以保留。

---

## 7. 執行計畫

標記：〔你〕要你本人做（帳號、人脈、決定）；〔我〕Claude 可以直接做；S／M／L 是工作量。

### 第 0 期：先看得見（12/11 – 12/17）

- [ ] 〔你〕Google Search Console 驗證網域資源（DNS TXT），提交 `sitemap.xml`
- [ ] 〔你〕6 篇文章逐篇「要求建立索引」
- [ ] 〔你〕Bing Webmaster 從 GSC 匯入
- [ ] 〔你〕Naver Search Advisor 登錄網站（驗證用 meta 標籤或 HTML 檔，我來加），提交 sitemap
- [x] 〔我・S〕IndexNow：金鑰檔 `public/<key>.txt`＋`npm run indexnow`（部署後才能跑）
- [ ] 〔你〕到 pagespeed.web.dev 量首頁（各語言一頁）和文章頁的行動版分數，記下基準值（這台電腦的 Lighthouse 因為 x64 Node 跑不起來）
- [ ] 〔我・M〕字型瘦身：文章頁不載日文圓體、中文圓體只載用到的字重，目標字型 < 500 KB
- [ ] 〔我・S〕在 GA4 確認文章相關事件收得到，建立「搜尋來源 × 語言」的報表

### 第 1 期：技術地基（12/18 – 1/10）

- [x] 〔我・S〕6 種語言的首頁 title、description、H1 改成「規則＋3D」（H1 給讀屏與搜尋引擎，畫面不變；章節名改成 H2）
- [x] 〔我・M〕首頁 `WebSite`／`Organization`、索引頁 `CollectionPage`＋`ItemList`、規則卡 `LearningResource`、計分器 `WebApplication`，文章 publisher 改指同一個 Organization（`lib/schema.ts`）
- [ ] 〔你＋我・M〕關於頁（7 種語言）：誰做的、規則依據、更新方式；文章作者改成具名的人
- [ ] 〔我・L〕`/score`、`/game` 搬進 `[lang]`，舊網址 301。計分器介面已經有 7 種語言（12/13，同一個網址依上次選的語言顯示），讀者不會再看到中文；但要在各語言搜尋「計分器」排得到，還是需要各語言自己的網址
- [ ] 〔我・M〕譯稿過期檢查（build 時列出）
- [ ] 〔我・S〕每篇文章的 OG 圖加標題字，換掉重複的封面；3D 卡片圖片補 `alt`
- [ ] 〔我・S〕測試：每個語言的 hreflang 互相指回、canonical 正確、sitemap 只列存在的頁

### 第 2 期：英文上線（1/11 – 2/10）

- [ ] 〔我・M〕英文關鍵字研究：自動完成、前 10 名、People Also Ask，每篇定主字和長尾
- [x] 〔我・L〕英文版 6 篇基石（重寫，不是翻譯）＋ `/en/learn` 索引（12/18 上線，未經母語校稿）
- [ ] 〔你〕找一位英文母語球友校稿
- [ ] 〔我・S〕英文計分器頁的說明文字
- [ ] 〔你〕Reddit、Product Hunt 各發一次；給 3 個英文教練或球會寄教材包
- [ ] 〔我・S〕英文短影音 6 支（每篇一支）的字幕檔

### 第 3 期：越南文、日文（2/11 – 3/31）

- [ ] 〔你〕各找一位母語校稿（越南、日本球友或付費校稿）
- [ ] 〔我・M〕兩個語言的術語表（以 `lib/glossary.ts` 為基礎，對照當地協會用語）
- [x] 〔我・L〕越南文 6 篇、日文 6 篇，標題對準第 4.2 節的主字（12/18 寫完，未經母語校稿）
- [ ] 〔你〕越南：Facebook 社團、Zalo；日本：note、X、球會
- [ ] **3/10 檢查點**（見第 8 節）

### 第 4 期：西文與擴大（4/1 – 6/30）

- [x] 〔我・L〕西文 6 篇（12/18 寫完；pista／cancha、pala／paleta 第一次並列，之後用 glossary 的 pista、pala）
- [x] 〔我・L〕韓文 6 篇（12/18 寫完；規則名用搜尋量大的「투 바운스 룰」並註「더블 바운스 룰」，同一邊彈兩次的犯規統一叫「두 번 바운드」）
- [ ] 〔你〕開 Naver Blog，每篇韓文文章寫一篇摘要連回網站
- [ ] 〔我・M〕依 GSC 數據，曝光最多的語言先補第 7–15 篇（單打、落地得分制、術語、場地尺寸、vs 網球／padel）
- [ ] 〔我・M〕規則卡嵌入程式碼
- [ ] 〔你〕西語：協會、padel 俱樂部；韓國：大韓匹克球協會、Band 上的俱樂部
- [ ] **6/10 檢查點**

### 第 5 期：權威與年度更新（7/1 – 12/31）

- [ ] 〔我・M〕2027 年規則更新文（`rule-changes`），USA Pickleball 公布後一週內 7 種語言上線
- [ ] 〔我・M〕所有語言的規則文依新規則檢查一次，更新 `updated` 和規則版本
- [ ] 〔你＋我〕每個語言累積到 15 篇以上，每季加一個主題群（技巧、裝備）
- [ ] 〔你〕每個市場至少 2 個長期合作的球會或教練
- [ ] 〔我・S〕每季的 AI 搜尋引用檢查

### 固定節奏

| 頻率 | 做什麼 |
|---|---|
| 每週（15 分鐘） | GSC 各語言曝光、點擊、新出現的查詢字；有曝光但沒有對應文章的字進題庫 |
| 每篇上線 60 天 | 照 content-plan〈怎麼衡量〉的表：沒曝光查收錄、點擊率低改標題、8–20 名補內容 |
| 每月 | 各語言 KPI 對照第 3 節；外部連結數；速度 |
| 每季 | AI 搜尋引用檢查；調整語言優先順序 |

---

## 8. 檢查點與決策

| 時間 | 看什麼 | 不及格怎麼辦 |
|---|---|---|
| 1/10 | GSC：6 篇繁中文章都已收錄 | 收錄不了就先查技術（canonical、轉址、內容太薄），外語暫緩 |
| 3/10 | 每個已上線語言都有曝光；搜尋來源 ≥ 25% | 沒曝光的語言停在 6 篇，時間給有曝光的語言 |
| 6/10 | 日、越至少一個主字進前 10；6 種語言都上線（韓文可晚一點） | 擴大最好的兩個語言，其他維持 |
| 12/10 | 搜尋來源 ≥ 50%；外部連結網域 ≥ 120 | 重新評估語言組合；韓文看 Naver 和 Google 兩邊的曝光 |

**跟 roadmap 的衝突要先決定**：roadmap 寫「第 3 個月台灣搜尋占比不及格，外語先暫停」。這份計畫把外語提前了，建議改成「看各語言自己的曝光，有曝光的語言繼續，沒有的才停」，而不是用繁中的成績決定外語。

---

## 9. 需要你決定或提供的

1. **Search Console、Bing、Naver 的帳號權限**：只有你能驗證網域。
2. **母語校稿**：英、越、日、西、韓各一位。可以是球友、教練，或付費（每篇約 US$20–40）。
3. **作者身分**：關於頁和文章作者要用真名、暱稱還是品牌，要放多少打球經歷。
4. **外部連結的時間**：社群發文和聯絡球會要你本人的帳號，每週約 1–2 小時。
5. **roadmap 的檢查點**要不要照第 8 節改。

## 10. 風險

- **規則寫錯**：會在 7 種語言同時出錯。每篇標規則版本，原稿改了，譯稿也要跟著改（過期檢查）。
- **翻譯被當成低品質內容**：沒有母語者看過的不上線，標題和關鍵字各語言自己查。
- **工具頁搬家**：301 沒做好會掉排名。搬之前 `/score` 的排名還很少，越早搬越安全。
- **一個人做不完**：要寫的 6 種語言（簡中自動轉）× 6 篇就是 36 篇。寧可每個語言 6 篇寫好，也不要每個語言 20 篇寫薄。
- **新網域慢**：前 3 個月看不到流量是正常的，這段時間靠短影音和社群。

## 參考

- [2026 USA Pickleball Rulebook Change Document (PDF)](https://pbatf.org/wp-content/uploads/2026/01/2026_USA_Pickleball_Rulebook-Changes.pdf)
- 日文搜尋結果：[HEAD](https://www.head.com/ja_JP/rs/stories/how-to-play-pickleball)、[Oggi](https://oggi.jp/7901464)、[長野縣資料](https://www.pref.nagano.lg.jp/taiikusports/gyomu/kashidashi/documents/pickleball.pdf)
- 越南文搜尋結果：[Coach Thomas So](https://coachthomasso.substack.com/p/tom-tat-luat-choi-pickleball)
- 西文搜尋結果：[Wilson ES](https://www.wilson.com/es-es/blog/pickleball/what-are-rules-pickleball)、[RFET 規則 PDF](https://www.rfet.es/descargar/file-pickleball/1_Adjunto/reglas-oficiales-de-pickleball-2024.pdf)
- 英文搜尋結果：[AARP](https://www.aarp.org/family-relationships/pickleball-two-bounce-rule/)、[Dummies](https://www.dummies.com/article/how-to-play-pickleball-295469)、[pickleball.com](https://pickleball.com/docs/en/article/complete-pickleball-rules-guide-1)、[Pickleheads](https://www.pickleheads.com/blog/how-to-play-pickleball)
