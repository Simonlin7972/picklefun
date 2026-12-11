# 請喝咖啡：最早的金流規劃

> 寫於 2026-12-11。狀態：**計劃，還沒做**。對應 [`growth-roadmap.md`](growth-roadmap.md) M1 的「贊助按鈕」，也是 M2「支持者包＋序號解鎖」的前一步。相關文件：[`cosmetics-demand-test.md`](cosmetics-demand-test.md)、[`analytics-plan.md`](analytics-plan.md)。

## 1. 目標

- **讓網站最快開始收錢**：不寫後端、不做帳號，網站上只放連到外部付款頁的按鈕，或一張 QR code。
- **全球和台灣都能付**：外國訪客用卡片或 Apple Pay／Google Pay，台灣訪客除了刷卡，也可以用街口。
- **知道真的有人付錢**：付完款會導回網站，GA4 能記到「完成付款」，不會只看到「有人點出去」。

## 2. 平台組合

Simon 已經有**澳洲的 Stripe 帳號**。台灣的個人或公司不能直接開 Stripe，所以這個帳號就是全球收款的主力。

| 對象 | 平台 | 付款方式 | 費用（2026-12 查詢，待確認） |
|---|---|---|---|
| 所有語言（主力） | **Stripe Payment Links**（澳洲帳號） | 信用卡、Apple Pay、Google Pay、Link | 國際卡 3.5% + A$0.30，換匯另加 2%；澳洲本地卡 1.65% + A$0.30。Stripe 說 2027/4 起國際卡會降價 |
| 中文頁（補充） | **街口** | 街口掃碼 | 用街口帳戶收款免手續費；如果改申請合作店家，費率另外確認 |

**不用的平台：**

- **Buy Me a Coffee**：底層就是 Stripe，直接用 Stripe 比較省，介面也能自己決定。
- **Ko-fi＋PayPal**：Stripe 已經涵蓋外國訪客，不需要再開一個帳號。
- **Portaly**：先不用。如果之後有很多台灣訪客想用 LINE Pay，或是 M2 想「不寫程式就能賣序號」，再回頭考慮（見第 7 節）。

### 2.1 Stripe 的設定

- 建立 Payment Link，價格類型選「**讓顧客自訂金額**」（Stripe 說明裡就是設計給小費、贊助、隨意付款用的），並設一個**建議金額**和最低金額。
- **每種幣別各開一條連結**，讓付款的人看到自己熟悉的錢。贊助人用的卡跟收款幣別不同時，Stripe 會另收 2% 的換匯費：

  | 語言 | 幣別 | 建議金額 | 最低 |
  |---|---|---|---|
  | 繁中 | TWD | NT$150 | NT$50 |
  | 日文 | JPY | ¥500 | ¥150 |
  | 英文、簡中、越南文、西班牙文 | USD | US$5 | US$2 |

  **小額不划算**：每筆有 A$0.30（約 NT$6.5）的固定費。以 NT$100 來算，國際卡加換匯大約被扣 12%，所以建議金額不要低於 NT$150。
- **付款完成後**：設定成導回網站 `https://picklefun.app/?sponsor=thanks&cur=twd`（每條連結帶上自己的幣別），網站會跳出感謝視窗並記錄事件。
- **用詞**：寫「支持」「請喝咖啡」，不要寫「捐款」，也不要暗示能抵稅。Stripe 對收小費和贊助有額外規定，開通前要看過。
- 收據和付款頁的商家名稱用「PickleFun」，付款頁換上網站的 Logo 和主色。

### 2.2 開通前要確認的事

- [ ] 澳洲 Stripe 帳號的狀態正常，商家資料（地址、聯絡方式、網站）都是最新的，而且收「網站贊助」符合帳號登記的業務。如果人已經不住在澳洲，要確認帳號還能繼續使用，避免收到錢後被凍結
- [ ] 撥款到哪裡：澳洲的銀行帳戶（澳幣）。錢要轉回台灣的話，用 Wise 之類的服務，費用要另外算
- [ ] 讀過 Stripe 對小費、贊助的規定，確認「創作者贊助」符合
- [ ] Payment Links 能不能用 TWD、JPY 收款，自訂金額的上下限怎麼設
- [ ] 費率：國際卡現在到底是 3.5% 還是 2.8%（各來源說法不同），以 Stripe 澳洲官方價格頁為準
- [ ] 街口：先用個人收款碼，還是直接申請合作店家。個人收款碼原本是給個人之間轉帳的，街口的商業收款契約把「捐款」也列在裡面，網站公開收贊助比較接近商業收款
- [ ] 稅：收入怎麼在澳洲、台灣申報，問會計師（跟帳號登記在哪、人住在哪都有關）

## 3. 站內怎麼放

### 3.1 入口

照 roadmap 和競品分析的建議，**在完成某件事的時候請人喝咖啡，比一直掛一顆按鈕自然。**

| 位置 | `from` | 時機 | 先做 |
|---|---|---|---|
| ⋯ 更多選項選單：「請我們喝杯咖啡」 | `menu` | 隨時 | ✅ |
| 3D 課程全部看完的完成提示 | `course` | 剛學完、心情最好 | ✅ |
| 計分板比完一場的結束畫面 | `score` | 剛用完工具 | ✅ |
| 文章結尾 | `article` | 讀完一篇 | 第二批 |
| 速查卡下載後 | `rules_card` | 剛拿到東西 | 第二批 |

### 3.2 贊助視窗

用設計系統的 `Modal`（桌機置中、手機底部 sheet）、`DialogHeader`、`PRIMARY`／`SECONDARY` 按鈕。

- **標題**：請匹克坊喝杯咖啡
- **說明**：匹克坊是一個人做的，3D 教學和計分板都免費。如果它幫上你，請我喝杯咖啡，讓我繼續做下去。
- **按鈕**：
  - 主按鈕「用卡片或 Apple Pay 支持」：依頁面語言開對應幣別的 Stripe 連結
  - 中文頁多一顆次按鈕「用街口」：
    - 桌機：直接顯示 QR，用手機掃
    - 手機：自己的手機掃不了自己的螢幕，改成「存下 QR 圖片 → 打開街口 → 從相簿掃」，並附步驟說明
- 外部連結一律開新分頁，加上 `rel="noopener"`。

### 3.3 付款完成後

- 網站讀到 `?sponsor=thanks` 時，跳出感謝視窗：「收到了，謝謝你的咖啡！」，送出 `sponsor_paid` 事件，然後用 `history.replaceState` 把網址參數拿掉，避免重新整理又記一次。
- 這個網址任何人都打得開，所以 `sponsor_paid` 只是**大概的完成數**，實際收入以 Stripe 後台為準。
- 之後可以在感謝視窗加上「要不要把名字放到支持者看板」，接到 M2 的支持者包。

### 3.4 設計系統

視窗、按鈕都用現成的元件。QR code 圖片可以比照「更新日誌」截圖的樣式（圓角加細框）。**要先確認：**手機上「存下圖片」的引導，以及感謝視窗，是不是已經有對應的寫法；沒有的話，動工前先提出來討論。

## 4. 事件

沿用 `analytics-plan.md` 已經規劃好的 `outbound` 事件，另外加三個。

| 事件 | 什麼時候送 | 屬性 |
|---|---|---|
| `sponsor_open` | 打開贊助視窗 | `from` |
| `outbound` | 點付款按鈕 | `type: "sponsor"`、`target`（stripe／jkopay／wechat）、`from` |
| `sponsor_qr` | 手機上點「存下 QR」 | `from` |
| `sponsor_paid` | 從 Stripe 付款完成後回到網站 | `cur`（twd／jpy／usd） |

- **GA4 要新註冊的自訂維度**：`type`、`target`、`cur`（`from` 已經註冊過）。
- **不送金額**：Stripe 導回網站的網址拿不到金額，也不必拿。收入每月到 Stripe 後台和街口對帳，記在 roadmap「每月看各變現管道收入」那一項。
- **漏斗**：`sponsor_open` → `outbound`（target=stripe）→ `sponsor_paid`，三個數字依 `from` 和 `lang` 拆開看。

## 5. 指標與參考線

小工具「請喝咖啡」的公開數據很少，下面的參考線一半來自非營利募款和開源專案的資料，一半是經驗估計。先用來抓方向，跑 4–8 週後改成用自己的數字當基準。

### 5.1 主要指標：每週付款率

**每週付款率 = `sponsor_paid` 的人數 ÷ 每週活躍使用者**

- **活躍使用者**：這一週有 `scene_ready` 或 `score_finish` 的人。只是路過、沒看完 3D 也沒用計分板的人不算。
- **參考線（經驗估計）**：

  | 每週付款率 | 判斷 |
  |---|---|
  | < 0.1% | 偏低，先看漏斗卡在哪一段 |
  | 0.1%–0.5% | 正常 |
  | 0.5%–1% | 好 |
  | > 1% | 很好 |

- **規模感**：每週 1,000 個活躍使用者、付款率 0.3%，大約是每週 3 杯咖啡。
- **對照的公開數字**：開源軟體 Blender 約 2% 的使用者贊助（來源可信度低）；商業開源軟體付費的比例遠低於下載數的 1%。

### 5.2 輔助指標：漏斗的三段

| 段落 | 算法 | 偏低時代表 |
|---|---|---|
| 打開率 | `sponsor_open` ÷ 活躍使用者 | 入口不夠顯眼，或時機不對 |
| 點出去率 | `outbound`（target=stripe）÷ `sponsor_open` | 視窗的文案沒打動人 |
| 完成率 | `sponsor_paid` ÷ `outbound`（target=stripe） | Stripe 付款頁、建議金額或幣別有問題 |

- **完成率的對照**：非營利組織的捐款頁，進到頁面的人裡桌機約 11%、手機約 8% 會捐（M+R 2025）。明顯低於這個範圍，先檢查付款頁。
- 街口走 QR，站內看不到有沒有付，所以不算在完成率裡，另外在街口後台對帳。

### 5.3 一定要拆開看的

- **依入口（`from`）**：計分板（`score`）的使用者最常用工具，付款率應該最高。如果連他們都很低，問題出在價值感，不是入口。
- **依語言（`lang`）和幣別（`cur`）**：台灣、日本、其他地區的付款習慣不同，不要混在一起算平均。
- **依新舊訪客（`visit`）**：預期回訪的人（`d8-30`、`30+`）付款率明顯比新訪客高。

### 5.4 注意

- `sponsor_paid` 是大概的完成數，因為那個網址誰都打得開。實際筆數和金額以 Stripe 後台為準，每月對一次。
- 量小的時候一週只有幾筆，單週數字波動很大。至少跑 4–8 週再下判斷，也不要因為一週的數字就改入口或文案。
- 到 GA4 建一個「探索」報表，把漏斗三段和每週付款率放在一起，每週看一次（併進 `analytics-plan.md` 的「每週 10 分鐘」）。

## 6. 跟造型測試的關係

- 贊助是現在就能收錢的管道；造型測試（`cosmetics-demand-test.md`）是在問「要不要做加購商品」。兩件事可以同時進行。
- 兩個視窗可以互相帶一句：贊助視窗底下寫「造型與主題製作中」，造型預告底下寫「等不及？先請我們喝杯咖啡」。
- `sponsor_paid` 的人數也能拿來回答造型測試的「到底有沒有人願意付錢」，比問卷上勾的價格更準。

## 7. 之後：M2 支持者包

有了 Stripe，賣支持者包有兩條路：

| 做法 | 怎麼運作 | 優點 | 缺點 |
|---|---|---|---|
| **Stripe＋Vercel Function** | 付款完成後，Stripe 通知（webhook）網站的 Vercel Function，產生一組簽過名的序號並寄給買家 | 跟贊助用同一個帳號；費用比 Portaly 低；之後 iOS、序號都能共用同一套授權 | 要寫後端和寄信，也要有地方存訂單 |
| **Portaly** | 在 Portaly 上架，買家付款後收到序號 | 不用寫程式；台灣人可以用 LINE Pay | 抽 12%（付費會員 6%）；要多管一個平台 |

建議：先看贊助的量和造型測試的結果。量小就用 Portaly 快速上架；量起來了，再改成 Stripe＋Function。

## 8. 順序

1. **今天就能做（不用寫程式）**：在 Stripe 建三條自訂金額連結（TWD、JPY、USD），設定好付款完成後導回網站；把街口收款碼存成圖檔；查完第 2.2 節的待確認事項。
2. **第一批程式**：贊助視窗、付款完成的感謝視窗、⋯ 選單入口、課程完成入口、計分板結束畫面入口；四個事件；到 GA4 註冊三個維度。
3. **第二批**：文章結尾、速查卡下載後的入口；如果申請到街口合作店家，換成付款連結。
4. **M2**：照第 7 節決定支持者包的做法。
5. 每一批 push 時，都在 `lib/changelog.ts` 補五種語言的更新說明。

## 來源（2026-12 查詢）

- Stripe 澳洲費率：[官方價格頁](https://stripe.com/au/payments/pricing)、[2026/10 澳洲卡片費率調整](https://support.stripe.com/questions/updates-to-card-pricing-in-australia-from-october-2026)、[Wise 整理](https://wise.com/au/blog/stripe-fees)
- Stripe 自訂金額連結：[建立 Payment Link](https://docs.stripe.com/payment-links/create)、[Pay what you want](https://docs.stripe.com/payments/checkout/pay-what-you-want)
- Stripe 是否支援台灣開戶：[alignlabs.dev](https://alignlabs.dev/answers/which-countries-does-stripe-support)
- 街口收款規則：[收款說明](https://www.jkos.com/instructions/collect_money.html)、[個人收款契約](https://www.jkos.com/legals/2c-user-receipt-rules.html)、[商業收款契約](https://www.jkopay.com/legals/2b-user-receipt-rules.html)
- Portaly 費率：[方案說明](https://portaly.cc/pricing)
- 贊助率參考：[M+R 2025 Benchmarks（iDonate 整理）](https://www.idonate.com/blog/2025-mr-benchmarks-what-nonprofits-must-know-about-online-giving-and-donation-pages)、[Blackbaud：捐款表單指標](https://blog.blackbaud.com/two-must-know-metrics-to-supercharge-your-donation-forms/)、[Grokipedia：Donationware](https://grokipedia.com/page/Donationware)、[Wikipedia：開源商業模式](https://en.wikipedia.org/wiki/Business_models_for_open-source_software)、[CMU：開源捐款研究](https://www.cs.cmu.edu/~ckaestne/pdf/icse20-donations.pdf)
