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

---

## 4. 整體觀察

1. **玩家端沒人收錢**。台灣玩家不習慣為工具付費，所有人都在補貼玩家、向球館收錢。
2. **球館 SaaS 正在打價格戰**：LinkCourt 有免費版，PickleBook 不收年費，PickleGO 收一次性費用。三家同時搶 100–150 家民營球館。
3. **LINE 是基礎建設**：登入、聯絡、Bot、社群都靠 LINE。
4. **DUPR 是共同語言**：揪團要分級、賽事要信賴分數，誰能把比分送進 DUPR，誰就有黏著度。
5. **教學與規則理解幾乎是空白**，只有部落格文章和靜態資料站。
6. **場邊計分體驗很弱**：DUPR 官方 App 有廣告和付費牆，PickleGO 和資料站的計分器偏工具型，沒有做原生體驗（Live Activity、Apple Watch、觸覺回饋）。

---

## 5. 對 PickleFun 的建議

**定位上不要正面打揪團和訂場。** 那裡已經有 PickleTown、PickleGO 兩個資源投入很快的玩家，加上三家球館 SaaS。

我們有優勢的地方：
1. **3D 規則教學是獨家**。對手只有文字和圖片。網站繼續做 SEO 內容，搶「匹克球規則」「怎麼計分」「廚房規則」這類新手關鍵字，這些搜尋量在 2026 年應該最大。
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
| All About Pickleball（iOS，US$2.99） | 點球場區域學名稱、測驗、單打雙打模擬，離線可用。**概念最接近我們**，但是 2D，而且只有英文 |
| Ruley | AI 裁判：描述情況，它告訴你適用哪條規則 |
| Pickleball Rules Official（US$19.99） | 依 2026 USA Pickleball 規則書回答是非題，偏查詢工具 |

→ 全球都沒有 **3D、多語、免費好入門** 的規則教學。這是 PickleFun 在全球最站得住的位置。

### 對全球策略的建議

1. **用教學打全球，計分板當留存工具**：3D 教學網站做英文 SEO（「pickleball rules」「how to keep score in pickleball」「kitchen rule」），帶人下載計分板。
2. **計分板在海外要找第二個差異點**，光做原生不夠。可以考慮：
   - 和 3D 教學連動：計分時看不懂就點一下，跳到那條規則的 3D 示範
   - 對新手友善：自動提示誰發球、站哪邊，邊打邊學
   - 多語：日文、韓文、越南文、西班牙文，海外計分 App 幾乎只有英文
3. **語言順序**：英文（美國）→ 日文 → 越南文、菲律賓英文市場（東南亞匹克球正熱）→ 西班牙文。順序是建議，進場前要再查各國的玩家數。
4. **DUPR 是全球通用的**：做好 DUPR 匯出，在每個市場都有用。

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

沒有查到的：taipeipickleballbase.app（頁面要登入才看得到）、Gobooking（首頁沒有內容）、PicklePickle 訂場價格（被限流）、PicoDaily LINE 社群（找不到網站）。
