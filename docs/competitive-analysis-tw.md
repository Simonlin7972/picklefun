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

## 7. 目標市場逐一看：英語、日本、越南、韓國、其他英語市場、西語市場（2026-12-10 加入）

所有市場的共同結論：**沒有人做互動式的規則教學；計分 App 都很小，沒有一款累積到夠多評價。** 會贏的不是功能多，而是「規則講得對、在地用語、分享到當地的聊天軟體」。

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

### 7.4 韓國

- **規模還小但長得快**：大韓匹克球協會估計玩家 1 萬多人、約 100 個俱樂部（協會自估，非官方統計）；2023 年社群估計約 5,000 人。DUPR 韓國用戶 12 個月成長 159%，全球成長第 7 快；2026 年 10 月 Naver「피클볼」搜尋量是前一年的 2.2 倍。
- **協會在找數位合作**：大韓匹克球協會 2025 年與 AI 轉播平台 POCHAK 合作；2026 年 5 月找了「運動 IT 部門」官方贊助商，計畫做 AR 內容、學校教育和數位平台。沒查到協會分裂的報導。
- **場地少**：首爾光나루漢江公園 2026 年 4 月啟用 14 面專用球場，平日每小時 ₩4,000、假日 ₩5,200，先搶先贏，一次最多 3 小時。很多俱樂部只能自己租室內體育館。
- **公部門開課**：陽川區有免費課；釜山開給 50 歲以上的課，每期 ₩30,000。
- **品牌**：FILA 在樂天世界購物中心開專賣店並附標準球場；HEAD、Skechers、JOOLA 贊助賽事或選手。職業選手不到 10 人。
- **族群**：原本以熟齡為主，現在多了年輕上班族、外國居民和網球轉來的人；藝人上綜藝打球帶起話題。

**規則教學**：**找不到韓文的官方規則書**，大家多半引用 USA Pickleball 規則。內容以 YouTube 為主，例如조연희 教練的「5 分鐘入門」加 1 分鐘發球 Shorts，都用「和網球比較」來講。Class101 上沒有匹克球課，實體課在 Soomgo 預約。

**用語慣例**：「키친」最常用，常加註「논발리존／노발리 존／비발리존」；「투 바운스 룰」「딩크」「사이드아웃」；報分用「0-0-2」三碼；介紹時幾乎都說「結合網球、羽球、桌球」。

**計分 App**（韓國 App Store）：**找不到韓國本地、韓文介面的匹克球專用計分 App。**

| App | 價格 | 特色 |
|---|---|---|
| Pickleball Score Keeper | 買斷 ₩9,900 | 只有英文；Watch、語音報分 |
| Racketly | 訂閱月 ₩3,400–6,600、年 ₩20,500–49,000、終身 ₩149,000；5.0 分（3 則） | 有韓文（15 種語言），多種球拍運動、Watch、Siri |
| Baceline 베이스라인 | 免費＋PRO／ULTRA 訂閱；4.6 分（373 則） | 網球、羽球、匹克球的報名、繳費、賽程、訂場、評分 |
| 스코어밴드 | 免費；3.0 分（6 則） | 羽球俱樂部的排名賽、手環計分、直播 |

**揪團動線**：在**當근（Daangn）**發現球隊 → 導到 **KakaoTalk 開放聊天室**或 Naver Cafe；市級協會在 **Naver Band** 公告。例如有俱樂部標榜「一個人來也能配對、不用帶裝備、歡迎新手」。外國居民靠社群自己做的試算表找場地。

**手機**：Android 62%、iOS 38%（StatCounter 2026 年 9 月）。

### 7.5 美國以外的英語市場

| 國家 | 規模 | 規則依據 | 訂場與揪團 | iOS 佔比 |
|---|---|---|---|---|
| 英國（英格蘭） | 協會會員 1.8 萬，估計 6.5 萬人在打；目標 2030 年 100 萬人 | 直接用 USA Pickleball 2026 規則書；寫法「non-volley zone (kitchen)」並列 | ClubSpark（網球協會系統）、Playtomic、Dinks；GLL/Better 連鎖休閒中心 50 多家開匹克球 | 51% |
| 加拿大 | 約 180 萬人，年增 14%；魁北克 43 萬人；協會付費會員 9.4 萬 | USA Pickleball 2026 規則，**英文和法文版** | 各市政府系統、CourtReserve 的 PickleX Canada | 65% |
| 澳洲 | 登記 2.8 萬人、425 個俱樂部；國家調查約 15.5 萬人在打（前一年 9.2 萬） | GPF 規則書（摘要感謝 USA Pickleball） | The Picklr 室內連鎖計劃開 50 家；協會和 DUPR 合作 | 61% |
| 紐西蘭 | 沒有全國統計；太平洋島民社群是成長主力 | — | Hello Club 做協會會員管理；退休村業者當白金贊助 | 49% |
| 印度 | 活躍球員從約 6 萬長到 15 萬以上；球場 1,200 座以上 | 沒找到 IPA 規則書；**IPA 和 AIPA 爭國家協會資格，還沒定案** | Playo（抽佣訂場）、Hudle、KheloMore、Picklebay；**實際靠 WhatsApp 群組** | **5%** |
| 新加坡 | 公營 ActiveSG 球場 80 座以上，2023–2025 年訂場量長約 10 倍 | 沒找到協會規則書 | 官方 MyActiveSG+（每小時 S$4.50–9.50，尖峰抽籤）；Reclub 登記出席、PayNow 收錢 | 52% |
| 菲律賓 | 504 個俱樂部、1,301 座球場 | — | Reclub；GCash、Maya 付款 | **13%** |

**教學**：各國協會都在培養入門教練，例如英格蘭的體驗課與 Leaders 認證、加拿大和網球協會合辦的 Instructor 1、澳洲的 Introductory Coach 和找教練工具、新加坡社區組織每堂約 S$15 的初學課。**沒有一個國家有互動式規則教學。** 加拿大調查中 17% 的人說入門最大障礙是「缺乏資訊」。

**規則更新**：加拿大轉載的 2026 規則寫明，rally 計分已暫定准許，並取消了賽末分「凍結」的限制。

**場地費**：英國散客場 £6–11、新加坡 S$4.50–9.50／小時、孟買 ₹500–1,300／小時。

### 7.6 西班牙語市場

| | 西班牙 | 墨西哥 | 阿根廷、哥倫比亞、智利、秘魯 |
|---|---|---|---|
| 規模 | 約 2 萬人（網球總會說法，二手報導）；50 歲以上成長最快 | 球場 200 座以上；美國退休族聚集在聖米格爾、查帕拉湖、巴亞爾塔港 | 都在早期：智利訂場量年增約 200%，哥倫比亞 2024 年 850 多次訂場 |
| 管理 | 併入皇家西班牙網球總會（RFET），有 DUPR 評級合作、+18／+50 全國賽 | 不明確：墨西哥總會和職業聯盟並存 | 各國總會成立中或剛成立 |
| 規則 | RFET 有 USA Pickleball 規則的西語版，另有附西語字幕的規則影片清單 | 沿用美國規則 | — |
| 用語 | pista、pala、cocina；公制 2,13 m | cancha；pala 和 paleta 混用 | 阿根廷說 paleta |
| 計分 App | 只有英文 App（€0.99）和 Apple Watch App（€1.99），都沒有評分 | 3 款都只有英文：iPickleBall Counter 69 MXN、PickleBoard Pro 99 MXN | — |
| 揪團與訂場 | **Playtomic 已改名「Padel & pickleball」**，padel 俱樂部加開匹克球場 | Playtomic、Pickleheads、WhatsApp | 布宜諾斯艾利斯多用 WhatsApp 或電話；智利、哥倫比亞用 easycancha |
| iOS 佔比 | 28.5% | 24% | 阿根廷 13%、哥倫比亞 25% |

**最直接的對手是 VISU**：免費的西語網頁計分板，有 0-0-2 三碼和傳統換發計分，還能嵌入別的網站；另有西語規則文章，但只有靜態圖。

**術語陷阱**：兩跳規則要寫「regla de los dos botes」。「doble bote」在規則裡是另一種失誤（球在同一邊彈兩次），但很多人會用這個詞搜尋。

**padel 是最大的轉換來源**：西班牙 padel 執照約 10.9 萬張，墨西哥 padel 人口超過百萬；俱樂部直接改建球場加開匹克球。

**拉美動向**：DUPR 2026 年和拉美訂場平台 PICKCR、西語媒體 Hablemos De Pickleball 合作。

### 7.7 各市場值得學的做法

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

**韓國**
1. **補上「韓文規則」的空白**：做韓文規則頁，每條標明依據 2026 USA Pickleball 規則。韓國找不到韓文規則書，SEO 機會很大。
2. **用語以「키친」為主**，第一次出現寫「키친（논발리존／노발리 존）」，三種寫法都搜得到；報分用「0-0-2」。
3. **用「和網球、羽球、桌球比較」切入**，鎖定網球和羽球轉來的人。〔조연희 教練、韓國媒體〕
4. **5 分鐘入門加 1 分鐘 Shorts 兩種長度**：3D 動畫剪成直式短片。
5. **照顧熟齡**：大字、高對比、語音報分。〔釜山 50 歲以上課程〕
6. **定價 ₩4,400–6,600 買斷加完整韓文**：韓區唯一的買斷 App 要 ₩9,900 且只有英文；有韓文的 Racketly 是訂閱制。
7. **分享走 KakaoTalk**：比分卡和規則頁一鍵分享到 KakaoTalk，做好預覽圖。〔Daangn 球隊都導到 Kakao 開放聊天室〕
8. **輪流上場小工具**：韓國場地少、人多，俱樂部要排隊輪換。
9. **Android 62%**：網頁計分板 `/score` 要好用。
10. **SEO 同時做 Naver**：到 Naver Search Advisor 登錄，開 Naver 部落格同步發文；社群內容多在 Naver Cafe、Band、Daangn，Google 抓不到。
11. **找協會和生活體育教室合作**：大韓匹克球協會正在找「運動 IT／教育」夥伴，各區課程也需要教材。

**美國以外的英語市場**
1. **標明規則來源**：英國、加拿大用 USA Pickleball 2026，澳洲用 GPF。頁尾寫「依 USA Pickleball 2026／GPF 規則」，附各國協會規則頁連結。
2. **用語並列、拼法在地化**：照英格蘭協會寫「non-volley zone (kitchen)」；英、澳、紐、新、印用英式拼法（centre、colour）；尺寸寫英尺加公尺。
3. **加拿大做法文**：魁北克 43 萬球員，加拿大協會本身就是英法雙語。
4. **主打「新手的第一頁」**：加拿大 17% 的人卡在「缺乏資訊」。
5. **做免費「教學模式」給入門教練**：例如可投影的 3D 球場，直接拿去上體驗課。管道：英格蘭體驗課與 GLL/Better 中心、澳洲 Introductory Coach、加拿大 Instructor 1、新加坡社區初學課。
6. **不做訂場，連過去就好**：ClubSpark、Playtomic、MyActiveSG+、Playo、Hello Club、Reclub 都已經在地化。
7. **WhatsApp 分享**：印度靠 WhatsApp 揪團，新加坡靠 Reclub 加 PayNow。
8. **依 iOS 佔比分配**：iOS App 先主攻加拿大（65%）和澳洲（61%）；印度（Android 95%）、菲律賓（Android 87.5%）主力放免費網頁版。
9. **買斷價低於打一場的錢**：英國散客場 £6–11、新加坡 S$4.50–9.50。
10. **計分板跟上規則**：預設傳統換發計分，另提供 rally 計分；2026 規則已取消賽末分凍結。
11. **老少都照顧**：紐西蘭有退休村贊助、加拿大 Z 世代成長 85%、英國有青少年聯賽。
12. **印度保持中立**：IPA 和 AIPA 爭議未定，不要自稱官方，也不要只連其中一個協會。

**西班牙語市場**
1. **術語寫對**：用「regla de los dos botes」，把「doble bote」放進名詞表當常見誤用，搜尋也找得到。〔VISU〕
2. **分兩個西語版本**：西班牙用 pista、pala、vosotros；拉美用 cancha，球拍寫 pala／paleta。詞彙集中一張表管理。
3. **「cocina」和「zona de no volea」並列，尺寸用公制**。〔RFET、hola.com〕
4. **對齊 RFET 西語規則並附連結**，借官方權威。
5. **西語語音報分「cero, cero, dos」**：西班牙和墨西哥商店裡的計分 App 全是英文，西語化本身就是差異化。
6. **網頁計分板至少追平 VISU**（免費、0-0-2），再用 3D 和「為什麼是 0-0-2」的互動解說拉開差距。
7. **定價對齊 €0.99–1.99、69–99 MXN 買斷**。
8. **拉美 iOS 只有 13–25%**：網頁計分板是主要入口；iOS App 主攻西班牙和墨西哥的外籍族群。
9. **寫「給 padel 玩家的匹克球」**：哪裡一樣、哪裡不同，對應網站的「和網球哪裡不同」。
10. **照顧 50 歲以上**：大字、高對比、操作少。
11. **WhatsApp 分享**：比分卡、規則連結要有好看的預覽圖。
12. **合作管道**：西語頻道、Hablemos de Pickleball、太陽海岸和聖米格爾的外籍社群（英西雙語）。

### 7.8 跨市場的共同做法（優先順序）

1. **標明規則出處和更新日期**：所有市場都缺「講得對」的規則內容；韓國連韓文規則書都沒有，越南文章互相矛盾。
2. **在地用語和報分讀法**：英文 4-2-1 與「non-volley zone (kitchen)」並列、日文片假名「スリー・ワン・ツー」、韓文「키친」與 0-0-2、越南文 vùng bếp 與 5-3-1、西語「cero, cero, dos」與 regla de los dos botes、加拿大法文。
3. **分享到當地聊天軟體**：LINE（台灣、日本）、KakaoTalk（韓國）、Zalo（越南）、WhatsApp（印度、新加坡、西語市場）、簡訊（美國）。結果卡和規則卡要針對預覽做好。
4. **網頁版計分板當入口**：Android 佔多數的市場很多（印度 95%、阿根廷 87%、菲律賓 87.5%、墨西哥 76%、西班牙 71.5%、韓國 62%、越南約 61%），`/score` 不用下載就能用，再導去 iOS。
5. **iOS 先打 iPhone 多的市場**：加拿大 65%、澳洲 61%、美國、日本；英國、新加坡、紐西蘭約一半。
6. **iOS 一次買斷，各國用當地錨點定價**：美國 US$1.99–5.99、日本 ¥300–800、韓國 ₩4,400–6,600、越南 49.000–99.000đ、西班牙 €0.99–1.99、墨西哥 69–99 MXN；原則是低於當地打一場的錢。
7. **計分板差異點**：問 Siri 比分、Live Activity、分享卡、大螢幕模式、rally 制與 15 分局、輪流上場。
8. **教學變成球會和入門教練的教材**：給連結、QR code、講義和可投影的教學模式；各國協會都在培養入門教練。
9. **SEO 不只 Google**：韓國要做 Naver。
10. **從相近運動轉換**：網球（日本、英語市場）、羽球和桌球（韓國）、padel（西班牙、拉美）。
11. **短影音**：3D 球場剪成「這球犯規嗎？」直式短片，每個市場都適用。

---

## 8. 目標族群：新手（打不到 10 場）與臨時約打的人（2026-12-10 加入）

**為什麼值得切**：美國 SFIA 2025 年資料，一年打 1–7 次的「休閒」玩家 1,680 萬人，一年 8 次以上的「核心」玩家 748 萬人。**約七成玩家一年打不到 8 次**，正是這兩群人。各國的計分 App 和揪團平台多半做給核心玩家（DUPR、循環賽、評級），這兩群人反而沒人照顧。

> 研究限制：Reddit、AARP、The Villages 論壇擋了自動抓取，所以使用者原話主要來自 App Store 評論、新手第一人稱文章和 pickleball.com 專欄。不少教學文是廠商寫的，引用時已標註。

### 8.1 新手卡在哪裡（依證據強度）

| 類型 | 卡住的點 | 證據 |
|---|---|---|
| 規則：計分 | **三個數字、發球員編號、開局 0-0-2** 是最普遍的困惑；新手以為整場都是 1 號發球 | USA Pickleball、The Dink、多篇計分指南 |
| 規則：得分 | 接發方贏球只換發、不加分，新手以為該加分、甚至以為計分板壞了 | Bounce |
| 規則：廚房 | 截擊後衝力踩進廚房也算犯規；反過來，以為廚房不能站（「廚房不是岩漿」） | DUPR、PlayPickleball |
| 規則：兩跳 | 和「double bounce」（同一邊彈兩次）搞混 | Pickleheads |
| 場上 | 長回合打完就忘了比分；記錯發球員導致站錯格 | Star Player Academy、Selkirk |
| 社交 | **怕融入不了**：第一次自己去開放場，在停車場差點掉頭；小團體直接說不；球拍架輪替規則各場不同 | pickleball.com 專欄、Pickleball Union、Selkirk |
| 技術 | 大約要 15–25 小時才開竅；網球的大力揮拍反而扣分 | The Dink |

**退坑的原因**：被排擠、覺得學習過程被人看笑話、進步不如預期、球場太擠（DUPR 調查 44% 提到）。
**留下來的原因**：被主動邀請（「Hop in!」「下週還來嗎？」）、跟同程度的人玩得開心、看得到自己進步。

### 8.2 臨時約打的人要什麼

1. **打一打就忘了比分，然後吵起來**：評論說計分 App「解決了很多記錯的比分」；休閒場常見做法是小爭議就重打這一球。
2. **聽不到報分**：「一半的時間聽不到報分」。
3. **手機不在身上**：「我上場不帶手機」，手機多半在包包裡，想要手錶版。
4. **誤觸**：錶冠被轉到、誤按「結束比賽」無法復原。
5. **設定太多**：還沒開打就要註冊帳號、畫面太進階，被點名批評。
6. **沒人想當記分員**：預設狀況是沒人負責。
7. **程度混雜**：開放場程度落差大。
8. **不用 App 時怎麼做**：指定報分員、在場邊放硬幣或石頭、彩色手環標 1 號發球員；開放場常見「打到 11 分、贏家最多留兩場、贏家拆隊重組」。
9. **落分制越來越常見**：越來越多俱樂部為了讓新手好上手改用落分制（只有兩個數字、打到 15 或 21）；2026 年規則書已寫入落分制，MLP 職業聯賽也用。

### 8.3 從 0 到 10 場的旅程

| 階段 | 他需要 | PickleFun 可以給 |
|---|---|---|
| 第一場之前 | 規則大方向、開放場怎麼加入；信心來自「知道會發生什麼事」 | 「第一場前 5 分鐘」路線：廚房、兩跳、只有發球方得分、怎麼加入開放場 |
| 第一場 | 有人幫忙報分、知道該站哪一格 | 計分板直接開打，球場圖標出四個人的位置 |
| 第 2–5 場 | 自己學會報分、懂發球員怎麼輪 | 每一球後一行字說明「為什麼」，打幾場後自動淡出 |
| 第 6–10 場 | 停滯期，需要小成就和下一步 | 打完的分享卡、「下一步練什麼」 |

### 8.4 PickleFun 的 `/score` 已經有的，和還缺的

**已經做對的**（和競品評論裡的好評一致）：
- 「直接開始」不用填名字就能打，名字之後再補。（競品被批評要先註冊）
- 每一球後的報分三碼加上「發球方／接球方／第幾發球員」說明，還有小球場圖標出誰發球、誰站哪邊。（Side Out 受好評的就是這個）
- 「誰贏這一球」兩顆大按鈕，標明發球方或接球方；復原上一球；防連點重複記分。
- 語音報分、螢幕不會自動關、離線可用。
- 「輪流打」排隊輪換，對應開放場的球拍架。
- 7 分短局。
- 沒人有空記分時，可以打完再補登最終比分。

**還缺的**（依優先順序）：
1. **每一球後說明原因**：例如「接球方贏 → 換發球，不加分」「換 2 號發球」。計分引擎已經會記錄每一球改變了什麼（給 3D 課程用），計分板還沒顯示。打 5 場後自動改成精簡模式。
2. **落分制**：兩個數字、打到 11／15／21，給休閒場和家庭。2026 年規則已寫入。
3. **比分分享卡**：打完產生一張圖分享到 LINE、WhatsApp、KakaoTalk，帶回網站，也製造「下次再約」。
4. **修正比分**：吵起來時可以直接把比分和發球員調成大家同意的狀態，不只是一球一球復原。
5. **戶外高對比模式**：日照下看得清楚（推論，證據少）。
6. **Apple Watch 版**：iOS App 的差異化，網頁做不到；證據是「上場不帶手機」。
7. **開放場規則可選**：贏家最多留兩場、4 上 4 下、贏家拆隊。

### 8.5 規則網站可以加的

1. **「第一場前 5 分鐘」路線**：只教廚房、兩跳、只有發球方得分、怎麼加入開放場，每項一個 3D 鏡頭。
2. **0-0-2 互動模擬器**：使用者自己按「這球誰贏」，3D 球場即時顯示誰發球、站哪一格、為什麼是 2 號。網站的計分課程已經接近這個。
3. **廚房慣性慢動作**：截擊後踩進廚房為什麼犯規，同時說明「站進廚房不算犯規」。
4. **開放場禮儀圖卡**：球拍架怎麼排、4 上 4 下、贏家留場、怎麼開口加入。可以做成可分享的圖。
5. **傳統制和落分制對照**：休閒場建議用落分制，連到計分板。
6. **常見誤解頁**：「double bounce 不是兩跳規則」「接球方贏不加分」「廚房可以站」，這些也是各國語言的搜尋關鍵字。

---

## 9. 重點研究：Pickleheads（美國最大的找球場與揪團平台，2026-12-11 加入）

> pickleheads.com 擋自動抓取，官網、價格頁和 sitemap 是用瀏覽器實際打開讀的（2026-12-11）。標「未驗證」的只有單一或二手來源。

**一句話**：Pickleheads 是「找球場 → 揪團 → 主辦工具」的平台，錢主要向主辦人和場館收；**它沒有單場的即時計分板、沒有互動教學、只有英文**，這三塊正是 PickleFun 的位置。

### 9.1 公司與規模

- **公司**：Dink Technologies, Inc.，總部 Atlanta；三位共同創辦人 Max Ade（CEO）、Ian Langworth（CTO）、Brandon Mackie（COO）。
- **募資**：2022 年 pre-seed 75 萬美元；2025-02 種子輪 250 萬美元（Overline 領投，65 位以上天使）。累計 325 萬到 393 萬美元，各資料庫不一。團隊 8–14 人（未驗證）。
- **規模（官網首頁自報，2026-12）**：80.7 萬會員、485 萬場比賽、2.58 萬個場地、1.02 萬個城市。2024 年底是 34.7 萬人，一年長約 2.3 倍。
- **球場資料**：sitemap 有 25,265 個球場頁、146 國；美國 18,832、加拿大 2,120，**台灣只有 35**。
- **流量**：Semrush 估 2026 年 10 月 75.3 萬次造訪，83% 來自美國；官方自稱每月近百萬人。
- **App**：iOS 4.9 分（1.1 萬則）；Android 4.8 分（3,960 則、10 萬次以上下載，含廣告）。

### 9.2 功能地圖

| 功能 | 內容 |
|---|---|
| 找球場 | 依室內外、畫線、球網、可否預約篩選；資料由球友回報加人工審核；不能直接訂場，導去場館自己的系統 |
| 揪團 | 開放場列表、報名、自動候補、每週固定場自動發邀請、群組聊天、依程度邀請、線上收費（自動退款） |
| 賽制工具 | 循環賽 20 種賽制、聯賽、天梯、小型錦標賽、報到模式、電視看板、觀眾連結、Autopilot 自動開下一輪 |
| 計分 | **沒有單場即時計分板**；比分是循環賽打完後輸入，再算排名。個人戰績要付費才看得到 |
| 評級 | 串 DUPR；自家 RateMyGame 上傳影片給教練評等級 |
| 其他 | 球拍測驗、球拍資料庫、找教練（TeachMe.to）、CourtReserve 訂場系統整合、2026-09 推出 MCP（用 ChatGPT 或 Claude 建賽事） |

### 9.3 商業模式

| 方案 | 月繳 | 年繳 | 主要解鎖 |
|---|---|---|---|
| 免費 | 0 | 0 | 找球場、報名；每月 2 次循環賽；只看得到 7 天內的場次 |
| Plus（球員） | US$2.99 | US$19.99 | 戰績、排行榜、7 天以後的場次、私訊、不限次數 4 人循環賽 |
| Pro（主辦人） | US$24.99 | US$249.90 | 每月 10 次循環賽、每週自動場次、候補、報到 |
| Ultra（場館） | US$74.99 | US$749.90 | 不限次數、聯賽與天梯；CourtReserve 整合另加 US$75、場館曝光另加 US$50 |

- **Plus-power（2025-12）**：主辦人把場次設成「Plus 會員才能報名」，主辦工具就全免費，等於把成本轉給球員。
- **漲價**：Plus 年費從約 US$12 漲到 US$19.99（約 +67%，確切日期未驗證）。2025-12 到 2026-01 iOS 連續出現 1 星評論：「現在連照原本方式用都要收錢」。
- **其他收入**：活動收費和課程抽成、電子報廣告與贊助、50 多個品牌的導購分潤。

### 9.4 成長策略

- **程式化 SEO**：sitemap 約 4.57 萬個網址，包括 2.5 萬個球場頁、1 萬個城市頁、3,016 個「某城市的課程」頁、5,790 個公開群組頁。城市頁標題像「Houston 最受歡迎的 102 個球場」，帶 FAQ 和麵包屑結構化資料。
- **關鍵字**：「pickleball courts near me」第 2 名（月搜尋 9 萬）、「pickleball near me」第 1 名、「pickleball」第 6 名。
- **內容靠導購**：432 篇內容裡 287 篇（66%）是裝備評測。
- **背書**：2024-04 成為 USA Pickleball 官方找球場工具（2,200 名大使協助更新資料）；GPF 官方找球場工具；2026-05 成為 USA Pickleball 休閒賽官方技術夥伴。
- **網路效應**：主辦人拉球員進來，Plus-power 再讓球員付費。

### 9.5 怎麼照顧新手

- **免費影片課**：共 15 分鐘、11 支短片，涵蓋規則、計分、站位、發球和基本擊球；標題還寫著「2023」。
- **規則長文**：「7 條簡單規則」約 4,245 字、22 張圖，和 USA Pickleball 合寫。
- **程度自評**：導去 USA Pickleball 的自評表。
- **缺口**：沒有互動或 3D 教學；沒有給休閒球友的即時計分；只有英文；找不到禮儀和「第一次去開放場」的新手內容；有評論說只收北美電話號碼。

### 9.6 版本節奏

| 時間 | 事件 |
|---|---|
| 2022-02 | 網頁版找球場上線 |
| 2023 秋 | App 上架 |
| 2024-04 | USA Pickleball 官方找球場工具 |
| 2024-10 | 循環賽工具（6 種賽制） |
| 2025-02 | 種子輪，開始收費 |
| 2025-12 | Plus-power、收費牆調整 |
| 2026-04 | Plus 含不限次數 4 人局 |
| 2026-05 | USA Pickleball 休閒賽官方技術夥伴 |
| 2026-06 | v3.0 重寫、CourtReserve 整合 |
| 2026-09 | MCP、單打賽制 |
| 2026-12 | v3.8 Autopilot |

2026 年 iOS 發了 20 多個版本，約每 2–3 週一版，**幾乎都是主辦人和場館功能**。

### 9.7 對 PickleFun 的啟示

1. **不碰球場資料庫、揪團、聯賽**：他們有 2.5 萬個場地、USA Pickleball 背書，每 2–3 週一版。
2. **單場即時計分是他們的空白**：他們打完才輸入比分，戰績和 4 人局要付費。PickleFun 可以直接說「打球當下記分，免註冊、免訂閱」。
3. **一次買斷對比訂閱**：他們漲價後評論變差，PickleFun 的買斷制本身就是賣點。
4. **互動規則教學是空白**：他們只有影片和長文。
5. **非英語市場是空白**：全站英文，台灣只收 35 個場地。
6. **學 SEO 架構但換題目**：不做城市頁，做「每條規則、每種情境、每個常見爭議」一頁，加 FAQ 結構化資料，連到 `/score`。
7. **補新手內容**：禮儀、第一次去開放場怎麼排隊、怎麼報分；接上 PickleFun 的「輪流打」。
8. **互補不對打**：規則頁可以導去 Pickleheads 找球場，甚至談內容或連結交換。
9. **盯住威脅**：他們從 2026-04 開始往休閒計分延伸（4 人局、戰績）。PickleFun 要靠零設定、語音、離線、不用帳號拉開差距，不拼戰績和社群。
10. **AI 入口**：他們已有 MCP；PickleFun 可以做 llms.txt 和結構化規則內容，爭取 AI 回答規則問題時引用。

---

## 10. 遊戲競品：匹克球電玩與 Finger Pickle 的導流定位（2026-12-11 加入）

**一句話**：匹克球遊戲很多但都很小，**沒有一款教規則、用真實的 0-0-2 計分、再把玩家帶去真的打球**；也沒有任何人公開過「玩遊戲 → 去打球」的轉換數據。Finger Pickle 的導流定位是空白市場。

> 研究限制：Roblox 數字取自官方公開 API，Steam 評價取自商店頁（都是 2026-12-11）。Android 安裝數多是第三方估算，標 ⚠。

### 10.1 全部找到的遊戲

**手機（App Store、Google Play）**

| 遊戲 | 操作 | 規則與計分 | 變現 | 熱度 |
|---|---|---|---|---|
| Pickleball Stars（Yudiz） | 3D、左手模式 | 評論說發球站位會錯 | 寶石 US$0.99–49.99、去廣告 US$12.99、**轉蛋** | iOS 3.0（30 則）；Android 約 4 萬安裝 ⚠ |
| Pickleball League（Yudiz） | 手機操作 | **只能截擊、球不能落地**，和真實規則相反 | 包裝 US$4.99–39.99、去廣告 US$9.99 | 評分太少不顯示 |
| PickleBall 3d（Treeobit） | 支援手把；移動被嫌難懂 | 改版成落地得分制 | 操作區下方放廣告被罵 | 約 7.6K 安裝 ⚠ |
| **Pikuball**（PikuGames） | 點按切換挑高、dink、抽球 | **廚房、雙彈跳**、旋轉由伺服器判定 | **無廣告**；內購、賽季通行證、會員 | Android 1.56 萬下載，週增 2.26K |
| **SunPickle**（計分 App 內建 3D 遊戲） | **滑動打出 dink／抽球／放小球／挑高** | 廚房、雙彈跳 | Pro US$4.99／月、US$29.99／年、US$79.99 買斷 | 2026-11 上架，還沒評分 |
| Pickleball Rivals 3D | 滑動＋點擊 | 有廚房 | 未知 | 1 萬以上安裝 ⚠ |
| Pickleball Rising Star（香港） | 操作簡單 | 未說明 | 寶石最高 US$99.99 | 3.5（11 則） |
| Pickleball Anywhere（日本） | 兩種操作 ⚠ | 廚房截擊算失誤 ⚠ | 可能有內購 ⚠ | 剛上架 |
| Pickleball Game、Pickleball Mobile、Pocket Pickleball | — | 電腦對手不守規則、沒教學 | 遊戲幣或募款 | **停更**（2023–2025） |

**網頁**

| 遊戲 | 操作 | 規則與計分 | 變現 | 熱度 |
|---|---|---|---|---|
| **Super Pickleball Adventure** | 方向鍵＋按鍵，**只能用電腦** | 像素風劇情，怪咖對手，不教規則 | 免費 | **Coolmath 4.8 分、3.9 萬票**，品類裡唯一破圈 |
| Kitchen Kizuna（動漫風） | 觸控、左手、單鍵輔助 | **雙彈跳、發球得分或落地得分可選**；排名賽只用真實規則 | 免費 | 搶先體驗 |
| Pickle Rally（Playgama、Y8） | **點擊＝dink、上滑＝抽球、下滑＝挑高；預設自動移動** | 7／11／15 分落地得分 | 免費 | 4.2（10 票）；9 種語言含中文 |
| Pickle Smash（Playgama） | 搖桿＋蓄力滑動 | 提示「別站在廚房」 | 免費 | 4.3（16 票） |
| PicklePop（Playgama） | 上拖抽球、下拖 dink | 街機 7 分或經典計分 | 免費 | 0 票；8 種語言含中文、日文 |
| PickleBall Clash（FRVR） | 抓時機選長短球 | 未說明 | 入口站廣告 ⚠ | 未知 |

Poki、CrazyGames、Apple Arcade、LINE／Telegram／微信小遊戲都沒找到匹克球遊戲 ⚠。台日韓越在地的匹克球 App 幾乎都是約球或計分，不是遊戲。

**主機與 PC**

| 遊戲 | 價格 | 重點 | 熱度 |
|---|---|---|---|
| PPA Pickleball Tour 2025 | 首發 US$49.99，降到 US$29.99 | **唯一 PPA 官方授權**，16 位職業選手、8 個球拍品牌；只有 2 座場館、沒有線上對戰 | Steam 19 則評論只有 36% 好評；沒有續作 |
| Pickleball Smash | US$39.99，常打折到 6–20 | 街機風，Switch 體感；玩家反映缺學習模式 | 評分 4.5／10 |
| Pickleball Pro（Steam） | 免費 | **主打真規則：廚房、雙彈跳、0-0-2** | 2026-11 剛上市 |
| Picklemania（Steam） | 免費 | 可用 Wi-Fi 連實體球拍；只有發球方得分 | 約 6 則評論 |
| Pickleball Tycoon（Steam） | US$5.99 | 經營遊戲 | 18 則評論、94% 好評 |

任天堂 Switch Sports 新作沒有匹克球。

**VR 與 Apple Vision Pro**

| 遊戲 | 價格 | 重點 | 熱度 |
|---|---|---|---|
| Pickleball One（Quest） | US$24.99 | 擬真、混合實境；和 JOOLA 辦 XP 挑戰 | 4.5 星（536 則），仍在更新 |
| Eleven Pickleball（Quest、PICO） | US$13.99 | 最硬核的物理模擬，ELO 積分 | 4.1 星（483 則） |
| Pickleball（Viniot，Quest、Steam、PICO） | US$10.99 | 擬真、重播 | 4.2 星（306 則） |
| Racket Club（Resolution Games） | US$24.99 | 2025-02 匹克球成為正式項目，改用真實犯規判定 | 4.2 星（966 則，含多種運動） |
| Pickle Pro（Vision Pro） | US$7.99 | 手勢或 PS VR2 手把 | 無數據 |
| Pickleball VR、Pickleball Dink | — | — | **已下架**（2025） |

**Roblox 等 UGC 平台**

| 遊戲 | 造訪數 | 同時在線 |
|---|---|---|
| Pickleball Legends | 11.7 萬 | 12 |
| Pickleball Pros | 10.5 萬 | 0 |
| Pickle Club | 3.6 萬 | — |
| 其他 5 款 | 1,728–4.3 萬 | 全部 0 |
| 對照：Racket Rivals（混合球拍、有技能） | **6.32 億** | 3,135 |
| 對照：US Open Tennis（美國網球協會官方） | 2,416 萬 | — |

Fortnite 只有場景，Minecraft 只有造型包。

### 10.2 共通模式

1. **熱度都很小，網頁反而比手機強**：手機最大的約數萬安裝，主機最好的 Steam 評價不到 20 則；唯一破圈的是網頁上的 Super Pickleball Adventure。它紅的原因：30–45 分鐘破關、角色好笑、免安裝、放在學生常用的遊戲站。
2. **手機操作已經收斂成「手勢決定球路」**：點擊 dink、上滑抽球、下滑挑高。最常被罵的是移動難懂；Pickle Rally 預設自動移動。
3. **計分多半簡化**：7／11／15 分落地得分或 3／5 分制。只有 Kitchen Kizuna、Picklemania、Steam 的 Pickleball Pro 有發球得分制；**沒有一款清楚教 0-0-2 的三碼報分**。
4. **規則不一致最傷口碑**：電腦對手不守規則、發球站位錯、甚至做成「球不能落地」。
5. **授權救不了弱遊戲**：PPA 官方遊戲有職業選手和品牌，Steam 只有 36% 好評，還降價。
6. **VR 口碑最好但規模小**：身體真的揮拍，越擬真評價越好；最常見的抱怨是單人內容太少。
7. **UGC 平台上純匹克球玩不起來**：要加技能、奇幻、收集，像 Racket Rivals。
8. **手機變現**：免費下載＋寶石＋插頁廣告＋付費去廣告（US$9.99–14.99）；「每場打完就跳廣告」是最常見的抱怨。Pikuball 走無廣告加通行證。
9. **競爭正在變多**：2026 年第四季 Playgama 一口氣冒出 3 款 HTML5 匹克球遊戲，有的已經有中文、日文。

### 10.3 有人拿遊戲導流嗎

| 案例 | 怎麼做 | 有沒有成效數字 |
|---|---|---|
| PPA 官方遊戲 | 遊戲頁連到賽程、購票、商店；帶到 7 站賽事現場試玩 | 沒有 |
| JOOLA × Pickleball One XP 挑戰 | XP 換虛擬球拍，每點 XP 是一次抽實體球拍的機會 | 沒有 |
| Gearbox × Playin Pickleball VR 公開賽 | 實體球拍獎品、觀賽旅程、官網 9 折碼 | 沒有，但**折扣碼是唯一能量到線下轉換的設計** |
| 美國網球協會 Roblox 遊戲 | 贊助商專區、品牌道具、和溫布頓等遊戲互通；賽事現場每天約 1,200 人試玩 | 沒有轉換成實際打球的數據 |
| SunPickle（計分 App 內建遊戲） | 定位「不能上場的日子玩」，每日挑戰留人，Pro 訂閱收費 | 剛上架 |

**沒有任何遊戲公開過「玩遊戲 → 去打實體球」的轉換數據**；VR 讓人開始打真球也只有開發商說法和評測者感想。

### 10.4 Finger Pickle 已經有的，和還缺的

**已經做對的**（對照競品）：免登入免下載、一滑擊球、自動跑位（競品最常被罵移動難懂）、三種難度、雙打、打擊手感、成績卡帶 QR code、離線可玩、無廣告無內購。

**還缺的**（多數已在 PRD v1.5 規劃）：
1. **犯規當下教規則**：踩進廚房截擊、沒等雙彈跳就截擊時，暫停一句話說明，附「看 3D 解說」連到對應章節。**市場上沒有人這樣做**，是最大的差異化。
2. **兩層計分**：快速局用 7 分落地得分；通關後解鎖「真實模式」，用發球得分制並報「0-0-2」，打完導去計分板。
3. **規則前後一致**：電腦對手和玩家守同一套規則。
4. **朋友挑戰連結**：成績卡帶 `?challenge=`，朋友打同一局；競品只有排行榜。
5. **每日挑戰**：一局 2–3 分鐘，每天一題。
6. **多語言**：遊戲目前只有繁中，全站已有 6 種語言；Playgama 的新作已有 8–9 種。
7. **導流按鈕**：結算頁只放一個主按鈕（規則課），次要放「開計分板」「附近球場」；對戰中不放任何打斷。
8. **量轉換**：GA4 追開局 → 完賽 → 點犯規提示 → 完成課程 → 開計分板；結算頁加一題「你打過實體匹克球嗎？想去嗎？」。這份數據產業沒有，可以拿去談合作，也能當公關素材。
9. **可追蹤的線下兌換**：和台灣球場或體驗課合作，每個合作方一組折扣碼或 QR code。
10. **在地角色**：Super Pickleball Adventure 靠角色和笑點破圈；可以加公園阿伯、河濱球場這類台灣對手。

**不要做**：轉蛋、寶石、付費去廣告；為了好玩違反真實規則；買聯盟授權；現在投入 Roblox 或 VR；只做電腦版。

**次要管道**：把精簡版放到 itch、Y8、Playgama 等允許外連的入口站，結算頁連回 PickleFun（先確認各站規定）。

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

**第 7 節：韓國**
- 規模：<https://segye.com/newsView/20260808502106>、<https://www.koreaherald.com/article/10760113>
- 成長：<https://eopla.net/magazines/49060>、<https://www.dupr.com/post/the-10-fastest-growing-pickleball-countries>
- 協會合作：<https://v.daum.net/v/20250915160613923>、<https://m.go.seoul.co.kr/news/sport/2026/05/19/20260519500201>
- 光나루球場：<https://mediahub.seoul.go.kr/archives/2017856>
- 釜山課程：<https://www.busan.go.kr/hahacampus/sportsprogram/1724611>
- 用語：<https://v.daum.net/v/32pHevoMy5>
- 教學影片：<https://www.youtube.com/watch?v=e6SPRwKB68g>
- 計分 App：<https://apps.apple.com/kr/app/id1217654817>、<https://apps.apple.com/kr/app/id6736381821>、<https://apps.apple.com/kr/app/id6741500563>、<https://apps.apple.com/kr/app/id1615905091>
- 揪團：<https://www.daangn.com/kr/local-profile/힐피클볼-클럽-롤러힐-6qu42fy2t59b/>
- 手機系統：<https://gs.statcounter.com/os-market-share/mobile/south-korea>

**第 7 節：美國以外的英語市場**
- 英國：<https://www.pickleball52.com/pickleball-england-announce-new-membership-milestone/>、<https://www.pickleballengland.org/rules/>、<https://www.pickleballengland.org/gll-better/>、<https://www.better.org.uk/leisure-centre/london/enfield/edmonton-leisure-centre/prices>
- 加拿大：<https://pickleballcanada.org/pickleball-in-canada-2026-survey/>、<https://pickleballcanada.org/play-and-learn/official-pickleball-rules/>、<https://pickleballcanada.org/coaching/>、<https://pickleballcanada.org/wp-content/uploads/2026/03/2026-Official-Rulebook-EN.pdf>
- 澳洲：<https://en.wikipedia.org/wiki/Pickleball_in_Australia>、<https://www.pickleballaus.org/rules-and-scoring>、<https://www.pickleballaus.org/coaching-faq>、<https://www.ausleisure.com.au/news/hundreds-turn-out-as-picklr-cronulla-opens-australias-first-club>
- 紐西蘭：<https://www.pnza.org.nz/membership/membership-benefits-1>、<https://helloclub.com/blog/pnza-partners-with-hello-club>、<https://pmn.co.nz/read/sports/pickleball-s-pacific-boom-is-building-sporting-pathway>
- 印度：<https://upstox.com/news/upstox-originals/latest-updates/from-backyard-pastime-to-professional-leagues-the-rise-of-pickleball-in-india/article-192075>、<https://www.outlookindia.com/sports/others/indian-pickleballs-administrative-tug-of-war-ipa-gains-recognition-aipa-heads-to-court>、<https://blog.playo.co/pickleball-in-india>、<https://www.deccanherald.com/india/karnataka/bengaluru/pickleball-picks-up-in-b-luru-3152259>
- 新加坡：<https://www.sportsingapore.gov.sg/media-centre/activesg-courts---farrer-park-opens--showcasing-creative-space-optimisation-with-bus-terminal-sports-integration/>、<https://thesmartlocal.com/read/pickleball-courts-singapore/>、<https://www.onepa.gov.sg/courses/pickleball-beginner-healthiersg-c027229326>
- 手機系統（StatCounter）：<https://gs.statcounter.com/os-market-share/mobile/united-kingdom>、<https://gs.statcounter.com/os-market-share/mobile/canada>、<https://gs.statcounter.com/os-market-share/mobile/australia>、<https://gs.statcounter.com/os-market-share/mobile/new-zealand>、<https://gs.statcounter.com/os-market-share/mobile/india>、<https://gs.statcounter.com/os-market-share/mobile/singapore>、<https://gs.statcounter.com/os-market-share/mobile/philippines>

**第 7 節：西班牙語市場**
- 西班牙：<https://www.rfet.es/descargar/file-pickleball/1_Adjunto/reglas-oficiales-de-pickleball-2024.pdf>、<https://www.hola.com/al-dia/20250717844364/pickleball-que-es-y-por-que-triunfa-en-espana/>、<https://visu.network/es/herramientas/marcador-online/>、<https://visu.network/es/articulos/como-jugar-pickleball/>、<https://playtomic.com/es/clubs/los-naranjos-padel-club>、<https://apps.apple.com/es/app/id1590181575>、<https://gs.statcounter.com/os-market-share/mobile/spain>
- 墨西哥：<https://www.clarosports.com/otros-deportes/pickleball-el-deporte-que-esta-revolucionando-mexico-una-cancha-a-la-vez/>、<https://apps.apple.com/mx/app/pickleboard/id1668162566>、<https://apps.apple.com/mx/app/ipickleball-counter/id6754932444>、<https://www.pickleheads.com/courts/mx/jalisco>、<https://gs.statcounter.com/os-market-share/mobile/mexico>
- 拉美其他：<https://www.timeout.com/es/buenos-aires/canchas-pickleball-donde-jugar>、<https://www.mediabanco.com/el-auge-del-pickleball-en-chile-crece-200-en-reservas-y-se-perfila-como-alternativa-al-padel/>、<https://www.portafolio.co/tendencias/este-deporte-cada-vez-se-vuelve-mas-apreciado-en-colombia-y-es-muy-saludable-630766>、<https://www.dupr.com/post/dupr-and-pickcr-announce-strategic-technology-partnership-to-power-pickleballs-growth-across-latin-america>、<https://gs.statcounter.com/os-market-share/mobile/argentina>

沒有查到的：taipeipickleballbase.app（頁面要登入才看得到）、Gobooking（首頁沒有內容）、PicklePickle 訂場價格（被限流）、PicoDaily LINE 社群（找不到網站）。

**第 8 節：新手與臨時約打的人**
- 市場規模：<https://pickleball.com/news/sfia-report-confirms-over-24-million-americans-playing-pickleball>
- 規則困惑：<https://usapickleball.org/blog-category/pickleball-scoring-positioning-side-out-scoring/>、<https://www.thedinkpickleball.com/why-is-pickleball-hard-for-beginners-the-real-reasons/>、<https://www.bounce.game/blog/what-is-a-side-out-in-pickleball>、<https://www.dupr.com/post/pickleball-rules-90-of-players-get-wrong>、<https://www.playpickleball.com/most-confusing-pickleball-rules>、<https://www.pickleheads.com/guides/two-bounce-rule-in-pickleball>
- 場上與社交：<https://starplayeracademy.com/pickleball-scorekeeping-tricks/>、<https://pickleball.com/culture/facing-my-fears-i-finally-went-to-open-play-alone>、<https://pickleball.com/culture/the-dark-side-of-rec-pickleball-the-clique-court>、<https://pickleballunion.com/new-to-pickleball-and-struggling/>、<https://labs.selkirk.com/blogs/pickleball-education/pickleball-etiquette-how-the-paddle-rack-system-works-during-open-play>、<https://www.sportsdestinations.com/sports/pickleball/pickleball-research-busy-courts-heightened-37042>
- 計分 App 評論：<https://apps.apple.com/app/id1217654817>、<https://apps.apple.com/us/app/side-out/id1671243214>、<https://apps.apple.com/us/app/-/id6444136685>、<https://apps.apple.com/us/app/picklemate/id6760269168>、<https://dillball.app/guides/best-pickleball-score-apps/>（廠商自家）
- 落分制：<https://www.pickleheads.com/guides/rally-scoring-in-pickleball>、<https://www.selkirk.com/blogs/pickleball-education/2026-usa-pickleball-rulebook-changes-key-updates-for-the-new-year>

**第 9 節：Pickleheads**
- 官網與價格：<https://www.pickleheads.com/>、<https://www.pickleheads.com/pricing>、<https://www.pickleheads.com/plus>、<https://www.pickleheads.com/round-robin>、<https://www.pickleheads.com/find-players>、<https://www.pickleheads.com/learn-to-play-pickleball>、<https://www.pickleheads.com/guides/how-to-get-free-pickleheads-pro>、<https://www.pickleheads.com/pickleball-gear/how-we-make-money>、<https://www.pickleheads.com/sitemap.xml?section=courts>
- 公司與募資：<https://www.pickleheads.com/blog/seed-fund-announcement>、<https://www.ajc.com/news/business/atlanta-pickleball-startup-raises-25-million-to-expand-business/SRVZR6KHKNFL5HN7KQ4VKOUAWQ>、<https://pitchbook.com/profiles/company/515527-03>
- 合作：<https://pickleballunion.com/pickleheads-is-usa-pickleballs-new-official-court-and-game-finder/>、<https://www.pickleheads.com/blog/usa-pickleball-names-pickleheads-an-official-technology-partner-for-rec-play>、<https://www.pickleheads.com/blog/pickleheads-courtreserve-integration-launch>、<https://www.pickleheads.com/mcp>
- App 與評論：<https://apps.apple.com/us/app/pickleheads-play-pickleball/id6448714446>、<https://play.google.com/store/apps/details?id=com.pickleheads.mobile&hl=en_US&gl=US>
- 流量：<https://www.semrush.com/website/pickleheads.com/overview/>

**第 10 節：遊戲競品**
- 手機：<https://apps.apple.com/us/app/pickleball-stars/id6740270726>、<https://apps.apple.com/us/app/-/id6755380479>、<https://apps.apple.com/app/id6745810923>、<https://pikuball.com>、<https://apps.apple.com/app/id6821957808>、<https://apps.apple.com/app/id6762609583>、<https://apps.apple.com/us/app/id6467304843>、<https://pocketpickleball.com/>
- 網頁：<https://www.coolmathgames.com/0-super-pickleball-adventure>、<https://andrfw.itch.io/super-pickleball-adventure>、<https://kitchenkizuna.com>、<https://playgama.com/game/pickle-rally>、<https://playgama.com/game/pickle-smash>、<https://playgama.com/game/picklepop>、<https://frvr.com/play/pickleballclash/>
- 主機與 PC：<https://store.steampowered.com/app/2574120>、<https://www.ppatour.com/game/>、<https://www.pcgamer.com/games/sports/ppa-pickleball-tour-2025-announcement>、<https://store.steampowered.com/app/2343740>、<https://opencritic.com/game/15932/pickleball-smash>、<https://store.steampowered.com/app/5471210>、<https://store.steampowered.com/app/4632110>、<https://store.steampowered.com/app/5304770>
- VR：<https://vrdb.app/game/pickleball-one/5276176159145627>、<https://vrdb.app/game/9971213886254209>、<https://vrdb.app/game/4226087210826343>、<https://www.uploadvr.com/racket-club-pickleball-table-tennis-update/>、<https://www.uploadvr.com/pickle-pro-out-now-on-apple-vision-pro-with-ps-vr2-controller-support/>、<https://gamesbeat.com/pickleball-one-meta-quest-vr-simulation-game/>
- Roblox：<https://www.roblox.com/games/135074529984350>、<https://www.roblox.com/games/108173171626363>、<https://www.roblox.com/games/85053829021512>、<https://www.roblox.com/games/90906407195271>、<https://www.roblox.com/games/14298053780>
- 導流案例：<https://joola.com/blogs/updates/joola-enters-vr-with-the-joola-xp-challenge-in-pickleball-one-on-meta-quest>、<https://www.thetechoutlook.com/press-release/gearbox-sports-playin-games-announce-new-strategic-partnership-featuring-upcoming-virtual-pickleball-tournament/>、<https://digiday.com/marketing/why-the-us-open-is-building-a-tennis-metaverse-inside-roblox/>、<https://www.broadcastnow.co.uk/tech-innovation/premier-padel-launches-free-mobile-game-with-red-bull/5217282.article>
