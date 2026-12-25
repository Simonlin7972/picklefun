import type { ArticleText } from "@/lib/learn";

/** 〈匹克球術語〉. The terms follow lib/glossary.ts. MDX in plain Traditional Chinese: no backticks or dollar-brace (see two-bounce-rule/zh.ts). */
export const GLOSSARY_ZH: ArticleText = {
  title: "匹克球術語整理：dink、kitchen、side out 是什麼",
  description:
    "球場上常聽到的匹克球術語一次看懂：kitchen 是網前不能截擊的廚房區，dink 是吊到對方廚房的小球，side out 是換對方發球。依照場地、擊球、規則和計分分類，附上英文和 3D 動畫。",
  body: `
匹克球的術語大多直接用英文，其中最常聽到的三個是：**kitchen**（廚房區）是網子前面不能截擊的區域，**dink** 是輕輕吊到對方廚房區的小球，而 **side out**（換發）是發球權換到對方。

剛開始打球的時候，聽到別人喊這些詞大概會愣一下，不過常用的其實就二十幾個，下面依照場地、擊球、規則和計分分開整理，不用一次背起來，聽到不懂的再回來查就好。

<Open3D title="在 3D 球場對照場地的名稱" text="點場上的每一塊區域，看它的中英文名稱和相關的規則。" />

## 場地

| 術語 | 英文 | 意思 |
|---|---|---|
| 廚房區、非截擊區 | kitchen、non-volley zone（NVZ） | 網子兩側各 2.13 公尺的區域，站在裡面不能截擊 |
| 廚房線 | kitchen line、NVZ line | 廚房區的邊界，線也算在廚房裡面 |
| 底線 | baseline | 場地最後面的線，發球要站在它後面 |
| 邊線 | sideline | 場地左右兩側的線 |
| 中線 | centerline | 把後場分成左右兩個發球區的線 |
| 發球區 | service court | 廚房線到底線之間的左右兩塊，右邊又叫偶數區，左邊叫奇數區 |

<Loop clip="court-zones" caption="依序亮起來的是廚房區、右邊和左邊的發球區、底線，以及邊線。" />

為什麼會叫廚房，其實沒有確定的說法，但規則書裡寫的都是「非截擊區」。每一塊的大小可以看[場地尺寸](/learn/court-dimensions)。

## 擊球

| 術語 | 英文 | 意思 |
|---|---|---|
| 發球 | serve | 每一分的第一球，下手打到對角的發球區 |
| 落地發球 | drop serve | 放手讓球自然落地，彈起來之後再發 |
| 接發球 | return of serve | 把發球打回去的那一拍，一定要等球落地 |
| 截擊 | volley | 球落地之前直接在空中打 |
| 小球 | dink | 在網前輕輕打，讓球落在對方的廚房區 |
| 放小球 | drop | 從中後場打出拋物線，讓球落進對方的廚房區 |
| 抽球 | drive | 又平又快的球，通常打向對方後場 |
| 挑高球 | lob | 打高越過對方頭頂，落在後場 |
| 扣殺 | smash、overhead | 在頭頂上方把高球往下打 |
| 第三拍吊小球 | third shot drop | 發球方的第三拍放小球，用來爭取時間上網 |

### dink 和 drop 差在哪

兩種都是落在對方廚房區的軟球，差別在於從哪裡打，站在廚房線附近打的是 dink，從中場或底線附近打的是 drop。

<Compare>
  <Loop clip="stroke-dink" caption="dink：站在廚房線，輕輕送過網。" />
  <Loop clip="stroke-drop" caption="drop：從後場打出拋物線，落進廚房。" />
</Compare>

兩種打法各有一篇詳細的說明，可以看 [dink 怎麼打](/learn/dink)和[第三拍吊小球](/learn/third-shot-drop)。

## 規則

| 術語 | 英文 | 意思 |
|---|---|---|
| 雙彈跳規則 | two-bounce rule | 發球和接發球都要等落地才能打，之後才可以截擊 |
| 犯規、失誤 | fault | 會讓這一球直接結束的錯誤 |
| 來回 | rally | 從發球到這一球結束的過程 |
| 界內、界外 | in、out | 壓到線算界內，只有發球壓到廚房線例外 |
| 慣性犯規 | momentum fault | 截擊之後煞不住，踩進廚房區 |
| 死球 | dead ball | 這一球已經結束，之後發生的事不影響結果 |
| 重打 | replay、let | 這一球不算，重新再打一次 |

這裡面最容易搞混的是雙彈跳，它說的是球在**兩邊各彈一次**，不是在同一邊彈兩次，可以看[雙彈跳規則](/learn/two-bounce-rule)，而各種犯規的判法，整理在[常見犯規](/learn/faults)裡。

## 計分

| 術語 | 英文 | 意思 |
|---|---|---|
| 發球得分制 | side-out scoring | 只有發球方贏球才得分 |
| 落地得分制 | rally scoring | 每一球贏的一方都得分 |
| 1 號、2 號發球員 | first server、second server | 雙打同一隊輪流發球的兩個人 |
| 換發 | side out | 發球權換到對方 |
| 賽末點 | game point | 再贏一球就拿下這一局 |

<Loop clip="score-side-out" caption="side out：發球方輸球，而且沒有下一位發球員，換對方發球。" />

聽到別人喊「4-2-1」的時候，三個數字分別是發球方的分數、接球方的分數，以及第幾位發球員，完整的說明可以看[計分方式](/learn/scoring)。

## 球場上常聽到的口語

這些不在規則書裡，但打球的時候很常聽到：

- **open play**：現場的人輪流配對打球，不用自己先約好四個人，在台灣也常叫做球敘。
- **paddle tap**：打完之後四個人到網前輕碰球拍，跟對方說聲謝謝。
- **pickled**：一局 0 分被對方打敗，希望大家都不要遇到。
- **banger**：很喜歡每一球都用力抽的人。
- **stacking**：雙打的一種站位方式，讓兩個人可以一直待在自己擅長的那一邊。
- **ATP**：around the post，球從網柱外側繞過去，沒有從網子上方過，這是合法的。
- **Erne**：站在廚房區外側、靠近網子的地方截擊，看起來很像犯規，但只要腳沒有碰到廚房就是合法的。

如果想要一張可以印出來帶去球場的版本，可以看[規則和術語速查](/rules)。

<Open3D chapter="strokes" demo="dink" clip="stroke-dink" title="看看每一種擊球長什麼樣" text="在 3D 球場切換 dink、drive、drop、lob 和 smash，看動作和球的路線。" />
`,
  faq: [
    {
      q: "匹克球的 kitchen 是什麼意思？",
      a: "kitchen 是廚房區，正式名稱是非截擊區（non-volley zone），指網子兩側各 2.13 公尺的區域，站在裡面不能在球落地前打球。",
    },
    {
      q: "dink 是什麼意思？",
      a: "dink 是在網前輕輕打的小球，讓球剛好越過網子、落在對方的廚房區，對方就沒辦法直接殺球。",
    },
    {
      q: "side out 是什麼意思？",
      a: "side out 是換發，也就是發球權換到對方。雙打的時候，通常要兩位發球員都輸過一球才會換發。",
    },
    {
      q: "匹克球的 NVZ 是什麼？",
      a: "NVZ 是 non-volley zone 的縮寫，也就是非截擊區，跟廚房區是同一個地方。",
    },
    {
      q: "drop 和 dink 有什麼不同？",
      a: "都是讓球落在對方廚房區的軟球，dink 是站在廚房線附近打，drop 是從中場或底線附近打，球飛得比較遠、弧度也比較大。",
    },
  ],
};
