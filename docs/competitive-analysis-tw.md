# 全球匹克球競品分析

調查日期：2026-12-10。資料來自各產品官網、App Store 頁面和公開文章。用戶數、場地數都是業者自己公布的數字，沒有第三方查證。

## 一句話結論

台灣的匹克球產品幾乎都在搶兩件事：**揪團**和**訂場**。玩家端一律免費，錢從球館收（SaaS、金流、無人場館設備）。**沒有人在認真做「教會新手規則」和「好用的場邊計分」**，這是 PickleFun 的空位。最大的競爭者是 **PickleTown 匹克城**，它正從揪團往 DUPR 計分、訂場延伸，路線會和我們的計分板重疊。

---

## 1. 市場地圖

| 類型 | 產品 | 主要做什麼 | 怎麼賺錢 |
|---|---|---|---|
| 揪團社群 App | **PickleTown 匹克城** | 找球場、揪團、俱樂部、DUPR、訊息 | App 免費；向球館賣 PickleBook |
| 揪團 / 賽事 Web | **PickleGO** | 報名、候補、排賽程、自助計分、教練預約、無人場館 | 玩家免費；球館年約 PRO + 一次性串接費 |
| 揪團佈告欄 | 台灣匹克聚會所 picklejo.tw | 發布約打資訊，留 LINE 聯絡 | 無（個人經營，完全免費） |
| 目錄 / 賽事 | iPickleball 匹克球小幫手 | 球場、賽事、教練、球拍目錄，LINE 登入報名 | 未見收費；球拍聯名折扣 |
| 通用交友 | GRASS | 戶外活動交友 App，匹克球只是其一 | 品牌合作、廣告 |
| 通用社團 | Reclub | 海外社團 App，台北有 693 人社團在用 | 未揭露 |
| 球館 SaaS | **LinkCourt 連連場** | 訂場、Open Play、儲值、報表、無人場館 | 免費版（≤2 面場）；年費 NT$33,600；設備 NT$5–10 萬 |
| 球館 SaaS | PickleBook（PickleTown 旗下） | 球館官網、訂場、報名、儲值、商城、課程 | 上線不收年費（限時夥伴）；菁英方案客製報價 |
| 通用訂場系統 | Gobooking、BookNow、tinybot | 多家球館在用 | 未查到 |
| 內容 / 教學 | PickleLand 匹克島 | 教練品牌，場地攻略、課程、LINE 貼圖 | 教練課、貼圖、聯盟連結 |
| 內容 / 評測 | PaddleLab 匹克實驗室 | 球拍評測比較、111 座場地目錄 | 蝦皮聯盟行銷 |
| 內容 / 資料庫 | PICKLEBALL.TW 資料站 | 規則、名詞、110 座球場、**線上計分器**等 7 個工具 | 未見收費（個人經營） |
| 零售 + 球場 | PicklePickle（內湖） | 球拍代理、球網、球場建置、訂場 | 商品銷售、建置工程 |
| 品牌代理 | INFIN（HEAD）、JOOLA、JNICE、Wika、艾威爾（Selkirk） | 球拍銷售 | 電商、通路 |

另外還有一些球館連鎖：樂活（中壢、板橋）、**瘋匹克 PickleFun**（龜山、林口）、PICKZONE（台中）、Pickle Day、DOPE、Ahhh（酒吧球館）等。

> ⚠️ **品牌撞名**：桃園有一家球館叫「瘋匹克 PickleFun」。上架 App、註冊商標、買關鍵字之前要先確認。

---

## 2. 重點研究：PickleTown 匹克城

你說的「Pico Town」應該就是這個（pickletown.app）。搜尋「Pico Town」只會找到不相關的公司。

### 基本資料

- **營運方**：火種科技有限公司（統編 62063964）。App Store 上的賣家寫的是 Geekaz LLC，兩者關係不明。創辦人沒有公開。
- **平台**：iOS、Android、Web。
- **上線時間**：最早的版本是 2026 年 1 月，所以上線約 11 個月。
- **評價**：台灣區 4.7 分（29 則），運動類免費榜第 7。
- **自報規模**（2026/12）：球友 22,000+，揪團 6,000+ 場，球場 900+ 座（台灣 391 座），涵蓋 90+ 城市。網站上不同頁面的球場數對不起來（391／479／900+）。
- **節奏**：大約每 1–2 週發一版，11 個月從 1.1 做到 1.8.3，迭代非常快。

### 功能

**玩家端（完全免費，沒有內購和廣告）**
- **找球場**：地圖；標示室內外、收費與否、場數；有評論，使用者可以補登。
- **揪團**：可設等級、人數上限、公開或限俱樂部；有審核、候補自動遞補、攜伴、報到、加入行事曆。
- **排賽程**：Round Robin 與 DUPR Round Robin；場數平均、避免重複搭檔；支援單打和固定搭檔。
- **DUPR**：自稱台灣唯一的 DUPR 官方合作平台（未查證）。可綁帳號、依分數篩選揪團、**把比分送進 DUPR**、看分數歷史。
- **社交**：俱樂部、動態牆、私訊、群聊 @、好評率、成就徽章與分享卡、匿名互評。
- **訂場**（1.8.3，12 月剛上線）：列出可訂的球館和空檔；付款要跳到球館網站。

**球館端：PickleBook**
- 球館官網（用球館自己的網域）、訂場、活動報名（Open Play、課程、候補）、點數儲值、線上商城、教練課、會員分級、藍新金流與電子發票、營運報表、代客訂場。
- 加購：門禁、燈控、冷氣等智慧場館（客製）。
- 目前 15+ 家球館在用，例如 DOPE 水獺綠洲（示範館）、Pickle Park（台中）、沐洲（蘆洲）、Antler（台南）、Elton（高雄）。
- 規劃中：與 PickleTown App 的 Open Play 同步、依 DUPR 自動分級、AI 客服。

### 商業模式

1. **App 免費衝流量**：揪團是高頻需求，靠它建立玩家網路。
2. **用流量向球館換 SaaS**：PickleBook 目前「上線不收年費」，是限時夥伴方案，先搶球館進來，大型球館另外報價。官網沒有寫抽成或月費，推測未來會靠金流手續費、加值模組、客製專案或轉成年費收錢。
3. **雙邊飛輪**：玩家在 App 上看到可訂的場 → 球館想進 PickleBook → 更多可訂的場 → 更多玩家。1.8.3 的「訂場」分頁就是在接這個飛輪。
4. **內容與聯名**：部落格做 SEO，加上 Franklin 球折扣碼 PTOWN、aeball 球拍租借等合作。

### 強項與弱點

| 強項 | 弱點 / 空隙 |
|---|---|
| 揪團功能最完整，候補、審核、排賽程都有 | 計分是附屬在 DUPR 上的功能，沒有場邊即時計分的體驗 |
| DUPR 官方合作（自稱），這是信任背書 | 沒有新手教學，不教規則、站位、發球輪替 |
| 球館 SaaS 免費搶市佔，雙邊都在長 | 隱私條款與服務條款是通用範本，營運主體資訊不一致 |
| 迭代極快 | 數字前後不一，球場數有三種說法 |
| iOS、Android、Web 全平台 | 訂場還要跳到外部網站付款，體驗斷裂 |

---

## 3. 其他值得注意的對手

- **PickleGO**：功能和 PickleTown 最像，但走 Web/PWA + LINE Bot。它有一個 **「比賽模式」自助計分，可以匯出 CSV 給 DUPR**，還有自家的 PickleGO 分數（類 ELO），是和我們計分板最直接重疊的功能。球館收費：無人場館串接 NT$6,000、金流串接 NT$1,500，外加年約 PRO（價格未公開）。
- **LinkCourt**：純球館 SaaS，價格最透明。免費版最多 2 面場；年費 NT$2,800/月，年繳 NT$33,600；無人場館設備 NT$5–10 萬。它和 PickleBook 是直接競爭關係。
- **PICKLEBALL.TW 資料站**：個人經營，有規則大全、42 個名詞、計分器、輪替計時器等。內容方向和 PickleFun 網站最像，但是靜態頁，沒有 3D 互動。
- **PickleLand 匹克島**：教練品牌，靠課程和 LINE 貼圖賺錢，示範了「內容 → 教學變現」這條路。

### NinjaPB：教學內容最接近 PickleFun 的對手（2026-12-10 加入）

台北的教練品牌，做法是用免費的互動教學網站吸引人，再導去付費的實體課。三個網站都架在 Vercel：

| 網站 | 內容 |
|---|---|
| [ninjapb.vercel.app](https://ninjapb.vercel.app) | 課程報名頁，用 Instagram 私訊（@ninjapbtw）預約 |
| [pickleball-ninja.vercel.app](https://pickleball-ninja.vercel.app)「匹克球修練手冊」 | 免費線上戰術手冊，**中英雙語**，深色遊戲風 |
| [ninjapb-kinematic-sequence.vercel.app](https://ninjapb-kinematic-sequence.vercel.app/)「發力時序」 | 免費互動動畫，教上旋抽球的發力順序，**中英雙語** |

**修練手冊**：15 章，從「Form 0：規則與計分」到發球、接發、步法、抽球、第三拍放小球、過渡區、dink、旋轉、截擊、防高球、reset、殺球，最後是雙打配合。整份做成忍者修練的遊戲：有進度條、忍者等級（Genin）、每章的「Battle Mantra」口訣、常見錯誤、練習題，還有「Mark Done」打勾和「Donate」贊助按鈕。規則只是第 0 章，內容以 2D 簡圖和文字為主。

**發力時序**：
- 可播放的揮拍動畫，可以調速度、換四種視角（後、側、前、上）
- 正確動作和四種常見錯誤對照，即時顯示髖肩分離角度和拍速
- 速度曲線圖、擊球軌跡（附空氣阻力數據來源）、左手持拍切換
- **上傳自己的揮拍影片，和動畫同步逐格比對**（影片只在瀏覽器處理，不上傳）

**怎麼賺錢**：
- 實體教練課，在雙北：4 人團課每人 NT$500（每堂 NT$2,000），一對一 NT$2,000／60 分鐘，場地費另計
- 教練是 RPO Level 1 認證、Six Zero 球拍品牌大使；學員有試打，Six Zero 官網輸入折扣碼 NINJA 打 9 折
- 手冊頁有「隨喜贊助」：修練完成時跳出街口支付 QR code

**和 PickleFun 比**：

| | NinjaPB | PickleFun |
|---|---|---|
| 主題 | 技術和戰術（抽球、放小球、雙打跑位） | 規則（球場、發球、兩跳、廚房、計分） |
| 呈現 | 2D 動畫、遊戲化進度 | 3D 可轉動球場、示範動畫、Finger Pickle 遊戲 |
| 語言 | 中、英 | 中、英 |
| 計分板 | 沒有 | 有（Web + iOS） |
| 變現 | 實體教練課（只有雙北）、球拍品牌折扣、贊助 | 計分板 App |

→ NinjaPB 證明**台灣已經有人用「免費雙語互動教學」在做品牌**，PickleFun 在教學上不是唯一。但兩邊主題剛好互補：它教「怎麼打得好」，我們教「規則和怎麼計分」。它的變現綁在雙北實體課，出不了國；我們的計分板可以。

#### 兩個工具實際操作後，值得 PickleFun 參考的做法

**修練手冊（pickleball-ninja）**

每一章都用同一個固定版型：
1. 一張 2D「戰術雷達」球場，標出這一章的目標落點，例如第三拍放小球的落點是廚房中路
2. 三個字的口訣（「軟、拋、墜」「別進、兩跳、三個數」）
3. 三個技術重點
4. 戰術策略
5. 常見錯誤（「戰鬥禁忌」）
6. 一個場上練習，可以打勾完成，例如「連續 5 次把球放進廚房」

進度存在瀏覽器裡（localStorage），會顯示百分比和忍者等級（下忍…），每章最後一個「進入下一章修煉」按鈕。全部完成後跳出「修煉完成！」視窗，附街口支付贊助 QR code。

**發力時序（ninjapb-kinematic-sequence）**

- 用按鈕選打法：正確動作、四種常見錯誤、廚房線加速，一鍵切換對照
- 速度分超慢、慢、中、原速；視角有斜後方、側面、正面、俯視，還會提示「看側面最清楚」
- 即時數字：髖肩分離角、拍速；點身體部位會跳到那一段的高峰
- 上傳自己的影片，可以逐格、標記「引拍最低點」和「擊球瞬間」、和動畫同步、左右翻轉；影片不會上傳
- 「複製這個打法的連結」：每個狀態都有自己的網址，方便分享
- 左手持拍切換
- 頁尾列出數據來源，並說明哪些是示意數字
- 結尾導流文案：「看懂了，下一步是練到身上」，接到教練課
- 人物是 SVG 畫的 2.5D 角色，不是真 3D；有用 Vercel Analytics

**對 PickleFun 的具體建議**

1. **每章結尾加「口訣、常見錯誤、場上練習」卡片**。這套格式很好記，也很適合截圖分享。
2. **加進度和完成感**：每章打勾、總進度百分比、全部完成後給一張可分享的「規則畢業證書」，順便導去下載計分板。
3. **每種示範都要有可分享的網址**：例如 `/kitchen#volley-in-kitchen` 直接打開那個犯規示範，教練和球友可以直接丟連結解釋規則。
4. **3D 鏡頭加預設視角和提示**：例如「看側面最清楚」，不要只讓人自己轉。
5. **左手持拍切換、播放速度**，成本低、體貼。
6. **SEO 要贏它**：修練手冊整份靠 JavaScript 產生內容，抓網頁只抓得到標題，搜尋引擎很難收錄。PickleFun 的規則內容要讓伺服器先產出完整文字（SSR），搶規則關鍵字。
7. **贊助可以試**：完成時跳出贊助，比放一個「贊助」按鈕自然。但我們主要的變現還是計分板。

→ **可以考慮合作**：PickleFun 教規則、NinjaPB 教技術，互相導流；它的學員也需要計分板。

---

## 4. 整體觀察

1. **玩家端沒人收錢**。台灣玩家不習慣為工具付費，所有人都在補貼玩家、向球館收錢。
2. **球館 SaaS 正在打價格戰**：LinkCourt 有免費版，PickleBook 不收年費，PickleGO 收一次性費用。三家同時搶 100–150 家民營球館。
3. **LINE 是基礎建設**：登入、聯絡、Bot、社群都靠 LINE。
4. **DUPR 是共同語言**：揪團要分級、賽事要信賴分數，誰能把比分送進 DUPR，誰就有黏著度。
5. **互動教學才剛開始**：多數還是部落格文章和靜態資料站。NinjaPB 已經做了免費的雙語互動技術教學，但規則教學和 3D 仍是空白。
6. **場邊計分體驗很弱**：DUPR 官方 App 有廣告和付費牆，PickleGO 和資料站的計分器偏工具型，沒有做原生體驗（Live Activity、Apple Watch、觸覺回饋）。

---

## 5. 對 PickleFun 的建議

**定位上不要正面打揪團和訂場。** 那裡已經有 PickleTown、PickleGO 兩個資源投入很快的玩家，加上三家球館 SaaS。

我們有優勢的地方：
1. **3D 規則教學是獨家**。對手多半只有文字和圖片，最接近的 NinjaPB 教的是技術，而且是 2D。網站繼續做 SEO 內容，搶「匹克球規則」「怎麼計分」「廚房規則」這類新手關鍵字，這些搜尋量在 2026 年應該最大。
2. **iOS 計分板走「原生、好看、場邊零摩擦」**：Live Activity、Apple Watch、觸覺回饋、離線。這是 Web 型的 PickleGO 和資料站做不到的。
3. **可以考慮的串接**：
   - 計分結果**匯出成 DUPR 可用的格式**，或之後申請 DUPR 合作。這是黏著關鍵，PickleTown 和 PickleGO 都已經在做。
   - **和 PickleTown 合作而不是競爭**：它缺教學和好的計分，我們缺玩家網路。可以探索深連結，例如「揪團結束 → 用 PickleFun 計分」，或「新手 → 先看 PickleFun 3D 教學」。
4. **商業模式選項**（玩家付費意願低）：
   - 計分板免費，進階功能訂閱或一次買斷：歷史統計、Apple Watch、分享卡樣式。
   - 教學內容授權給球館或教練當新手課教材（PickleLand 證明教學有市場）。
   - 球館場邊大螢幕計分或直播模式，賣給球館（To B）。
5. **先處理撞名**：桃園已經有「瘋匹克 PickleFun」球館。

---

## 6. 另一個優勢：PickleFun 從第一天就能做全球

台灣對手的護城河都綁在本地，出不了國：

| 對手 | 綁在本地的東西 |
|---|---|
| PickleTown | 價值來自在地球友網路和球館；有海外球場資料和英文介面，但社群在台灣 |
| PickleGO、iPickleball、聚會所 | LINE 登入、LINE Bot、中文介面 |
| LinkCourt、PickleBook | 藍新金流、台灣電子發票、在地球館業務 |
| PickleLand、PaddleLab、資料站 | 中文內容、蝦皮聯盟 |

PickleFun 不需要本地網路效應，可以直接賣到國外：
- **規則是全球共通的**：3D 教學和計分邏輯在哪個國家都一樣，做一次就能賣到每個市場。
- **網站已經中英雙語**，場景有東京鐵塔、雪梨歌劇院、台北 101、富士山，本來就是國際化的設計。
- **iOS 計分板不需要球館或社群就能用**：一個人下載就有價值，可以在全球 App Store 直接上架。
- **最大的市場在美國**，其次是東南亞（越南、菲律賓）、澳洲、日本、印度。台灣只是起點。

### 但全球的對手不一樣，要分開看

**計分板：海外已經很擠。** App Store 上有一大批 Apple Watch 優先的計分 App：

| App | 特色 |
|---|---|
| Dropshot | Apple Watch 和 iPhone，可接實體計分板、同步給其他球員 |
| Side Out | 較早的 Watch 計分 App，附 iPhone 計分板模式 |
| DinkTally | Watch 透過 iCloud 同步，統計勝率、發球效率；計分免費 |
| Rally | 從手腕追蹤發球方和站位；比賽歷史和統計要付費 |
| PickleBoard | 主打 iOS 26／watchOS 26、Live Activity、動態島 |
| Score Keeper for Pickleball、Score Stacker | 把比賽存進 Apple 健康當運動紀錄 |

→ 在海外，「原生、Live Activity、Apple Watch」**已經是基本配備，不是差異化**。台灣對手沒做原生，但海外很多人做了。

**教學：海外仍然稀少，這才是全球的切入點。**

| 產品 | 形式 |
|---|---|
| Pickleheads | 網站上約 15 分鐘的免費新手課（規則、計分、發球、站位），有約球 App，但沒有互動教學 App |
| NinjaPB（台灣，免費） | 15 章遊戲化戰術手冊、發力時序互動動畫，中英雙語；重點是技術，規則只有一章，2D |
| All About Pickleball（iOS，US$2.99） | 點球場區域學名稱、測驗、單打雙打模擬，離線可用。**概念最接近我們**，但是 2D，而且只有英文 |
| Ruley | AI 裁判：描述情況，它告訴你適用哪條規則 |
| Pickleball Rules Official（US$19.99） | 依 2026 USA Pickleball 規則書回答是非題，偏查詢工具 |

→ 全球都沒有 **3D、多語、免費好入門** 的規則教學。這是 PickleFun 在全球最站得住的位置。

### 對全球策略的建議

1. **用教學打全球，計分板當留存工具**：3D 教學網站做英文 SEO（「pickleball rules」「how to keep score in pickleball」「kitchen rule」），帶人下載計分板。
2. **計分板在海外要找第二個差異點**，光做原生不夠。可以考慮：
   - 和 3D 教學連動：計分時看不懂就點一下，跳到那條規則的 3D 示範
   - 對新手友善：自動提示誰發球、站哪邊，邊打邊學
   - 多語：日文、韓文、越南文、西班牙文。多數計分 App 只有英文，但 PicklePoints 已支援 18 種語言（見第 7 節）
3. **語言順序**：英文（美國）→ 日文 → 越南文、菲律賓英文市場（東南亞匹克球正熱）→ 西班牙文。順序是建議，進場前要再查各國的玩家數。
4. **DUPR 是全球通用的**：做好 DUPR 匯出，在每個市場都有用。

---

## 7. 目標市場逐一看：英語、日本、越南（2026-12-10 加入）

三個市場的共同結論：**沒有人做互動式的規則教學；計分 App 都很小，沒有一款累積到夠多評價。** 會贏的不是功能多，而是「規則講得對、在地用語、分享到當地的聊天軟體」。

| | 英語（美國為主） | 日本 | 越南 |
|---|---|---|---|
| 市場熱度 | 最大，平台已成熟 | 約 33 萬人，一年長約 7 倍（業者推估） | DUPR 越南球員 2025 年成長 184%；2026 年初河內球場供過於求 |
| 規則教學 | 文章、YouTube、US$19.99 問答 App；**沒有互動式** | 協會官網純文字加 2 張圖；**沒有日文互動教學或測驗 App** | 只有部落格文章，**彼此說法還矛盾** |
| 計分 App | 很多，但最多只有 134 則評價 | 2 款日文 App，評價少到商店不顯示 | PicklePoints、PickleTour 等，評價個位數到十幾則 |
| 聊天與分享 | 簡訊、Meetup | **LINE** | **Zalo**、Facebook、TikTok |
| 揪團平台 | Pickleheads、DUPR、Pickleball+ | 沒有主導者：LINE、Luma、Meetup、場館網站 | **Reclub**（胡志明市最大社團 1 萬多人） |
| 付款 | App Store | App Store | App Store 可用 MoMo |
| 手機 | iPhone 為主 | iPhone 為主 | **Android 約 61%**（StatCounter 摘要，未直接確認） |

### 7.1 英語市場

**規則教學**

| 產品 | 做法 | 收入 |
|---|---|---|
| Pickleheads | 免費線上新手課加長篇圖解規則指南，有目錄、重點整理、FAQ；標明與 USA Pickleball 合作；每篇最後導去找球場、找教練、球拍測驗、下載 App | App 訂閱：Plus US$2.99／月起，最高 Ultra US$74.99／月；App 4.9 分（1.1 萬則） |
| YouTube 頻道 | The Kitchen 33.2 萬訂閱、Enhance Pickleball 32.4 萬、PrimeTime 17.3 萬等；PrimeTime 官網依技術分類成課程庫 | 會員、聯盟行銷 |
| Selkirk TV | 球拍品牌做的 48 門影音課，可依初中高級篩選，有具名教練 | 帶貨球拍、VIP 會員 US$99／年 |
| Pickleball 360 | 頂尖職業選手的課程，200+ 堂；**10 堂基礎課免費發給合作球會**（廚房規則、兩跳規則、發球） | US$60／月或 US$499／年（另有來源寫更低，價格有出入） |
| PickleballMAX | 新手規則課（規則、廚房、計分、輪替、禮儀），附技能檢核表 | 一次付 US$49.99 |
| Pickleball FYI | 可搜尋規則、FAQ、禮儀，可分享給朋友 | 免費；4.7 分（70 則） |

另外：**美國球會會指定新手先看規則影片當作業**，才能參加新手場（Meetup 上的例子）。目前找不到 USA Pickleball 官方的互動規則 App。

**計分 App**

| App | 評價 | 價格 | 特色 |
|---|---|---|---|
| Pickleball Score Keeper | 4.6 分（134 則） | US$5.99 買斷 | Apple Watch、發球與失誤統計、語音報分 |
| Side Out | 4.5 分（93 則） | 免費 | 語音報「4-2-1」到藍牙喇叭，手錶可獨立使用 |
| Dropshot | 5.0 分（9 則） | 免費；US$4.99 或 US$29.99／年 | 語音報分、**即時比分連結給朋友看** |
| PickleBoard | 1 則 | 免費＋US$4.99 買斷 | Live Activity、動態島、小工具、分享卡 |
| PickleMate | 4 則 | 免費＋US$1.99 買斷 | **問 Siri 現在幾比幾**、語音指令、最佳搭檔統計 |
| Pickleball+ | 4.7 分（3,100 則） | Pro 原本收費，後來改成免費 | 手機和手錶計分、球場、循環賽 |
| DUPR | 3.9 分（4,300 則） | 付費 US$1.99–29.99 | 只記錄結果，沒有即時計分；評論抱怨太多功能要付費 |
| SwingVision | 4.7 分（5,100 則） | US$179.99／年 | AI 自動計分，評論說匹克球準確度不夠 |

→ 語音報分、Apple Watch、存進健康 App 在美國已經是**基本配備**。拉開差距的是：**語音或 Siri 輸入、Live Activity、分享卡、即時比分連結**。一次買斷 US$1.99–5.99 是常見且被接受的價格；訂閱會招來抱怨。

### 7.2 日本

- **協會**：JPA 與 PJF 在 2026 年 4 月合併為 Pickleball Japan（PJ），6 月成為日本體育協會（JSPO）承認團體。
- **企業很積極**：電通投資ピックルボールワン；Mizuno 2026 年 8 月開賣球拍和球鞋；PX League 由 ASICS、Sansan、TBS、Mercari 等企業當隊伍老闆。
- **場館少而貴**：2026 年 1 月東京只有 4 處常設專用球場；PICKLR 豐洲採會員制，月費 ¥22,000 起。Sansan 池袋開幕首月約 6,000 人次，常見三代同堂。

**規則教學**：PJ 官網規則頁是純文字加 2 張圖，沒有可下載的規則書（舊 JPA 的 PDF 已失效）。品牌商用語還不一致，例如 Babolat 混用「ダブルバウンドルール」和「ダブルバウンズルール」。女性雜誌 Oggi 做了 5 回初學者連載，最後導去 Sansan 池袋體驗會。YouTube 走綜藝路線，例如搞笑藝人搭配職業選手的 PICKLEPICKLE；「プロ監修」（職業選手監修）是常見的信任標籤。

**計分 App**：

| App | 價格 | 特色 |
|---|---|---|
| ピックルボールスコアボード | 免費＋廣告；Premium ¥100、去廣告 ¥2,000 | 單雙打、undo、隊名顏色、支援 iPad／Mac |
| PicklePoints（ピクルポイント） | 免費＋廣告；買斷 ¥300／¥800，沒有訂閱 | **18 種語言**、換發球制與 rally 制、Apple Watch 顯示發球者照片、12 種語言語音報分、多裝置同步、網頁即時比分 |

兩款評價都少到 App Store 不顯示分數，**這個類別還沒有領先者**。

**揪團與預約**：沒有主導的 App。ピックルボールワン的網站整合找球場、體驗會、Open Play、賽事，用 LINE 官方帳號（約 7,000 位好友）經營。其他人用 Luma（每場 ¥1,000–2,500）、Meetup、tennisbear、LINE 聯絡。DUPR 主要用在比賽分組，一般球友很少用。

### 7.3 越南與東南亞

- **人數爭議**：有調查說越南有 1,600 萬人打匹克球，被《Tuổi Trẻ》質疑；保守估計是 3–3.5 萬名常態球員、250 多個俱樂部。
- **熱度**：「pickleball」連兩年是越南社群與 Google 上搜尋最多的運動詞。2025 年 1–10 月電商賣出約 9,880 億越南盾的球拍。但 2026 年初河內球場供過於求，人潮下滑。
- **官方**：越南 Pickleball 聯合會 2026 年 7 月成立。體育總局有一份「暫時採用 USA Pickleball 規則」的草案，但沒有文號和日期，無法確認已正式頒布。
- **明星**：Lý Hoàng Nam 2026 年拿下 PPA Asia 河內站單打冠軍，之後成為 DUPR 亞洲第一。
- **菲律賓**：協會列出 504 個俱樂部、1,301 座球場；SM 商場在 29 間商場設了 86 座球場。付款習慣是 GCash、Maya；揪團費 ₱99–180，比越南更在意價格。

**規則教學**：只有媒體、藥局、電商的部落格文章，描述還互相矛盾（例如發球高度）。找不到越南語的線上課。

**計分 App**：

| App | 價格 | 特色 |
|---|---|---|
| PicklePoints | 去廣告買斷 149.000đ 或 59.000đ／年；4.9 分（17 則） | 支援越南語，可投影到電視 |
| PickleTour（越南公司） | 免費；3.9 分（7 則） | 賽程管理、即時記分、直播疊分數 |
| vPickleball | 免費；4.5 分（8 則） | 訂場、俱樂部、賽事即時比分、聊天 |
| Picball（Zalo 小程式） | 宣稱免費 | 在 Zalo 裡開局、記戰績、約裁判（只有宣傳文章，未查證） |

**揪團**：**Reclub** 是越南實際上的主力。胡志明市 Ace Squad 社團 10,823 名成員、2,872 場活動。App 免費，靠廣告和 Supporter 訂閱（US$2.99／月）；4.8 分（887 則）。它已經有循環賽配對、球員自行記分、送 DUPR。App 內不能付款，球員上傳轉帳截圖給主辦。俱樂部在 Reclub 頁面掛 Zalo 群連結，依 DUPR 程度分局（2.8+、3.0+）。網路上有冒充聯合會的 Facebook 詐騙粉專。

### 7.4 各市場值得學的做法

**英語市場**
1. **規則頁就是 SEO 入口，每課結尾給下一步**：找球場、下載計分板。〔Pickleheads、DUPR〕
2. **借權威**：標明依據 2026 USA Pickleball 規則、條文編號、更新日期；找具名教練或選手背書。〔Pickleheads、Selkirk TV、Pickleball 360〕
3. **把教學做成球會的「新手作業」**：給球會可分享的連結、QR code 海報和可列印講義。〔Meetup 球會、Pickleball 360 免費課給合作球會〕
4. **依程度分級、短課、結尾給檢核表或證書**。〔Selkirk TV、PickleballMAX〕
5. **測驗當分享鉤子**。〔Pickleheads 球拍測驗〕
6. **計分板差異點**：問 Siri 比分、喊「point」記分、Live Activity、分享卡、即時比分連結。〔PickleMate、Dropshot、PickleBoard〕
7. **一次買斷 US$1.99–5.99，不做訂閱**。〔PickleBoard、PickleMate、Score Keeper；DUPR 訂閱招抱怨〕
8. **直播疊加比分**：給直播主一個瀏覽器疊加層，成本低。〔KeepTheScore、ScoreBird〕

**日本**
1. **用語跟 PJ 官方**：ノンボレーゾーン（キッチン）、ツーバウンドルール、フォルト、サイドアウト。品牌商的叫法（ダブルバウンド）放進名詞表當別名，搜尋也找得到。
2. **報分用片假名**：「スリー・ワン・ツー」，開局 0-0-2；大字顯示和語音都照這個。
3. **支援 rally 制、15 分局和 deuce**：日本有比賽用這種賽制，PicklePoints 也已支援。
4. **低價買斷**：日區同類付費項目 ¥100–2,000，PicklePoints 買斷 ¥300／¥800。
5. **搶先累積評價**：App 名稱和副標題放「ピックルボール 得点板／スコアボード」，前幾十則評價就可能拿下這個類別。
6. **LINE 一鍵分享**：結果卡、規則卡都要能分享到 LINE，考慮開 LINE 官方帳號。
7. **「プロ監修」**：找日本選手監修規則內容並標示。
8. **內容導向實體體驗會**：在體驗會或合作場館放 QR code。〔Oggi→Sansan〕
9. **「和網球哪裡不同」切入**：72.5% 的網球玩家對匹克球有興趣，是最大的轉換族群。
10. **照顧長輩和多世代**：大字、高對比、操作少。
11. **短影音加綜藝感**：3D 球場剪成「這球犯規嗎？」短片，發到 X、TikTok、IG。

**越南與東南亞**
1. **用「正確」做差異化**：越南語文章互相矛盾。標明「依 USA Pickleball 規則」，名詞統一用「vùng bếp」（廚房），報分統一「5-3-1」格式。
2. **分享預設走 Zalo**：規則卡、戰績圖要針對 Zalo 預覽做好；長期可評估 Zalo 小程式版計分板。
3. **和 Reclub 互補，不硬碰**：Reclub 已經包辦揪團、循環賽、DUPR。PickleFun 計分板專注單場體驗（大字、離線、undo），打完輸出戰績圖貼回 Zalo 或 Reclub。
4. **價格錨點**：PicklePoints 買斷 149.000đ。PickleFun 建議 49.000–99.000đ，並標明可用 MoMo 付款。
5. **Android 佔多數**：網站上放免費的網頁版計分板當入口（PickleFun 的 `/score` 已經有）。
6. **名詞表加 DUPR 程度說明**：越南揪團都用 2.8+、3.0+ 分局，新手需要知道是什麼意思。
7. **裁判模式與報分練習**：越南裁判多是新手，河內一期裁判培訓約 500 人報名。計分板可加「裁判模式」提示報分，網站做報分練習小遊戲。
8. **大螢幕模式**：PicklePoints 可投影電視、PickleTour 能直播疊分數；做 iPad／電視計分板模式。
9. **影音先行**：越南討論集中在 Facebook、TikTok、YouTube。3D 動畫輸出成直式短片，用本土明星 Lý Hoàng Nam 的關鍵球當題材。
10. **熱潮退了，鎖定長尾新手**：做「luật pickleball」「cách tính điểm」這類長尾 SEO。
11. **建立信任**：有假聯合會詐騙，網站清楚標示規則出處，不碰收款或報名費。
12. **菲律賓直接用英文版**，價格要更低。

### 7.5 跨市場的共同做法（優先順序）

1. **標明規則出處和更新日期**：三個市場都缺「講得對」的規則內容。
2. **在地用語和報分讀法**：日文片假名、越南文 vùng bếp 和 5-3-1、英文 4-2-1。
3. **分享到當地聊天軟體**：LINE（日本、台灣）、Zalo（越南）、簡訊（美國）。結果卡和規則卡要針對預覽做好。
4. **網頁版計分板當入口**：越南 Android 多、日本長輩多，`/score` 不用下載就能用，再導去 iOS。
5. **iOS 一次買斷，各國用當地錨點定價**：美國 US$1.99–5.99、日本 ¥300–800、越南 49.000–99.000đ。
6. **計分板差異點**：問 Siri 比分、Live Activity、分享卡、大螢幕模式、rally 制與 15 分局。
7. **教學變成球會作業**：給球會連結、QR code、講義，並在每課結尾導去計分板。
8. **短影音**：3D 球場剪成「這球犯規嗎？」短片，三個市場都適用。

---

## 來源

- PickleTown：<https://pickletown.app/>、<https://pickletown.app/booking>、<https://apps.apple.com/tw/app/id6756803356>
- PickleGO：<https://picklego.app/zh-TW>、<https://picklego.app/zh-TW/faq>、<https://picklego.app/zh-TW/guide/unmanned-venue>
- LinkCourt：<https://linkcourt.app/for-venues>
- 台灣匹克聚會所：<https://picklejo.tw/about>
- iPickleball：<https://ipickleball.com.tw/>
- PaddleLab：<https://paddlelab.tw/courts/>
- PickleLand：<https://pickleland.tw/taipei-pickleball-courts/>
- PICKLEBALL.TW：<https://p-ickleball.tw/about/>
- GRASS：<https://grass.camp/about>
- Reclub：<https://reclub.co/clubs/@taipei-pickleball-club>
- PicklePickle：<https://www.picklepickle.tw/>
- 中華民國匹克球總會：<https://www.ctpf.org.tw/blog/pickleball-where-to-play-taiwan/>
- 市場規模：<https://www.gvm.com.tw/article/120290>
- 球拍通路：<https://paddlelab.tw/where-to-buy-pickleball-paddle-taiwan/>
- 酒吧球館：<https://www.ettoday.net/news/20260319/3135116.htm>
- 全球計分 App：<https://apps.apple.com/us/app/id6468658333>（Dropshot）、<https://apps.apple.com/us/app/side-out/id1671243214>（Side Out）、<https://apps.apple.com/app/id6790180166>（DinkTally）、<https://apps.apple.com/app/id6780994931>（Rally）
- 全球教學：<https://pickleheads.com/learn-to-play-pickleball>、<https://apps.apple.com/us/app/id6753720220>（All About Pickleball）、<https://apps.apple.com/us/app/id6670603189>（Ruley）、<https://apps.apple.com/us/app/id6761140517>（Pickleball Rules Official）
- 東南亞熱潮：<https://www.philstar.com/horoscope/2026/06/12/2534694/pickleball-boom-fuels-sports-tech-growth-philippines>

**第 7 節：英語市場**
- Pickleheads：<https://www.pickleheads.com/guides/how-to-play-pickleball>、<https://apps.apple.com/app/id6448714446>
- YouTube 訂閱數：<https://videos.feedspot.com/pickleball_youtube_channels/>
- Selkirk TV：<https://www.selkirk.com/pages/selkirktv-courses>
- Pickleball 360：<https://video.pickleball360.com/join>、<https://video.pickleball360.com/pages/apr-exclusive>
- PickleballMAX：<https://pickleballmax.teachable.com/p/pickleball-for-beginners/>
- Pickleball FYI：<https://apps.apple.com/us/app/pickleball-fyi/id1495262689>
- 球會新手作業：<https://www.meetup.com/wakefieldpickleball/events/nfqhhryzmbnb>
- 計分 App：<https://apps.apple.com/app/id1217654817>（Score Keeper）、<https://apps.apple.com/us/app/-/id1668162566>（PickleBoard）、<https://apps.apple.com/us/app/picklemate/id6760269168>（PickleMate）、<https://apps.apple.com/us/app/pickleball/id1262785848>（Pickleball+）、<https://apps.apple.com/us/app/-/id1567932355>（DUPR）、<https://apps.apple.com/us/app/swingvision-tennis-pickleball/id989461317>（SwingVision）
- 直播疊加：<https://keepthescore.com/pickleball-scoreboard/>、<https://scorebird.com/sports/pickleball>

**第 7 節：日本**
- 玩家推估：<https://prtimes.jp/main/html/rd/p/000000024.000133975.html>
- 協會合併：<https://prtimes.jp/main/html/rd/p/000000022.000144389.html>
- 場館與企業：<https://news.mynavi.jp/article/20261026-5090022/>、<https://www.excite.co.jp/news/article/Prtimes_2026-07-23-160669-14/>、<https://www.watch.impress.co.jp/docs/news/2124158.html>
- PJ 規則頁：<https://japanpickleball.org/pickleball/rule/>
- Oggi 連載：<https://oggi.jp/7901464>
- 計分 App：<https://apps.apple.com/jp/app/app/id6443480460>、<https://apps.apple.com/jp/app/picklepoints/id6744628482>
- ピックルボールワン：<https://pickle-one.com/>

**第 7 節：越南與東南亞**
- 人數爭議：<https://news.tuoitre.vn/pickleball-groups-claim-of-16-million-vietnamese-players-draws-scrutiny-103251127164702088.htm>
- DUPR 成長：<https://www.dupr.com/vi/post/malaysia-and-vietnam-are-leading-asia-pickleball-market>
- 消費規模：<https://e.vnexpress.net/news/life/trend/vietnam-s-pickleball-boom-turns-fast-growing-sport-into-new-gold-mine-4992840.html>
- 熱潮退燒：<https://nhandan.vn/thay-gi-sau-con-sot-pickleball-ha-nhiet-post963745.html>
- 聯合會成立：<https://nhandan.vn/dai-hoi-thanh-lap-lien-doan-pickleball-viet-nam-post978445.html>
- Lý Hoàng Nam：<https://english.vov.vn/en/sports/ly-hoang-nam-wins-ppa-tour-asia-hanoi-cup-2026-after-straight-sets-victory-post1281490.vov>
- 計分 App：<https://apps.apple.com/vn/app/id6744628482>、<https://apps.apple.com/vn/app/id6751782659>、<https://apps.apple.com/vn/app/id6737280553>
- Reclub：<https://apps.apple.com/app/id1323924315>、<https://reclub.co/clubs/@pickleballacesquad>、<https://pickleball.reclub.co/faq>
- MoMo 付 App Store：<https://www.momo.vn/tin-tuc/tin-tuc-su-kien/vi-dien-tu-momo-gio-day-co-the-duoc-dung-lam-phuong-thuc-thanh-toan-cho-app-store-va-cac-dich-vu-apple-khac-tai-viet-nam-911>
- 越南手機系統：<https://gs.statcounter.com/os-market-share/mobile/viet-nam>
- 菲律賓：<https://www.pickleball.ph/2026-ppf-championship-480734-981871.html>、<https://www.philstar.com/bansa/2026/06/11/2531406/sm-active-hub-leads-philippine-pickleball-boom-86-courts-nationwide>

沒有查到的：taipeipickleballbase.app（頁面要登入才看得到）、Gobooking（首頁沒有內容）、PicklePickle 訂場價格（被限流）、PicoDaily LINE 社群（找不到網站）。
