# 場景擬真度提升計畫

> 目標：五個場景（新北大都會公園、東京鐵塔夜景、雪梨歌劇院、台北 101、富士山）的整體精細度與擬真感提升 **至少 50%**，桌機維持 60 FPS，手機靠品質分級不掉幀。
>
> 狀態：規劃中。版本號以安裝當下 npm 為準，下表的版本是撰寫時查到的參考值。

---

## 1. 現況與落差

| 面向 | 現況 | 問題 |
|---|---|---|
| 材質 | 全部是 `textures.ts` 在瀏覽器畫的程序貼圖（grain、wear），建築多為單色 `meshStandardMaterial` | 沒有法線、粗糙度、AO 貼圖，近看像塑膠積木 |
| 環境光 | `Environment` 從程式天空（`Sky` / `GradientSky`）烘一次 | 反射沒有真實世界的細節，金屬、玻璃、水面很平 |
| 陰影 | 單一 `directionalLight`，4096 shadow map 罩整個 `scene.shadow` 範圍 | 範圍大，解析度攤薄、邊緣糊；硬邊，沒有半影 |
| 遮蔽 | 沒有 AO | 物件和地面、牆角的接縫沒有暗部，東西像浮著 |
| 後處理 | 只有 three addons 的 `UnrealBloomPass`（`Bloom.tsx`） | 沒有調色、柔化鋸齒、暗角、景深；與 MSAA 搭配成本高 |
| 大氣 | `fog` 線性霧 | 遠山、遠方建築缺少空氣透視（偏藍、降對比） |
| 植被 | 低面數樹、平面草地 | 沒有草葉、沒有風 |
| 地標 | 手刻 primitive 組合 | 輪廓對，細節（鋼構、外牆格線、層次）不夠 |
| 動態 | 路人、單車、風箏 | 球場本身（網、球落地）缺少物理回饋 |

---

## 2. 怎麼算「提升 50%」

主觀感受很難比，先定一個可重複的評分方式。

### 2.1 固定比較鏡頭

每個場景固定 3 個鏡頭：`tour` 開場、`發球` 章節、一個遠景（看地標）。用現有的 `window.__pick(i)` 切場景，截 1440×900 圖，存到 `docs/realism/<scene>-<shot>-before.png` / `-after.png` 並排比較。

### 2.2 評分表（每項 1–5 分，共 8 項，滿分 40）

| # | 項目 | 看什麼 |
|---|---|---|
| 1 | 材質 | 近看有沒有紋理、凹凸、粗糙度變化 |
| 2 | 光照 | 亮暗層次、反射是否可信 |
| 3 | 陰影 | 軟硬、接觸處是否有暗部 |
| 4 | 大氣 | 遠近層次、空氣感 |
| 5 | 地標 | 一眼認得、細節夠不夠 |
| 6 | 植被與地面 | 草、樹、地面是否自然 |
| 7 | 動態 | 風、水、人、物理回饋 |
| 8 | 整體調色 | 色調統一、像照片而不像遊戲 demo |

**目標：每個場景總分 ≥ 改之前的 1.5 倍。**

### 2.3 效能底線

- 桌機（high）：60 FPS，1440×900、dpr 2。
- 手機（medium）：≥ 45 FPS。
- low：維持現況。
- 每個場景新增下載量 ≤ 8 MB（壓縮後），首屏不增加。

---

## 3. 現成套件與資源

### 3.1 後處理（最優先）

| 套件 | 用途 | 備註 |
|---|---|---|
| [`@react-three/postprocessing`](https://github.com/pmndrs/react-postprocessing)（底層 [`postprocessing`](https://github.com/pmndrs/postprocessing)） | 把多個效果合併成少數幾個 pass，比現在 three addons 的 `EffectComposer` 一個接一個串起來便宜 | 撰寫時約 v3.x，支援 R3F v9 |
| └ `N8AO` | 環境光遮蔽，品質好、不用額外的 normal pass | 內建於上面套件；有 `halfRes`、`quality` 可調 |
| └ `SMAA` | 後處理用的柔化鋸齒 | 用 SMAA 時 composer 的 `multisampling` 要設 0 |
| └ `ToneMapping` | AgX / ACES / Neutral 等色調映射 | AgX 偏灰，要配調色 |
| └ `LUT` | 每個場景一套調色表（.cube） | 讓公園偏暖、東京偏冷青、富士偏清透 |
| └ `Bloom` | 取代現在的 `Bloom.tsx` | 用 `mipmapBlur`，比 UnrealBloom 便宜 |
| └ `Vignette`、`Noise` | 暗角、底片顆粒 | 很淡就好，增加「照片感」 |
| └ `DepthOfField` / `TiltShift2` | 遠景稍微柔焦 | 只用在 tour 鏡頭；教學章節關掉，避免球看不清 |

### 3.2 光照、天空、大氣

| 套件 / 資源 | 用途 | 備註 |
|---|---|---|
| [Poly Haven HDRI](https://polyhaven.com/hdris)（CC0） | 真實全景照片當環境光、反射來源 | 每個場景挑一張（白天公園、晴天港口、夜景城市、雪山湖畔）；環境光用 1k–2k 就夠 |
| drei `Environment`（已有） | 載入 HDRI；可加 `ground` 投影 | 天空背景仍可保留現有 `Sky` / `GradientSky`，只換光照來源 |
| [`@takram/three-atmosphere`](https://github.com/takram-design-engineering/three-geospatial) | 物理正確的大氣散射、空氣透視（AerialPerspective） | 有 R3F 元件（`/r3f`）；設計給地理座標，整合要做座標換算；適合富士山、公園遠景 |
| [`@takram/three-clouds`](https://github.com/takram-design-engineering/three-geospatial) | 體積雲、雲影、光束 | 很重，只在 high 開；依賴上面的 atmosphere；R3F v9 用 0.2 以後的版本 |

### 3.3 陰影

| 套件 | 用途 | 備註 |
|---|---|---|
| drei [`SoftShadows`](https://drei.docs.pmnd.rs/shaders/soft-shadows) | PCSS 軟陰影，有半影 | 會改寫全部 shadow shader chunk；`samples` 控成本，手機關掉 |
| three addons `CSM`（Cascaded Shadow Maps） | 近處球場陰影清晰、遠處也有陰影 | 解決「一張 shadow map 罩太大」；本身不模糊，配 PCSS 或接觸陰影 |
| drei `ContactShadows` | 球員、長椅、球網底下的接觸暗部 | 便宜；球場區域專用 |
| drei `AccumulativeShadows` | 靜態物件的極柔陰影，累積完就零成本 | 只適合靜態、陰影落在單一平面的情況；可用在球場地面 |

### 3.4 材質、模型與資產管線

| 套件 / 資源 | 用途 | 備註 |
|---|---|---|
| [Poly Haven 材質/模型](https://polyhaven.com)、[ambientCG](https://ambientcg.com)（皆 CC0） | 柏油、混凝土、石材、草地、木頭、金屬、玻璃的 PBR 材質組（color / normal / roughness / AO） | 可商用、免標示 |
| [`@gltf-transform/cli`](https://gltf-transform.dev) | 模型壓縮：meshopt / Draco、貼圖轉 KTX2、合併、簡化 | 建立 `scripts/optimize-assets` |
| drei `useKTX2`、`useGLTF`、`Detailed`（LOD）、`Instances` / `Merged`、`Bvh` | 載入壓縮貼圖、遠近 LOD、大量重複物件 instancing、加快點選 | drei 已安裝 |
| `gltfjsx` | GLB 轉成 R3F 元件 | 方便調整材質與加動畫 |
| [`three-custom-shader-material`](https://npmjs.com/package/three-custom-shader-material) | 在標準 PBR 材質上加自訂 shader（保留光照、陰影） | 草的風、旗幟、假室內窗戶、水面都靠它 |
| three addons `Water` / `Water2`、drei `MeshReflectorMaterial` | 會反射的水面、濕地面 | 雪梨港、富士湖面；`Water2` 有流動與折射 |

### 3.5 植被與動態

| 套件 / 做法 | 用途 |
|---|---|
| InstancedMesh + `three-custom-shader-material` | 幾萬根草葉隨風擺動（參考 [al-ro grass](https://al-ro.github.io/projects/grass)） |
| 透明面片樹冠（alpha-tested cards） | 比現在的球形樹冠擬真很多，配 Poly Haven 樹葉貼圖 |
| vertex shader 風擺 | 樹枝、旗幟、球網輕微晃動 |
| drei `Sparkles` / 自製粒子 | 球落地揚塵、落葉、夜景飛蟲 |

### 3.6 物理

| 套件 | 用途 | 備註 |
|---|---|---|
| [`@react-three/rapier`](https://github.com/pmndrs/react-three-rapier) v2 | 周邊物件物理（滾到場邊的球、被撞的三角錐） | v2 支援 R3F v9 / React 19 |
| 自製 Verlet 布料 | 球網被球打中時晃動 | 球網格點少，自己寫比引入套件輕 |

**不建議把教學球路交給物理引擎**：教學需要每次一樣、可重現的球路。物理只用在陪襯動態。

### 3.7 開發輔助

| 套件 | 用途 |
|---|---|
| `r3f-perf` | 即時看 draw call、三角形數、GPU 時間 |
| drei `PerformanceMonitor`（已有） | 自動降級 |
| drei `AdaptiveDpr` | 鏡頭移動時暫時降解析度 |

### 3.8 評估中（暫不採用）

| 選項 | 優點 | 為什麼暫不採用 |
|---|---|---|
| [`3d-tiles-renderer`](https://github.com/NASA-AMMOS/3DTilesRendererJS) + [Google Photorealistic 3D Tiles](https://developers.google.com/maps/documentation/tile/use-renderer) | 真實的東京、雪梨、台北 101 掃描模型，有 R3F 元件 | 需要 Google API key、有用量費用、必須顯示資料來源標示、不能離線快取；近看模糊、流量大。可做 POC，評估只當遠景 |
| [`realism-effects`](https://www.npmjs.com/package/realism-effects)（SSGI、TRAA、動態模糊） | 全域光照效果很強 | 原作者維護停滯，網路上多為 fork；跟 R3F v9 相容性未知 |
| three.js `WebGPURenderer` + TSL（TRAA、GTAO、SSR 節點） | 新的後處理架構、GPU 計算粒子、螢幕空間反射 | API 在近幾版仍在變動；R3F v9 搭配 WebGPU 需 POC；Safari / 舊手機支援度要確認 |

---

## 4. 分階段計畫

每個階段做完都要：截前後對比圖、填評分表、測 FPS、`tsc` + `eslint` 通過，再進下一階段。

### 階段 1：後處理換新（約 1 天）

- 安裝 `@react-three/postprocessing`、`postprocessing`。
- 新增 `components/scene/Effects.tsx`，取代 `Bloom.tsx`：
  - `N8AO`、`Bloom`（mipmapBlur）、`ToneMapping`（AgX 或 Neutral，逐場景調）、`LUT`、`Vignette`、`Noise`、`SMAA`。
- `lib/scenes.ts` 每個場景加 `post` 設定（AO 強度、bloom、LUT 檔、曝光）。
- Canvas 的 `toneMapping` 交給後處理（依套件文件設定，避免套兩次）。
- `lib/quality.ts` 加欄位：`ao: "off" | "half" | "full"`、`smaa: boolean`、`grading: boolean`。

**驗收**：五個場景截圖對比，接縫處有 AO、邊緣平滑、色調統一；桌機 60 FPS。

**進度（2026-12-08）**：已完成，與原計畫的差異：

- 檔案在 `components/scene/effects/`（`Effects.tsx`、`Grade.ts` 等）。
- 色調映射維持 ACES：場景是照 ACES 打光的，AgX／Neutral 會整體變灰平，要重調全部燈光，留到階段 2。
- 用自寫的 `GradeEffect`（對比、飽和、分離色調）取代 LUT 檔，不必另外載入素材。
- 品質欄位改為 `post`、`ao`、`aa: "msaa" | "smaa"`；低階不開後處理，照舊直接輸出。
- 天空、霧色、教學標示原本不經色調映射，進後處理後會變暗變灰，改用反向 ACES（`lib/tonemap.ts`）維持原色。
- 前後對比截圖在 `docs/realism/phase1/`。尚未量 FPS。

### 階段 2：光照與陰影（約 1–2 天）

- 每個場景選一張 Poly Haven HDRI（1k 給 medium、2k 給 high），放 `public/assets/<scene>/env.hdr`，`Environment` 改吃檔案。
- 天空背景保留現有 `Sky` / `GradientSky`（可控、輕），只換光照來源。
- 陰影改成 CSM：近處 cascade 罩球場，遠處罩地標周邊。
- high 開 `SoftShadows`（samples 8–12）；球場加 `ContactShadows`。
- 夜景（東京）：路燈、球場燈改成實際光源加 bloom，地面加濕潤反光（`MeshReflectorMaterial` 低解析）。

**驗收**：金屬、玻璃、水面有真實反射；陰影近清楚、遠柔和。

**進度（2026-12-09）**：已完成，與原計畫的差異：

- HDRI 只用 1k（medium、high 共用），五張共約 10 MB：公園 Noon Grass、東京 Shanghai Bund、雪梨 Lake Pier、台北 The Sky Is On Fire、富士山 Lakeside，都是 Poly Haven CC0。
- 太陽已從 HDRI 裁掉（亮度上限 8）：太陽由方向光負責、也由它投影，不裁的話球場會被照兩次。
- HDRI 依 `scenes.ts` 的 `hdri.sunU` 轉向，讓照片裡的太陽和方向光同一邊；強度逐場景調過，畫面下半部（球場、地面）亮度與原本差 ±10% 以內。東京因為球場燈變成真光源，球場亮了約 50%。
- 環境光改由 `components/scene/Lighting.tsx` 的 `SkyLight` 統一設定。drei 的 `<Environment>` 卸載時會還原它當初看到的值，兩個互換（HDRI 載入前後、品質降級、換場景）會留下錯的天空。
- 沒做 CSM：three 的 CSM 要逐材質改 shader、會蓋掉既有的 `onBeforeCompile`（倒影材質就有用），還會改寫全域燈光 chunk，跟 PCSS 一起用風險高。改成球場單張陰影貼圖（high 4096）加 PCSS 柔化、加接觸陰影；地標在數百公尺外，陰影本來就看不清楚。
- 球場燈：`FloodLight` 加 `beam`（燭光），medium／high 才有真的聚光燈，不投影。東京 4 盞、台北 2 盞。濕地面倒影原本就有。
- `?quality=` 現在會固定品質，不再自動降級，測試時才拿得到指定的那一級。

| | low | medium | high |
|---|---|---|---|
| 環境光 | 程式天空 | HDRI 1k | HDRI 1k |
| 陰影 | 1024 | 2048 | 4096 + PCSS（samples 10） |
| 接觸陰影 | 關 | 512 | 1024 |
| 球場燈真光源 | 關 | 開 | 開 |

尚未量 FPS（PCSS 與接觸陰影每幀都多一次繪製）。

### 階段 3：PBR 材質（約 3–4 天）

- 建立 `scripts/optimize-assets.mjs`：用 gltf-transform / toktx 把材質轉成 KTX2（1k 為主，2k 只給地面與地標）。
- 共用材質庫 `components/scene/materials/`：柏油、混凝土、石磚、草地、木、鋼、玻璃、水，各一組 PBR。
- 摩天樓「假室內」窗戶 shader（interior mapping，用 `three-custom-shader-material`）：台北 101、東京背景大樓，夜間隨機亮燈。
- 水面：雪梨港用 `Water`（有浪、反射天空與歌劇院），富士湖面用 `Water2`（平靜、倒影富士山）。
- 地面以三平面投影（triplanar）避免拉伸。

**驗收**：近看每種表面都有紋理與凹凸；水面有倒影。

**進度（2026-12-09）**：地面、步道、木作與雪梨港水面已完成，與原計畫的差異：

- 不轉 KTX2：機器上沒有 toktx／basisu。改用 `scripts/fetch-materials.mjs` 從 Poly Haven 下載 1k 的 color／normal／ARM 圖，轉成 WebP 放在 `public/assets/shared/`，六種表面加水面法線共 5.2 MB。只在 medium、high 載入（`quality.ts` 的 `surfaces`），low 維持原本的程序貼圖。
- 不整套換掉材質，而是疊一層「細節」：`components/scene/materials/Surface.tsx` 保留原本手繪的程序貼圖（色調、磚縫、木板），再乘上照片的顏色（除以照片平均色，所以整體色調不變），加上法線、粗糙度、AO。照片依真實尺寸重複（`metres` 指定網格 uv 0–1 跨幾公尺），例如草地 2 m 一格、木紋 0.6 m 一格。
- 用到的表面：草地（公園、富士山、東京）、柏油（公園步道）、碎石（富士山步道與湖岸）、混凝土（公園路緣、台北屋頂）、石材（公園磚道、東京步道、雪梨廣場）、木（長椅、富士山小屋與棧橋、雪梨木棧道、圍欄）。歌劇院貝殼、台北街道、雪梨遠處陸地沒加：太遠看不出來。
- 雪梨港改用 three 的 `Water`：會動的浪、倒映大橋、城市和夕陽。medium 鏡像 256、high 512（`quality.ts` 的 `reflections`），low 維持原本的凹凸水面。富士湖沿用原本的 `MeshReflectorMaterial`（已經倒映富士山），沒換 `Water2`。
- 沒做三平面投影：需要的地面都是平面，照 uv 重複就不會拉伸。
- 沒做摩天樓假室內窗戶，留到階段 4 跟地標一起做。
- 換場景卡頓（第一次進台北約 3 秒）一併修掉：換場景時先蓋上「前往 ○○…」的遮罩（`components/ui/SceneCover.tsx`），新場景在背後先編譯 shader、上傳貼圖，好了才掀開。主執行緒最長卡 50–180 ms，都在遮罩後面。燈的數量固定（`SpareLamps`、半球光常駐），換場景不必重新編譯所有材質。
- 素材出處見 `public/assets/CREDITS.md`。

雪梨（high、含鏡像水面）在 MacBook 上約 70 fps。

### 階段 4：地標本體（每座約 1–2 天）

依觀看時間排序：台北 101 → 東京鐵塔 → 雪梨歌劇院 → 富士山 → 公園堤防。

- 能用 CC0 / 可商用授權的 GLB 就用（要確認授權，避免使用未授權的商業模型）。
- 找不到就用程式生成加細節：
  - 台北 101：八節斗狀結構的斜面、每節的窗格線、頂部尖塔與陽台。
  - 東京鐵塔：桁架用 instanced 細桿件、紅白分段、夜間燈光。
  - 歌劇院：殼片的瓷磚紋理（貼圖加法線）、基座石材。
  - 富士山：高度圖地形、雪線以噪聲打散、山腳樹林。
- 每座用 drei `Detailed` 做 2–3 級 LOD。

**驗收**：遠景鏡頭中，地標細節明顯增加，一眼認得。

**進度（2026-12-09）**：已完成，與原計畫的差異：

- 沒用 GLB：找不到 CC0、授權清楚的地標模型，五座都維持程式生成，在原本的形體上加細節。
- 摩天樓假室內窗戶（從階段 3 移過來）：`components/scene/materials/interiors.ts` 的 `withInteriors`，掛在 `Building`、`City`、台北 101 的玻璃上。每格窗戶後面算一個房間（天花板燈板、後牆與辦公桌、側牆、地板），鏡頭移動時房間會跟著視差；亮燈的房間照自己的燈，沒亮的只隱約看得到，玻璃變亮面反射天空；約三分之一拉下百葉窗。窗格小於約 3 像素就淡出，遠方城市不閃爍。medium、high 開（`quality.ts` 的 `interiors`），low 關。
- 雪梨歌劇院改最多：貝殼外側人字形瓷磚加接縫凹凸，內側改成肋條混凝土（從玻璃上緣看得到一圈），開口加一圈厚邊，玻璃牆往內退、中間折成淺淺的鳥嘴形、改成會反射的古銅色玻璃加窗框。原本每個貝殼有一半三角形朝內，以前用雙面材質蓋過去，現在逐面翻正。基座牆面、頂面、大階梯改用石材照片細節，階梯合併成一個 mesh，臨水那面玻璃加直框。
- 台北 101：八節與底座的八個轉角加暖白燈線。
- 東京鐵塔：天線頂、主展望台、頂展望台與天線中段的四角加紅色航空警示燈，約兩秒一明一暗。
- 富士山：網格加密（420 × 96），加 28 組細的放射狀沖蝕溝，溝裡積雪往下延伸、溝脊露岩，雪線不再是平滑的條紋。
- 沒做 drei `Detailed` LOD：地標都在數百公尺以上，鏡頭不會靠近，LOD 只會換掉看不出差別的細節。
- 沒動公園堤防：觀看時間最短，留給之後。

效能（MacBook、1488×947、high、dpr 2）：雪梨約 38 fps、東京約 34 fps，畫面受像素數限制（同一畫面 dpr 1 時 92 fps）。假室內窗戶約佔 10%（東京關掉後 34→36、雪梨 35→39），歌劇院的新細節幾乎不影響。階段 3 量到的 70 fps 當時視窗較小，無法直接比較。前後對比截圖在 `docs/realism/phase4/`。

### 階段 5：植被與風（約 2 天）

- 公園、富士：instanced 草葉（high 約 5 萬根、medium 約 1.5 萬根、low 不畫），vertex shader 風擺。
- 樹冠改成透明面片，配真實樹葉貼圖，有風擺。
- 旗幟、帳篷布、風箏線輕微擺動。

**進度（2026-12-09）**：已完成，與原計畫的差異：

- 共用風場：`components/scene/materials/wind.ts`。`withWind` 讓植物隨高度擺動，陣風從西北方向掃過地面，相鄰的樹先後晃；instanced mesh 每個實例各自錯開。`withBillow` 給布面用：沿布的法線鼓起，固定的邊（桅桿、帆腳、遮陽帆四角）不動。兩者讀同一個時鐘，樹、草、帆一起起風。陰影維持靜止形狀，擺幅小看不出來。
- 草葉：`components/scene/props/grass.tsx` 的 `Meadow`，公園與富士的草地上。每個實例是一叢 6 根草葉，法線全朝上，所以跟草地貼圖同樣受光，看起來是草地本身立起來，不是一根根綠條。離球場越遠越稀。數量跟品質分級走（`quality.ts` 的 `grass`：high 5 萬根、medium 1.5 萬根、low 不畫）。草葉高 9–25 公分，修剪過的草坪，不是野草。
- 樹冠：沒有下載真實樹葉照片，改用 canvas 畫的樹葉剪影（闊葉、松針、銀杏扇形、櫻花五瓣），白色貼圖由頂點色上色。每一簇葉子變成一個縮小的暗色實心核加 5 張交叉的透明面片，樹冠邊緣變得參差、透光。面片法線統一朝樹冠外側，加一點透光（夜景幾乎不透）；側面看到的面片會淡出，不會變成一條線。所有品質都開，因為面片數不多（櫻花一棵約 170 張）。
- 布：雪梨的帆船主帆與前帆改成細分網格，會鼓動；遮陽帆中間隨陣風起伏約 7 公分。風箏線本來就會隨風箏下垂擺動，沒改。五個場景裡沒有旗幟或帳篷，沒加新道具。

效能（MacBook、1488×947、dpr 2）：富士 high 約 31 fps、medium 約 120 fps、low 約 121 fps；公園 high 約 54 fps。high 仍受像素數限制；樹冠透明面片在 high 增加 overdraw（每簇 4 張改 5 張時富士 37→31 fps）。截圖在 `docs/realism/phase5/`。

### 階段 6：物理與粒子（約 1–2 天）

- 球網 Verlet 布料：球觸網時晃動。
- 球落地小揚塵、擊球瞬間的輕微震動。
- 富士湖面漣漪、落葉、東京夜景小飛蟲（極少量）。
- 視需要再加 `@react-three/rapier`（場邊滾動的球等）。

**進度（2026-12-09）**：已完成，與原計畫的差異：

- 撞擊事件：原本 `useRallySounds` 只拿來放音效，現在同一個時間點也發出「撞擊」（`components/scene/impacts.ts`），帶位置與球進來的速度。球網、揚塵、鏡頭震動都聽這個，教學球路和計分的對打都適用，不用各自偵測。
- 球網：`Net.tsx` 改成 48 × 8 格的布，Verlet 積分加鄰點張力。球掛網時，打到的地方往球的方向凹進去約 9 公分，再晃回來，約一秒停住。兩端的柱子固定，上緣的鋼索幾乎不動，中央束帶拉住底部中間。沒被打到時整張網睡著，不計算。
- 揚塵：`Dust.tsx`，每次落地從落點踢起 12 粒淡色細塵，往球前進方向散開、變大、淡出，約一秒。細塵要離地超過自身一半大小，不然在這個距離深度緩衝分不出塵和地面，會整個被地面蓋掉。
- 擊球震動：`HitShake.tsx`，擊球瞬間畫面轉約 0.2 度再快速收回，球打越重越明顯。鏡頭控制器擺好鏡頭後才加，下一幀控制器動之前先拿掉，量過一輪對打後鏡頭零偏移。系統設定「減少動態」時不震。
- 富士：櫻花瓣從樹冠飄落（約 420 片），順著跟樹、草同方向的風翻轉落下，落地後從樹冠重來；湖面不時有一圈漣漪擴散淡出。
- 東京：每支照明燈頭下有 7 隻、每盞石燈籠 2 隻小飛蟲繞圈，是幾個像素的亮點，在 bloom 下微微發光。
- 花瓣、漣漪、飛蟲只在 medium、high 出現（`quality.ts` 的 `ambient`），low 不畫。網、揚塵、震動所有品質都有，計算量很小。
- 沒加 `@react-three/rapier`：目前沒有需要物理引擎的東西（場邊滾球、三角錐），網和揚塵自己算比較輕。

效能：這階段加的東西都是幾十到幾百個點，每幀計算量很小。這次量測時另一個分頁同時在跑同一個場景，數字不能跟前幾階段比較，沒有記錄。

### 階段 7：WebGPU 評估（POC，約 2–3 天，可選）

- 開分支試 `WebGPURenderer` + TSL 後處理（TRAA、GTAO、SSR）。
- 比較畫質、FPS、相容性（iOS Safari、舊 Android），決定是否遷移。

---

## 5. 品質分級對照

| 功能 | low | medium | high |
|---|---|---|---|
| dpr | 1 | 1–1.5 | 1–2 |
| AO（N8AO） | 關 | 半解析度 | 全解析度 |
| 柔化鋸齒 | 關 | SMAA | SMAA（或 MSAA） |
| 調色 LUT / 暗角 / 顆粒 | 關 | 開 | 開 |
| Bloom | 關 | 開 | 開 |
| 景深 | 關 | 關 | 只在 tour 鏡頭 |
| HDRI 解析度 | 不載入（沿用程式天空） | 1k | 2k |
| 陰影 | 1024 單張 | CSM 2 層、2048 | CSM 3 層、2048 + PCSS |
| 接觸陰影 | 關 | 開 | 開 |
| 材質貼圖 | 程序貼圖（現況） | 程序貼圖 + 照片細節（WebP 1k） | 同 medium |
| 水面反射 | 關 | 鏡像 256 | 鏡像 512 |
| 草 | 關 | 約 1.5 萬 | 約 5 萬 |
| 體積雲 | 關 | 關 | 可選 |
| 摩天樓窗戶 | 平面窗格 | 假室內（視差房間） | 同 medium |
| 地標 LOD | 最低級 | 中級 | 最高級 |

---

## 6. 資產與載入策略

- **打破「零下載」原則**：目前所有貼圖都在瀏覽器生成；新方案每個場景約 3–8 MB（壓縮後）。
- 目錄：`public/assets/<scene>/{env.hdr, *.ktx2, *.glb}`；共用材質放 `public/assets/shared/`。
- **只載入目前場景**：切換場景時用 Suspense 載入，現有 `Loader` 顯示進度；載完目前場景後，閒置時預載下一個。
- `public/sw.js` 快取 `/assets/`，第二次開啟不用重新下載。
- low 等級不下載大型資產，維持現在的程序貼圖。
- 授權：只使用 CC0 或明確可商用的資產，來源記錄在 `public/assets/CREDITS.md`。

---

## 7. 風險與對策

| 風險 | 對策 |
|---|---|
| 手機掉幀、發熱 | 全部功能掛在分級上；`AutoQuality` 自動降級；每階段都測 medium |
| 下載量變大、首屏變慢 | 首屏只載入程序版本，資產載完再無縫換上；KTX2 + meshopt 壓縮 |
| 後處理色調與現有場景不合 | 逐場景調 `post` 設定，先截圖比對再定稿 |
| SoftShadows 改寫全域 shader，跟自訂材質衝突 | 先在單一場景試；有衝突就只用 CSM + ContactShadows |
| 教學畫面被效果干擾（景深、顆粒、暗角） | 教學章節關閉景深；暗角、顆粒維持很淡；UI 區域不受影響 |
| 地標模型授權 | 只用 CC0 / 可商用，或自己程式生成 |
| 同資料夾另一個 session 也在改檔 | 本計畫主要動 `components/scene/`、`lib/scenes.ts`、`lib/quality.ts`；動到共用檔案前先確認 |

---

## 8. 建議執行順序

1. **階段 1（後處理）**：一天內完成，五個場景同時變好，不用下載素材，效果最明顯。
2. **階段 2（HDRI + 陰影）**：反射與陰影是「像照片」的關鍵。
3. **階段 3（PBR 材質 + 水面）**：做完前三階段，預估就能達到 +50% 的目標。
4. 依評分結果，決定階段 4–7 的優先順序。
