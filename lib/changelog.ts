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
    date: "2026-12-11",
    items: [
      {
        zh: "電腦版左上角的 PickleFun 可以點開，在 3D 教學、計分器和手指匹克之間切換；計分器和手指匹克也有了自己的圖示。",
        en: "On a computer, click PickleFun in the top-left corner to switch between the 3D lessons, the scoreboard and Finger Pickle. The scoreboard and Finger Pickle have their own icons now too.",
        ja: "パソコンでは左上の PickleFun をクリックすると、3Dレッスン、スコアボード、フィンガーピックルを切り替えられます。スコアボードとフィンガーピックルにも専用のアイコンができました。",
        vi: "Trên máy tính, nhấp vào PickleFun ở góc trên bên trái để chuyển giữa bài học 3D, bảng điểm và Finger Pickle. Bảng điểm và Finger Pickle giờ cũng có biểu tượng riêng.",
        es: "En el ordenador, haz clic en PickleFun, en la esquina superior izquierda, para cambiar entre las lecciones en 3D, el marcador y Finger Pickle. El marcador y Finger Pickle ahora también tienen su propio icono.",
      },
      {
        zh: "選單打開和收起都有展開動畫；清單旁的英文改成滑鼠移上去才出現，手機上不顯示，讓畫面更清爽。",
        en: "Menus now unfold and fold away smoothly. The English beside list items appears when you point at them, and is left out on phones, so the lists read cleaner.",
        ja: "メニューの開閉がなめらかなアニメーションになりました。リストの英語表記はマウスを乗せたときだけ表示され、スマホでは表示しないので、すっきり読めます。",
        vi: "Các menu giờ mở ra và thu lại mượt mà. Phần tiếng Anh bên cạnh các mục trong danh sách chỉ hiện khi bạn rê chuột vào, và được ẩn trên điện thoại để danh sách gọn gàng hơn.",
        es: "Los menús ahora se despliegan y se recogen con suavidad. El inglés junto a los elementos de las listas aparece al pasar el ratón y no se muestra en el móvil, para que las listas se lean mejor.",
      },
      {
        zh: "手機上也能切換服務了：點左上角的圖示和名稱，從下方打開選單，在 3D 教學、計分器和手指匹克之間切換。語言選單在手機上也改從下方打開，拇指更好按。",
        en: "You can switch services on a phone too: tap the icon and name in the top-left corner to open a menu from the bottom and move between the 3D lessons, the scoreboard and Finger Pickle. The language menu on a phone opens from the bottom as well, within easy reach of your thumb.",
        ja: "スマホでもサービスを切り替えられるようになりました。左上のアイコンと名前をタップすると下からメニューが開き、3Dレッスン、スコアボード、フィンガーピックルを行き来できます。言語メニューもスマホでは下から開くので、親指で押しやすくなりました。",
        vi: "Giờ bạn cũng có thể chuyển dịch vụ trên điện thoại: chạm vào biểu tượng và tên ở góc trên bên trái để mở menu từ phía dưới, chuyển giữa bài học 3D, bảng điểm và Finger Pickle. Menu ngôn ngữ trên điện thoại cũng mở từ phía dưới, dễ bấm bằng ngón cái hơn.",
        es: "Ahora también puedes cambiar de servicio en el móvil: toca el icono y el nombre de la esquina superior izquierda para abrir un menú desde abajo y moverte entre las lecciones en 3D, el marcador y Finger Pickle. En el móvil, el menú de idiomas también se abre desde abajo, al alcance del pulgar.",
      },
      {
        zh: "「更多」選單變精簡了：計分器和手指匹克改從左上角切換。",
        en: "The More menu is shorter: the scoreboard and Finger Pickle now live in the switcher in the top-left corner.",
        ja: "「その他」メニューがすっきりしました。スコアボードとフィンガーピックルは左上から切り替えます。",
        vi: "Menu \"Thêm\" gọn hơn: bảng điểm và Finger Pickle giờ được chuyển từ góc trên bên trái.",
        es: "El menú «Más» es más corto: el marcador y Finger Pickle ahora se cambian desde la esquina superior izquierda.",
      },
    ],
  },
  {
    date: "2026-12-10",
    items: [
      {
        zh: "新遊戲「手指匹克」：手指一滑把球打回去，滑越長打越深、滑越快打越平。有單打和雙打、簡單到困難三種難度，五個場地都能打，沒網路也能玩。",
        en: "New game, Finger Pickle: swipe to hit the ball back, longer for deeper and faster for flatter. Singles or doubles, three difficulties, all five courts, and it plays offline.",
        ja: "新ゲーム「フィンガーピックル」：指でスワイプしてボールを打ち返します。長くスワイプするほど深く、速くスワイプするほどフラットな球になります。シングルスとダブルス、かんたんからむずかしいまで3段階の難易度があり、5つのコートすべてで遊べて、オフラインでもプレイできます。",
        vi: "Trò chơi mới Finger Pickle: vuốt ngón tay để đánh bóng trở lại, vuốt càng dài bóng càng sâu, vuốt càng nhanh bóng càng thẳng. Có đánh đơn và đánh đôi, ba mức độ từ dễ đến khó, chơi được ở cả năm sân và không cần mạng.",
        es: "Nuevo juego, Finger Pickle: desliza el dedo para devolver la pelota; cuanto más largo, más profunda, y cuanto más rápido, más plana. Individuales o dobles, tres niveles de dificultad de fácil a difícil, las cinco pistas, y funciona sin conexión.",
      },
      {
        zh: "手指匹克打完一局可以分享成績卡：球場照片、大比分、數據和 QR code，一鍵傳到 LINE、IG 或存圖。",
        en: "After a Finger Pickle game, share a score card with a photo of the court, your score, stats and a QR code, straight to a chat or story, or save it.",
        ja: "フィンガーピックルの1ゲームが終わったら、スコアカードをシェアできます。コートの写真、大きなスコア、データ、QRコード入りで、ワンタップでLINEやInstagramに送ったり、画像として保存したりできます。",
        vi: "Chơi xong một ván Finger Pickle, bạn có thể chia sẻ thẻ kết quả gồm ảnh sân, tỷ số cỡ lớn, thông số và mã QR, gửi ngay lên LINE, IG hoặc lưu thành ảnh chỉ với một chạm.",
        es: "Al terminar una partida de Finger Pickle, puedes compartir una tarjeta con tu resultado: foto de la pista, el marcador en grande, estadísticas y un código QR. Envíala a LINE o IG con un toque, o guárdala como imagen.",
      },
      {
        zh: "手指匹克每個場地都有自己的背景音樂，音樂和音效可以分開開關。",
        en: "Each Finger Pickle court has its own music, and the music and sounds each have their own switch.",
        ja: "フィンガーピックルはコートごとに専用のBGMがあり、音楽と効果音は別々にオン／オフできます。",
        vi: "Mỗi sân trong Finger Pickle có nhạc nền riêng, và bạn có thể bật/tắt nhạc và hiệu ứng âm thanh riêng biệt.",
        es: "Cada pista de Finger Pickle tiene su propia música, y puedes activar o desactivar la música y los efectos de sonido por separado.",
      },
      {
        zh: "手指匹克的開始畫面後面，兩邊會自己對打給你看，偶爾放大招；玩法提示一行一行輪流出現。",
        en: "Behind Finger Pickle's start screen, both sides now play a rally by themselves, with the odd power shot, while the how-to-play tips roll by one at a time.",
        ja: "フィンガーピックルのスタート画面の後ろで、両サイドが自動でラリーを見せてくれるようになりました。ときどき必殺ショットも出ます。遊び方のヒントは1行ずつ切り替わって表示されます。",
        vi: "Phía sau màn hình bắt đầu của Finger Pickle, hai bên giờ tự đánh qua lại cho bạn xem, thỉnh thoảng tung cú đánh đặc biệt; các mẹo cách chơi lần lượt hiện từng dòng.",
        es: "Detrás de la pantalla de inicio de Finger Pickle, los dos lados juegan ahora un peloteo solos, con algún golpe especial de vez en cuando, mientras los consejos de juego van apareciendo de uno en uno.",
      },
      {
        zh: "在電腦上玩手指匹克：用滑鼠拖曳擊球，手感跟手機上手指一滑差不多；右上角有 QR code，掃了就能換到手機玩。",
        en: "Finger Pickle on a computer: drag with the mouse to hit, tuned to feel like a swipe on a phone, and scan the QR code in the corner to carry on on your phone.",
        ja: "パソコンでもフィンガーピックルを快適に：マウスのドラッグで打ち返せて、スマホで指をスワイプするのと同じ感覚に調整しました。右上のQRコードを読み取れば、スマホでそのまま遊べます。",
        vi: "Chơi Finger Pickle trên máy tính: kéo chuột để đánh bóng, cảm giác gần giống vuốt ngón tay trên điện thoại; quét mã QR ở góc trên bên phải để chuyển sang chơi trên điện thoại.",
        es: "Finger Pickle en el ordenador: arrastra con el ratón para golpear, ajustado para que se sienta como deslizar el dedo en el móvil, y escanea el código QR de la esquina para seguir jugando en el móvil.",
      },
      {
        zh: "手指匹克的鏡頭會跟著比賽動：從你肩膀後面跟著跑，球飛來時往前靠，連續完美擊球越多鏡頭越低；放大招時跟著球飛，得分時繞到你身邊轉一圈。",
        en: "Finger Pickle's camera now moves with the play: it follows you from over your shoulder, leans in as the ball comes, and drops lower with every perfect hit in a row. A power shot rides along with the ball, and winning a point swings the view round you.",
        ja: "フィンガーピックルのカメラが試合に合わせて動くようになりました。肩越しにあなたを追いかけ、ボールが飛んでくると前に寄り、パーフェクトが続くほど低くなります。必殺ショットではボールと一緒に飛び、得点するとあなたの周りをぐるっと回ります。",
        vi: "Camera trong Finger Pickle giờ chuyển động theo trận đấu: theo sau bạn từ phía sau vai, tiến lại gần khi bóng bay tới, và hạ thấp dần với mỗi cú đánh hoàn hảo liên tiếp. Khi tung cú đánh đặc biệt, camera bay theo bóng, còn khi ghi điểm thì xoay một vòng quanh bạn.",
        es: "La cámara de Finger Pickle ahora se mueve con el juego: te sigue por encima del hombro, se acerca cuando llega la pelota y baja un poco más con cada golpe perfecto seguido. Un golpe especial viaja junto a la pelota, y al ganar un punto la vista gira a tu alrededor.",
      },
      {
        zh: "新增即時計分器：打球時幫你記雙打比分，可以直接輸入最終比分，也有一個球場多人輪替的模式。",
        en: "A live scoreboard keeps the doubles score while you play. Type in a final score, or rotate a group through one court.",
        ja: "ライブスコアボードを追加：プレー中にダブルスのスコアを記録します。最終スコアを直接入力することもでき、1面のコートで大人数がローテーションするモードもあります。",
        vi: "Thêm bảng điểm trực tiếp: ghi điểm đánh đôi giúp bạn trong lúc chơi. Bạn có thể nhập thẳng tỷ số cuối cùng, và có chế độ cho nhiều người luân phiên trên một sân.",
        es: "Nuevo marcador en vivo: lleva la puntuación de dobles mientras juegas. Puedes escribir directamente el resultado final, y hay un modo para que un grupo se turne en una sola pista.",
      },
      {
        zh: "場景加入地標彩蛋：101 與雪梨港灣大橋的跨年煙火、東京鐵塔點燈、雪梨燈光節、滿月、鑽石富士、渡輪與電車鳴笛等。",
        en: "Landmark easter eggs: New Year fireworks at Taipei 101 and the Harbour Bridge, Tokyo Tower lighting, Vivid Sydney, a full moon, Diamond Fuji, ferry and train horns, and more.",
        ja: "シーンにランドマークの隠し要素を追加：台北101とシドニー・ハーバーブリッジの年越し花火、東京タワーのライトアップ、ビビッド・シドニー、満月、ダイヤモンド富士、フェリーや電車の汽笛など。",
        vi: "Thêm easter egg về địa danh vào bối cảnh: pháo hoa đêm giao thừa ở Taipei 101 và cầu Cảng Sydney, Tháp Tokyo lên đèn, lễ hội ánh sáng Vivid Sydney, trăng tròn, Fuji kim cương (Diamond Fuji), tiếng còi phà và tàu điện, và nhiều hơn nữa.",
        es: "Sorpresas ocultas (easter eggs) en los escenarios: fuegos artificiales de Año Nuevo en Taipei 101 y el puente de la bahía de Sídney, la Torre de Tokio iluminada, Vivid Sydney, la luna llena, el Fuji de diamante, bocinas de ferris y trenes, y más.",
      },
      {
        zh: "台北 101 與信義區天際線依照實景重建，夜晚會點燈，天空有星星和月亮。",
        en: "Taipei 101 and the Xinyi skyline are rebuilt from real references, lit at night under stars and a moon.",
        ja: "台北101と信義エリアのスカイラインを実際の景色をもとに再現しました。夜はライトアップされ、空には星と月が出ます。",
        vi: "Tòa Taipei 101 và đường chân trời quận Tín Nghĩa (Xinyi) được dựng lại theo cảnh thật, lên đèn vào ban đêm, trên trời có sao và trăng.",
        es: "Taipei 101 y el horizonte de Xinyi, reconstruidos a partir de la realidad: se iluminan de noche, bajo las estrellas y la luna.",
      },
      {
        zh: "場景更生動：草地和樹隨風擺動、球網會被球打動、擊球揚起灰塵，地面與水面細節更真實。",
        en: "Livelier courts: grass and trees sway in the wind, the net moves when the ball hits it, hits kick up dust, and floors and water look more real.",
        ja: "シーンがより生き生きと：草や木が風に揺れ、ボールが当たるとネットが動き、ショットで土ぼこりが舞い上がります。地面や水面もよりリアルになりました。",
        vi: "Bối cảnh sinh động hơn: cỏ và cây đung đưa theo gió, lưới rung khi bóng chạm vào, cú đánh làm bụi bay lên, mặt đất và mặt nước chân thực hơn.",
        es: "Escenarios más vivos: la hierba y los árboles se mecen con el viento, la red se mueve cuando la golpea la pelota, los golpes levantan polvo, y el suelo y el agua se ven más reales.",
      },
      {
        zh: "場景光影與材質大升級：球場有半霧面塗層反光、大樓玻璃帷幕會倒映天空、台北頂樓與雪梨廣場有雨後與石材倒影、東京與台北的照明燈打出光束。",
        en: "Richer light and materials: the courts have a satin sheen, tower glass mirrors the sky, Taipei's roof and Sydney's forecourt reflect the lights, and the floodlights in Tokyo and Taipei throw beams through the night air.",
        ja: "光と質感を大幅にアップグレード：コートにはつや消しコーティングの反射、ビルのガラスカーテンウォールには空が映り、台北の屋上とシドニーの広場には雨上がりや石畳の映り込みが加わり、東京と台北の照明からは光の筋が伸びます。",
        vi: "Nâng cấp lớn về ánh sáng và chất liệu: mặt sân có lớp phủ bán mờ phản chiếu ánh sáng, mặt kính các tòa nhà phản chiếu bầu trời, sân thượng Đài Bắc và quảng trường Sydney phản chiếu như mặt đất sau mưa và đá mài bóng, đèn sân ở Tokyo và Đài Bắc chiếu thành những luồng sáng trong không khí ban đêm.",
        es: "Gran mejora de luz y materiales: las pistas tienen un brillo satinado, el cristal de los rascacielos refleja el cielo, la azotea de Taipéi y la explanada de Sídney reflejan las luces como suelo mojado y granito pulido, y los focos de Tokio y Taipéi proyectan haces de luz en el aire nocturno.",
      },
      {
        zh: "新北大都會公園的天空與三重大樓更有層次：分層的雲、飛機、遠山與更細緻的大樓；富士山加了雲，湖面有隨風流動的漣漪，逆光時樹葉會透光。",
        en: "More depth at New Taipei Metropolitan Park: layered clouds, planes, distant hills and more detailed towers. Fuji gets clouds too, its lake ripples in the breeze, and leaves glow when lit from behind.",
        ja: "新北大都会公園の空と三重のビル群に奥行きを：重なり合う雲、飛行機、遠くの山並み、より細かなビル。富士山にも雲が加わり、湖面は風にさざ波が立ち、逆光では木の葉が透けて光ります。",
        vi: "Công viên Đô thị Tân Bắc có chiều sâu hơn: mây nhiều tầng, máy bay, núi xa và các tòa nhà chi tiết hơn. Núi Phú Sĩ cũng có thêm mây, mặt hồ gợn sóng theo gió, và lá cây ánh lên khi ngược sáng.",
        es: "Más profundidad en el Parque Metropolitano de Nuevo Taipéi: nubes en capas, aviones, montañas lejanas y edificios más detallados. El Fuji también tiene nubes, su lago se riza con la brisa y las hojas brillan a contraluz.",
      },
      {
        zh: "新增規則文章：雙彈跳、基本規則、計分、廚房、發球與犯規，各有 3D 球場短片示範，並依 2026 年最新規則撰寫。",
        en: "New rules articles (in Chinese for now): the two-bounce rule, the basics, scoring, the kitchen, the serve and faults, each with short clips from the 3D court and written to the 2026 rules.",
        ja: "ルール解説記事を追加（現在は中国語のみ）：ツーバウンドルール、基本ルール、スコアリング、キッチン、サーブ、フォルト。それぞれ3Dコートの短い動画つきで、2026年の最新ルールに沿って書かれています。",
        vi: "Thêm các bài viết về luật (hiện chỉ có tiếng Trung): luật hai lần nảy, luật cơ bản, cách tính điểm, khu bếp, giao bóng và lỗi, mỗi bài có video ngắn minh họa trên sân 3D và được viết theo luật mới nhất năm 2026.",
        es: "Nuevos artículos de reglas (por ahora solo en chino): la regla de los dos botes, lo básico, la puntuación, la cocina, el saque y las faltas, cada uno con vídeos cortos de la pista 3D y escritos según las reglas de 2026.",
      },
      {
        zh: "手機上的選單和章節列表改成從底部滑出，右上選單每一項都有圖示。",
        en: "On phones the menus and chapter list slide up from the bottom, and every item in the menu has an icon.",
        ja: "スマホでは、メニューと章の一覧が画面の下からスライドして出てくるようになりました。右上のメニューは全項目にアイコンが付きました。",
        vi: "Trên điện thoại, menu và danh sách chương giờ trượt lên từ cạnh dưới màn hình, và mọi mục trong menu góc trên bên phải đều có biểu tượng.",
        es: "En teléfonos, los menús y la lista de capítulos se deslizan desde abajo, y cada opción del menú de arriba a la derecha tiene un icono.",
      },
      {
        zh: "電腦上可以從面板右側的把手收合面板；切換場景時的過場畫面不再被面板擋住。",
        en: "On a computer, fold the panel from the handle on its right edge; the cover shown while switching courts now sits over the panels.",
        ja: "パソコンでは、パネル右側のハンドルからパネルを折りたためます。シーン切り替え時の画面がパネルに隠れなくなりました。",
        vi: "Trên máy tính, bạn có thể thu gọn bảng bằng tay nắm ở cạnh phải; màn hình chuyển cảnh không còn bị bảng che nữa.",
        es: "En la versión de escritorio, puedes plegar el panel con el tirador de su borde derecho; la pantalla de transición al cambiar de escenario ya no queda tapada por los paneles.",
      },
      {
        zh: "新的載入動畫：球像真的匹克球一樣彈幾下，最後被球拍一打，衝過畫面、從球洞穿進球場。",
        en: "A new loading animation: the ball bounces like a real pickleball, then a paddle hits it straight at you and you fly through one of its holes onto the court.",
        ja: "新しい読み込みアニメーション：ボールが本物のピックルボールのように弾み、最後にパドルで打たれてこちらへ飛んできます。そのままボールの穴をくぐってコートに入ります。",
        vi: "Hiệu ứng tải trang mới: quả bóng nảy như bóng pickleball thật, rồi bị vợt đánh lao thẳng về phía bạn, và bạn bay xuyên qua một lỗ trên bóng để vào sân.",
        es: "Nueva animación de carga: la pelota bota como una pelota de pickleball de verdad, una pala la golpea hacia ti y entras en la pista a través de uno de sus agujeros.",
      },
      {
        zh: "第一次來的時候，會先讓你看清楚整座球場，再問你想做什麼；點一下球場，說明面板就會打開。",
        en: "On a first visit you now see the whole court before being asked what you came for, and the lesson panel opens as soon as you tap the court.",
        ja: "初めて訪れたときは、まずコート全体を見てから、何をしたいか聞かれるようになりました。コートをタップすると説明パネルが開きます。",
        vi: "Lần đầu ghé thăm, bạn sẽ được xem toàn bộ sân trước khi được hỏi muốn làm gì; chạm vào sân là bảng hướng dẫn sẽ mở ra.",
        es: "En tu primera visita ves primero toda la pista antes de que te preguntemos qué quieres hacer, y el panel de la lección se abre en cuanto tocas la pista.",
      },
    ],
  },
  {
    date: "2026-12-09",
    items: [
      {
        zh: "新增第 8 章「練習」：看一球判斷好球、犯規或重打，還有看完一分後喊出下一個比分，答完會慢動作重播並說明原因。",
        en: "New chapter 8, Practice: watch a play and call it good, fault or replay, or watch a rally and pick the next score call. Each answer replays in slow motion with the reason.",
        ja: "第8章「練習」を追加：1球を見て「有効」「フォルト」「やり直し」を判定したり、1ラリーを見て次のスコアコールを答えたりします。答えるとスロー再生で理由を解説します。",
        vi: "Thêm chương 8 “Luyện tập”: xem một pha rồi phán đoán bóng tốt, lỗi hay đánh lại, hoặc xem hết một pha bóng rồi chọn cách hô điểm tiếp theo. Trả lời xong sẽ phát lại quay chậm kèm lý do.",
        es: "Nuevo capítulo 8, Práctica: mira una jugada y decide si es buena, falta o se repite, o mira un punto y elige cómo se canta el siguiente marcador. Cada respuesta se repite en cámara lenta con la explicación.",
      },
      {
        zh: "學習進度：看完的章節會打勾，章節列下方顯示完成幾章，右上選單可以重設。",
        en: "Lesson progress: chapters you finish get a tick, a bar under the tabs shows how many are done, and the menu can reset it.",
        ja: "学習の進み具合：見終わった章にはチェックが付き、章タブの下に何章終わったかが表示されます。右上のメニューからリセットできます。",
        vi: "Tiến độ học: chương đã xem xong được đánh dấu tích, bên dưới danh sách chương hiện số chương đã hoàn thành, và có thể đặt lại trong menu góc trên bên phải.",
        es: "Progreso de las lecciones: los capítulos que terminas se marcan, una barra bajo las pestañas muestra cuántos llevas, y puedes reiniciarlo desde el menú de arriba a la derecha.",
      },
      {
        zh: "右上選單新增「模擬比賽」，一鍵看完整一局雙打。",
        en: "A new “Watch a game” item in the menu plays a whole doubles game in one tap.",
        ja: "右上のメニューに「模擬試合」を追加。ワンタップでダブルスの1ゲームを最後まで見られます。",
        vi: "Menu góc trên bên phải có thêm mục “Trận đấu mô phỏng”, chạm một lần để xem trọn một ván đánh đôi.",
        es: "Nueva opción “Ver un partido” en el menú de arriba a la derecha: mira un partido completo de dobles con un toque.",
      },
      {
        zh: "計分章節收起面板時，比分會用大字顯示在球場上方。",
        en: "With the scoring panel folded, the score call shows in large type over the court.",
        ja: "スコアの章でパネルを閉じると、スコアコールがコートの上に大きく表示されます。",
        vi: "Ở chương tính điểm, khi thu gọn bảng, điểm số sẽ hiện chữ lớn phía trên sân.",
        es: "En el capítulo de puntuación, al plegar el panel, el marcador aparece en grande sobre la pista.",
      },
      {
        zh: "加入擊球音效：擊球、落地、掛網各有聲音，擊球越快越響。不想聽可以在選單關掉。",
        en: "Ball sounds: hits, bounces and the net each have their own sound, louder for faster shots. Turn them off in the menu.",
        ja: "打球音を追加：ショット、バウンド、ネットにそれぞれ音があり、速いショットほど大きく鳴ります。聞きたくないときはメニューでオフにできます。",
        vi: "Thêm âm thanh bóng: cú đánh, bóng nảy và chạm lưới đều có tiếng riêng, đánh càng nhanh tiếng càng to. Không muốn nghe thì tắt trong menu.",
        es: "Sonidos de la pelota: los golpes, los botes y la red tienen cada uno su sonido, más fuerte cuanto más rápido es el golpe. Si no quieres oírlos, desactívalos en el menú.",
      },
      {
        zh: "球在遠景和手機上更容易看清楚，夜景也不會暗掉。",
        en: "The ball is easier to see from far away and on phones, and stays bright at night.",
        ja: "遠くからのアングルやスマホでもボールが見やすくなり、夜のシーンでも暗くなりません。",
        vi: "Bóng dễ nhìn hơn khi xem từ xa và trên điện thoại, cảnh đêm cũng không bị tối.",
        es: "La pelota se ve mejor de lejos y en teléfonos, y no se oscurece de noche.",
      },
      {
        zh: "畫面只顯示正在飛的那一球的軌跡，不再留下一堆舊路線。",
        en: "Only the shot in play shows its path, instead of every earlier one.",
        ja: "画面には今飛んでいるボールの軌道だけを表示し、古い軌道が残らなくなりました。",
        vi: "Màn hình chỉ hiện đường bay của quả bóng đang bay, không còn để lại một loạt đường cũ.",
        es: "Solo se muestra la trayectoria de la pelota en juego, sin dejar un montón de trayectorias anteriores.",
      },
      {
        zh: "修正視角拉遠時球場地面會閃爍的問題。",
        en: "Fixed the court floor flickering when zoomed out.",
        ja: "カメラを引いたときにコートの地面がちらつく問題を修正しました。",
        vi: "Sửa lỗi mặt sân bị nhấp nháy khi kéo góc nhìn ra xa.",
        es: "Corregido el parpadeo del suelo de la pista al alejar la cámara.",
      },
      {
        zh: "全站換上一致的新圖示，箭頭統一成細線條。",
        en: "New, consistent icons across the site, with every arrow drawn as a simple chevron.",
        ja: "サイト全体のアイコンを統一感のある新デザインに変更し、矢印は細い線に揃えました。",
        vi: "Toàn bộ trang dùng bộ biểu tượng mới đồng nhất, các mũi tên đều chuyển thành nét mảnh.",
        es: "Nuevos iconos coherentes en todo el sitio, con todas las flechas en trazo fino.",
      },
    ],
  },
  {
    date: "2026-12-08",
    items: [
      {
        zh: "正式命名「匹克坊 PickleFun」，換上新 Logo 與圖示，課程面板可以收合。",
        en: "Now called PickleFun, with a new logo and icons, and a lesson panel that folds away.",
        ja: "正式名称を「PickleFun」に決定し、新しいロゴとアイコンに変更。レッスンパネルを折りたためるようになりました。",
        vi: "Chính thức đặt tên PickleFun, đổi logo và biểu tượng mới, bảng bài học có thể thu gọn.",
        es: "Ahora se llama oficialmente PickleFun, con logo e iconos nuevos, y el panel de lecciones se puede plegar.",
      },
      {
        zh: "五個真實地標場景：新北大都會公園、東京鐵塔下的芝公園、雪梨歌劇院、台北 101 旁的頂樓、富士山下的湖畔，還有散步、野餐、放風箏的路人。",
        en: "Five landmark locations: New Taipei Metropolitan Park, Shiba Park under Tokyo Tower, the Sydney Opera House, a rooftop by Taipei 101 and a lake below Mount Fuji, with people walking, picnicking and flying kites.",
        ja: "実在するランドマークの5つのシーン：新北メトロポリタンパーク、東京タワーのふもとの芝公園、シドニー・オペラハウス、台北101のそばの屋上、富士山のふもとの湖畔。散歩やピクニック、凧揚げをする人たちもいます。",
        vi: "Năm bối cảnh địa danh có thật: Công viên Đô thị Tân Bắc, công viên Shiba dưới chân Tháp Tokyo, Nhà hát Opera Sydney, sân thượng cạnh Taipei 101 và bờ hồ dưới chân núi Phú Sĩ, cùng người đi dạo, picnic và thả diều.",
        es: "Cinco escenarios en lugares reales: el Parque Metropolitano de Nuevo Taipéi, el parque Shiba bajo la Torre de Tokio, la Ópera de Sídney, una azotea junto a Taipei 101 y la orilla de un lago a los pies del monte Fuji, con gente paseando, de pícnic y volando cometas.",
      },
      {
        zh: "畫面質感升級：更自然的光影、光暈與每個場景專屬的色調。",
        en: "A richer picture: softer shadows, glow and a colour grade for each location.",
        ja: "画質を向上：より自然な光と影、グロー効果、シーンごとの色調を加えました。",
        vi: "Nâng cấp hình ảnh: ánh sáng và bóng đổ tự nhiên hơn, hiệu ứng phát sáng và tông màu riêng cho từng bối cảnh.",
        es: "Mejor calidad de imagen: luces y sombras más naturales, resplandor y una gama de color propia para cada escenario.",
      },
      {
        zh: "計分章節可以看完整的雙打模擬比賽，四位球員會發球、放小球、截擊、殺球，附上講解和每分紀錄。",
        en: "The scoring chapter plays whole doubles rallies: four players serve, dink, volley and smash, with commentary and a rally log.",
        ja: "スコアの章で、ダブルスの模擬試合を最後まで見られます。4人の選手がサーブ、ディンク、ボレー、スマッシュを打ち、解説と1ポイントごとの記録が付きます。",
        vi: "Chương tính điểm có trận đánh đôi mô phỏng trọn vẹn: bốn người chơi giao bóng, dink, vô-lê và đập bóng, kèm lời bình và nhật ký từng điểm.",
        es: "El capítulo de puntuación muestra un partido de dobles simulado completo: cuatro jugadores sacan, hacen dinks, voleas y remates, con comentarios y un registro de cada punto.",
      },
      {
        zh: "新增廚房、計分、常見情況與名詞解釋四章。",
        en: "New chapters on the kitchen, scoring, common situations and a glossary.",
        ja: "キッチン、スコア、よくある場面、用語解説の4つの章を追加しました。",
        vi: "Thêm bốn chương: bếp, tính điểm, tình huống thường gặp và giải thích thuật ngữ.",
        es: "Cuatro capítulos nuevos: la cocina, la puntuación, situaciones comunes y un glosario.",
      },
      {
        zh: "第一版上線：在照真實比例做的 3D 球場上，學球場導覽、發球和雙彈跳規則。",
        en: "First release: a 3D court built to real proportions, with chapters on the court, the serve and the two-bounce rule.",
        ja: "最初のバージョンを公開：実際の比率で作った3Dコートで、コートの案内、サーブ、ツーバウンドルールを学べます。",
        vi: "Ra mắt phiên bản đầu tiên: học về sân, giao bóng và luật hai lần nảy trên sân 3D dựng đúng tỷ lệ thật.",
        es: "Primera versión: una pista 3D a escala real, con capítulos sobre la pista, el saque y la regla del doble bote.",
      },
      {
        zh: "會記住你的語言、場景和章節；分享網址就能直接打開同一章。",
        en: "Your language, location and chapter are remembered, and a shared link opens the same chapter.",
        ja: "言語、シーン、章を覚えておきます。URLをシェアすれば、同じ章をそのまま開けます。",
        vi: "Ghi nhớ ngôn ngữ, bối cảnh và chương của bạn; chia sẻ đường link là mở ngay đúng chương đó.",
        es: "Recuerda tu idioma, escenario y capítulo; al compartir el enlace se abre directamente el mismo capítulo.",
      },
      {
        zh: "可以安裝成 App，沒網路也能看；手機會自動調整畫質，跑起來更順。",
        en: "Install it as an app and use it offline; phones adjust the picture quality to stay smooth.",
        ja: "アプリとしてインストールでき、オフラインでも見られます。スマホでは画質を自動調整して、よりスムーズに動きます。",
        vi: "Có thể cài đặt như một ứng dụng và xem khi không có mạng; điện thoại tự điều chỉnh chất lượng hình ảnh để chạy mượt hơn.",
        es: "Puedes instalarla como app y usarla sin conexión; en teléfonos la calidad de imagen se ajusta sola para que vaya más fluida.",
      },
      {
        zh: "新增操作說明與鍵盤快捷鍵：← → 換章，空白鍵播放／暫停。",
        en: "Added a how-to guide and keyboard shortcuts: ← → changes chapter, Space plays or pauses.",
        ja: "操作ガイドとキーボードショートカットを追加：← → で章を切り替え、スペースキーで再生／一時停止。",
        vi: "Thêm hướng dẫn sử dụng và phím tắt: ← → để chuyển chương, phím cách (Space) để phát / tạm dừng.",
        es: "Nueva guía de uso y atajos de teclado: ← → cambia de capítulo y la barra espaciadora reproduce o pausa.",
      },
    ],
  },
];
