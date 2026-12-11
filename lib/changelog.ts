import type { Bilingual } from "./zones";

/**
 * A picture of one of the day's biggest changes: a 1280 × 800 screenshot saved as an 800 × 500
 * WebP of 100 KB at most, in public/changelog/. A scene or the court says it in every language, so
 * those are the best; a shot of the interface is taken in Traditional Chinese.
 */
export type ChangelogShot = {
  /** The file's path under public/, such as /changelog/2026-12-11-switcher.webp. */
  src: string;
  /** What the picture shows, in a line: it is the caption under it, and what a screen reader says. */
  caption: Bilingual;
};

/** One day's updates, as a visitor would want to hear about them. */
export type ChangelogDay = {
  /** YYYY-MM-DD */
  date: string;
  /** One or two pictures of the changes worth seeing; most days have none. */
  shots?: ChangelogShot[];
  items: Bilingual[];
};

/**
 * What changed, newest day first, shown in the more menu's "What's new" popup.
 * Written for visitors, not developers: when a commit changes something they can see or use, add a line here.
 */
export const CHANGELOG: ChangelogDay[] = [
  {
    date: "2026-12-11",
    shots: [
      {
        src: "/changelog/2026-12-11-switcher.webp",
        caption: {
          zh: "點左上角的 PickleFun，在 3D 教學、計分器和手指匹克之間切換",
          en: "Tap PickleFun at the top left to switch between the 3D lessons, the scoreboard and Finger Pickle",
          ja: "左上の PickleFun から、3Dレッスン、スコアボード、フィンガーピックルを切り替え",
          vi: "Nhấn PickleFun ở góc trên bên trái để chuyển giữa bài học 3D, bảng điểm và Finger Pickle",
          es: "Toca PickleFun arriba a la izquierda para cambiar entre las lecciones 3D, el marcador y Finger Pickle",
        },
      },
      {
        src: "/changelog/2026-12-11-doubles.webp",
        caption: {
          zh: "手指匹克雙打：球往誰去，誰腳下就亮圈，換他揮拍",
          en: "Finger Pickle doubles: whoever the ball heads for lights up and swings",
          ja: "フィンガーピックルのダブルス：ボールが向かう選手の足元が光り、その選手が打つ",
          vi: "Finger Pickle chế độ đôi: bóng đến ai thì người đó sáng vòng dưới chân và vung vợt",
          es: "Dobles de Finger Pickle: a quien vaya la pelota se le ilumina el suelo y golpea",
        },
      },
    ],
    items: [
      {
        zh: "手指匹克新增「關卡挑戰」五關：發球 10 球、雙彈跳、第三球吊小球、Dink 對決、廚房線守備。照真正的規則判發錯區、雙彈跳和廚房犯規，每關最多三顆星，打完可以直接到 3D 教學看那條規則。",
        en: "Finger Pickle has five Challenges: Serve 10, Double bounce, Third-shot drop, Dink duel and Kitchen-line wall. They call the real rules (wrong service court, double bounce, kitchen volleys), give up to three stars each, and link straight to the rule in the 3D lessons when you finish.",
        ja: "フィンガーピックルに5つのチャレンジが加わりました。サーブ10本、ツーバウンドルール、サードショットドロップ、ディンク対決、キッチンライン守備です。サービスコート違い、ツーバウンド、キッチン内ボレーを本物のルールで判定し、各ステージ最大3つ星。終わったらそのルールの3Dレッスンへすぐ移れます。",
        vi: "Finger Pickle có thêm năm Thử thách: Giao 10 quả, Luật hai lần nảy, Cú thứ ba thả bóng, Đấu dink và Giữ vạch bếp. Trò chơi bắt lỗi theo luật thật (giao sai ô, hai lần nảy, vô lê trong bếp), mỗi màn tối đa ba sao, và chơi xong có thể mở ngay luật đó trong bài học 3D.",
        es: "Finger Pickle estrena cinco Desafíos: 10 saques, Doble bote, Dejada de tercer golpe, Duelo de dinks y Muro en la cocina. Se pitan las reglas de verdad (saque al cuadro equivocado, doble bote, volea en la cocina), cada uno da hasta tres estrellas y al terminar te lleva directo a esa regla en las lecciones 3D.",
      },
      {
        zh: "手指匹克首頁改成兩個入口：「關卡挑戰」和「練習模式」，單打雙打和難度改在按「練習模式」後選；設定裡的場地排成一排，可以左右滑。在首頁的球場上用手指滑一滑，會畫出揮拍的軌跡。",
        en: "Finger Pickle's start screen has two ways in, Challenges and Practice; singles or doubles and the difficulty are picked after you tap Practice. The courts in Settings sit in one row you can swipe sideways. Draw on the court on the start screen and your finger leaves a swing trail.",
        ja: "フィンガーピックルのスタート画面は「チャレンジ」と「練習モード」の2つの入口になりました。シングルス・ダブルスと難易度は「練習モード」を押してから選びます。設定のコートは1列に並び、横にスワイプできます。スタート画面のコートを指でなぞると、スイングの軌跡が描かれます。",
        vi: "Màn hình đầu của Finger Pickle có hai lối vào: Thử thách và Luyện tập; chọn đánh đơn hay đôi và độ khó sau khi nhấn Luyện tập. Các sân trong Cài đặt nằm trên một hàng, vuốt ngang để xem. Vẽ ngón tay trên sân ở màn hình đầu sẽ để lại vệt vung vợt.",
        es: "La pantalla de inicio de Finger Pickle tiene dos entradas, Desafíos y Práctica; individuales o dobles y la dificultad se eligen después de tocar Práctica. Las pistas de los Ajustes van en una sola fila que se desliza de lado. Dibuja sobre la pista en la pantalla de inicio y tu dedo deja la estela del golpe.",
      },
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
      {
        zh: "計分器的輪流打多了「交流」：每場換人搭檔，打最少的人先上，最多可以同時開 4 面場，每面場各自記分。原本的「贏的留下」也還在。",
        en: "Taking turns on the scoreboard has a new mixer: partners change every game, whoever has played least goes on next, and up to 4 courts can run at once, each scored on its own. Winners-stay is still there too.",
        ja: "スコアボードの交代制に「交流」が加わりました。毎試合ペアが入れ替わり、試合数の少ない人から先に入ります。最大4面を同時に回せて、コートごとにスコアをつけられます。これまでの「勝ち残り」も使えます。",
        vi: "Chế độ thay phiên trên bảng điểm có thêm kiểu giao lưu: mỗi trận đổi người đánh cặp, ai chơi ít nhất được vào trước, và có thể chạy tối đa 4 sân cùng lúc, mỗi sân tính điểm riêng. Kiểu thắng ở lại vẫn còn.",
        es: "Los turnos del marcador tienen un nuevo modo mixto: la pareja cambia en cada partido, entra primero quien menos ha jugado y se pueden llevar hasta 4 pistas a la vez, cada una con su propio marcador. El modo «el que gana se queda» sigue disponible.",
      },
      {
        zh: "輪流打可以幫每個人標程度（新手、中等、強），排場時會盡量讓程度接近的人同場、兩隊實力平均。常打的球友會記在手機裡，下次直接點名字加進來。",
        en: "When taking turns, you can tag each player as new, middle or strong, and games are drawn so players of a similar level meet and the two sides are even. Regular partners are saved on your phone, so next time you just tap their names.",
        ja: "交代制では、一人ひとりにレベル（初心者・中級・上級）をつけられます。レベルの近い人同士が同じコートになり、両チームの実力がそろうように組み合わせます。よく一緒に打つ仲間はスマホに保存され、次回は名前をタップするだけで追加できます。",
        vi: "Khi thay phiên, bạn có thể gắn trình độ cho từng người (mới chơi, trung bình, mạnh), và các trận được xếp để người cùng trình độ gặp nhau, hai đội cân sức. Những người hay chơi cùng được lưu trên điện thoại, lần sau chỉ cần chạm vào tên.",
        es: "En los turnos puedes marcar el nivel de cada jugador (principiante, medio o fuerte), y los partidos se arman para que se enfrenten jugadores de nivel parecido y los dos equipos queden igualados. Tus compañeros habituales se guardan en el móvil, así que la próxima vez basta con tocar su nombre.",
      },
      {
        zh: "手指匹克有英文、日文、越南文和西班牙文了，分享的成績卡也跟著換語言；會用你在網站上選的語言打開。",
        en: "Finger Pickle now speaks English, Japanese, Vietnamese and Spanish, score card included, and opens in the language you picked on the site.",
        ja: "フィンガーピックルが英語、日本語、ベトナム語、スペイン語に対応しました。シェアするスコアカードも同じ言語になり、サイトで選んだ言語で開きます。",
        vi: "Finger Pickle giờ có tiếng Anh, tiếng Nhật, tiếng Việt và tiếng Tây Ban Nha, cả thẻ kết quả cũng đổi theo, và mở bằng ngôn ngữ bạn đã chọn trên trang.",
        es: "Finger Pickle ya está en inglés, japonés, vietnamita y español, también la tarjeta de resultados, y se abre en el idioma que elegiste en la web.",
      },
      {
        zh: "手機橫拿時，左上角也能切換服務。",
        en: "With your phone held sideways, the service switcher stays in the top-left corner too.",
        ja: "スマホを横向きにしても、左上からサービスを切り替えられます。",
        vi: "Khi cầm điện thoại nằm ngang, bạn vẫn chuyển dịch vụ được ở góc trên bên trái.",
        es: "Con el móvil en horizontal, el selector de servicios también se queda en la esquina superior izquierda.",
      },
      {
        zh: "計分器右上角多了「⋯」選單：看每位球友的戰績、最近的比賽、常打的球友、備份資料、報分語音、加到主畫面，還有 3D 計分教學。輪流打的每一晚打完也會留下紀錄，算進戰績。",
        en: "The scoreboard has a ⋯ menu at the top right: each player's record, recent matches, regular players, backup, spoken score calls, add to home screen, and the 3D scoring lesson. Every rotation night is kept when it ends and counts toward the records.",
        ja: "スコアボードの右上に「⋯」メニューができました：プレーヤーごとの戦績、最近の試合、いつものメンバー、バックアップ、スコアの読み上げ、ホーム画面に追加、3Dのスコアレッスン。ローテーションの夜も終わると記録に残り、戦績に数えられます。",
        vi: "Bảng điểm có menu ⋯ ở góc trên bên phải: thành tích từng người, các trận gần đây, bạn chơi quen, sao lưu, đọc điểm bằng giọng nói, thêm vào màn hình chính và bài học tính điểm 3D. Mỗi buổi chơi xoay vòng cũng được lưu lại khi kết thúc và tính vào thành tích.",
        es: "El marcador tiene un menú ⋯ arriba a la derecha: el historial de cada jugador, los partidos recientes, los jugadores habituales, copia de seguridad, el marcador en voz alta, añadir a la pantalla de inicio y la lección de puntuación en 3D. Cada noche de rotación se guarda al terminar y cuenta para el historial.",
      },
      {
        zh: "比賽結果、今晚的輪流打排名和整季戰績，都可以做成一張圖分享出去。",
        en: "Share a finished match, tonight's rotation table or the season's records as a picture.",
        ja: "試合の結果、今夜のローテーションの順位、シーズンの戦績を、1枚の画像にしてシェアできます。",
        vi: "Có thể chia sẻ kết quả trận đấu, bảng xếp hạng buổi chơi xoay vòng tối nay hoặc thành tích cả mùa dưới dạng một bức ảnh.",
        es: "Comparte un partido terminado, la tabla de la rotación de esta noche o el historial de la temporada como una imagen.",
      },
      {
        zh: "計分器的資料可以備份成檔案，換手機時再加回來，不會重複也不會弄丟。",
        en: "Back up the scoreboard's data to a file and add it back on a new phone, with nothing lost or doubled.",
        ja: "スコアボードのデータをファイルにバックアップし、機種変更のときに戻せます。重複も消失もありません。",
        vi: "Sao lưu dữ liệu bảng điểm thành tệp và thêm lại khi đổi điện thoại, không bị mất hay trùng lặp.",
        es: "Haz una copia de seguridad de los datos del marcador en un archivo y recupérala en otro móvil, sin perder ni duplicar nada.",
      },
      {
        zh: "手機上的彈窗都改從下方滑出，按鈕排在底部、一樣寬，拇指好按；關掉時也有收起動畫。",
        en: "On phones, every popup now slides up from the bottom with equal-width buttons at its foot, where the thumb is, and slides away when it closes.",
        ja: "スマホではポップアップがすべて下から出るようになり、ボタンは下に同じ幅で並んで親指で押しやすくなりました。閉じるときもアニメーションします。",
        vi: "Trên điện thoại, mọi cửa sổ bật lên giờ trượt lên từ phía dưới, các nút nằm ở đáy và rộng bằng nhau để ngón cái dễ bấm, và trượt xuống khi đóng.",
        es: "En el móvil, todas las ventanas emergentes salen desde abajo, con botones del mismo ancho al pie, donde llega el pulgar, y se recogen al cerrarse.",
      },
      {
        zh: "手指匹克的雙打改成你一個人打兩個：球往誰去，誰腳下就亮圈、換他揮拍，鏡頭也會稍微轉過去。玩法提示在每種語言都完整顯示，不會被切掉。",
        en: "In Finger Pickle doubles you now play both players on your side: whoever the ball heads for gets a glowing ring at their feet and swings, and the view turns their way a little. The tips on the start screen now show in full in every language.",
        ja: "フィンガーピックルのダブルスは、自分側の2人をどちらもあなたが操作するようになりました。ボールが向かう選手の足元が光り、その選手が打ちます。カメラも少しそちらを向きます。スタート画面のヒントは、どの言語でも最後まで表示されます。",
        vi: "Ở chế độ đôi của Finger Pickle, giờ bạn điều khiển cả hai người bên mình: bóng đến ai thì người đó sáng vòng dưới chân và vung vợt, góc nhìn cũng xoay nhẹ về phía đó. Mẹo trên màn hình bắt đầu giờ hiện đầy đủ ở mọi ngôn ngữ.",
        es: "En los dobles de Finger Pickle ahora controlas a los dos jugadores de tu lado: a quien vaya la pelota se le ilumina un anillo a los pies y golpea, y la cámara gira un poco hacia él. Los consejos de la pantalla de inicio se ven completos en todos los idiomas.",
      },
      {
        zh: "更新日誌有圖了：重點改動會附一張截圖，一眼看出改了什麼。",
        en: "What's new has pictures now: the biggest changes come with a screenshot, so you can see what changed at a glance.",
        ja: "更新履歴に画像が付きました。大きな変更にはスクリーンショットが付くので、何が変わったかがひと目でわかります。",
        vi: "Mục Có gì mới giờ có hình: những thay đổi lớn đi kèm ảnh chụp màn hình để bạn thấy ngay điều gì đã thay đổi.",
        es: "Las novedades ahora tienen imágenes: los cambios más importantes vienen con una captura, para ver de un vistazo qué ha cambiado.",
      },
      {
        zh: "手機上一次只出現一張面板：打開選單或彈窗時，下面的課程面板先收下去，關掉後再回到原本的位置；從選單打開的頁面關掉後會回到選單。面板打開時整個畫面一起變暗，連上方的按鈕也是，只有面板留在最上面，字看得更清楚。",
        en: "Phones show one panel at a time: opening a menu or a popup tucks the lesson panel away, and closing it brings the panel back just as it was. Anything opened from a menu returns you to that menu. While a panel is open the whole screen dims behind it, the buttons at the top included, so only the panel stands out.",
        ja: "スマホではパネルが一度に一枚だけ表示されます。メニューやポップアップを開くとレッスンのパネルが下にしまわれ、閉じると元の状態で戻ります。メニューから開いた画面を閉じるとメニューに戻ります。パネルを開くと、上のボタンも含めて画面全体が暗くなり、パネルだけが浮かび上がって読みやすくなります。",
        vi: "Trên điện thoại, mỗi lần chỉ hiện một bảng: khi mở menu hay cửa sổ, bảng bài học sẽ thu xuống, đóng lại thì bảng trở về đúng như cũ. Những gì mở từ menu sẽ đưa bạn quay lại menu đó khi đóng. Khi bảng mở, toàn bộ màn hình phía sau tối lại, kể cả các nút ở trên cùng, để chỉ bảng nổi bật và dễ đọc.",
        es: "En el móvil se ve un solo panel a la vez: al abrir un menú o una ventana, el panel de la lección se esconde abajo y vuelve tal como estaba al cerrarla. Lo que abres desde un menú te devuelve a ese menú al cerrarlo. Con un panel abierto, toda la pantalla se oscurece detrás, también los botones de arriba, para que solo destaque el panel.",
      },
      {
        zh: "左上角的選單多了「學匹克球」文章，文章頁左上角也能切換回 3D 教學、計分器和手指匹克；規則術語速查移到文章列表最下面。",
        en: "The switcher in the top-left corner now includes the articles, and the article pages have the same switcher to get back to the 3D lessons, the scoreboard and Finger Pickle. Rules and terms moved to the bottom of the article list.",
        ja: "左上のメニューに記事が加わり、記事のページからも左上で3Dレッスン、スコアボード、フィンガーピックルに切り替えられます。「ルールと用語」は記事一覧のいちばん下に移りました。",
        vi: "Menu ở góc trên bên trái giờ có thêm các bài viết, và trang bài viết cũng có menu này để quay lại bài học 3D, bảng điểm và Finger Pickle. Mục Luật và thuật ngữ được chuyển xuống cuối danh sách bài viết.",
        es: "El selector de la esquina superior izquierda ahora incluye los artículos, y las páginas de artículos tienen el mismo selector para volver a las lecciones en 3D, el marcador y Finger Pickle. Reglas y términos pasa al final de la lista de artículos.",
      },
      {
        zh: "計分器的「開始比賽」和「開始輪流」按鈕固定在畫面底部，名單再長也不用捲到最下面才按得到。",
        en: "The scoreboard's Start match and Start rotation buttons stay at the bottom of the screen, so a long list of players never pushes them out of reach.",
        ja: "スコアボードの「試合開始」と「ローテーション開始」のボタンが画面下に固定され、名簿が長くてもスクロールせずに押せます。",
        vi: "Nút Bắt đầu trận và Bắt đầu xoay vòng của bảng điểm giờ luôn nằm ở cuối màn hình, danh sách người chơi dài đến đâu cũng không phải cuộn xuống mới bấm được.",
        es: "Los botones Empezar partido y Empezar rotación del marcador se quedan en la parte inferior de la pantalla, así que una lista larga de jugadores nunca los deja fuera de alcance.",
      },
      {
        zh: "可以請作者喝杯咖啡了：從「⋯」選單、看完全部課程後，或計分器的比賽結果打開，用台幣、日圓或美元刷卡；繁中頁面也能用街口支付，簡中頁面能用微信支付。",
        en: "You can now buy the maker a coffee: from the ⋯ menu, after finishing every lesson, or from a scoreboard result. Pay by card in NT$, yen or US$; Traditional Chinese pages also take JKoPay, and Simplified Chinese pages WeChat Pay.",
        ja: "作者にコーヒーをおごれるようになりました。「⋯」メニュー、全レッスン修了後、スコアボードの試合結果から開き、台湾ドル・円・米ドルのカードで支払えます。繁体字中国語のページでは JKoPay、簡体字中国語のページでは WeChat Pay も使えます。",
        vi: "Giờ bạn có thể mời tác giả một ly cà phê: từ menu ⋯, sau khi học xong mọi bài, hoặc từ kết quả trận trên bảng điểm. Thanh toán bằng thẻ với Đài tệ, yên hoặc đô la Mỹ; trang tiếng Trung phồn thể còn nhận JKoPay, trang tiếng Trung giản thể nhận WeChat Pay.",
        es: "Ya puedes invitar al autor a un café: desde el menú ⋯, al terminar todas las lecciones o desde el resultado de un partido en el marcador. Paga con tarjeta en NT$, yenes o US$; las páginas en chino tradicional también aceptan JKoPay y las de chino simplificado, WeChat Pay.",
      },
      {
        zh: "把網站連結貼到聊天軟體時，預覽圖會用你的語言寫出頁面名稱：首頁、每篇文章、規則卡、計分器和手指匹克都有自己的圖。",
        en: "When you paste a link into a chat app, its preview picture names the page in your language: the home page, every article, the rules card, the scoreboard and Finger Pickle each have their own.",
        ja: "チャットアプリにリンクを貼ると、プレビュー画像にページ名があなたの言語で入ります。トップ、各記事、ルールカード、スコアボード、フィンガーピックルにそれぞれ専用の画像があります。",
        vi: "Khi bạn dán liên kết vào ứng dụng chat, ảnh xem trước sẽ ghi tên trang bằng ngôn ngữ của bạn: trang chủ, từng bài viết, thẻ luật, bảng điểm và Finger Pickle đều có ảnh riêng.",
        es: "Al pegar un enlace en una app de chat, la imagen de vista previa nombra la página en tu idioma: la portada, cada artículo, la tarjeta de reglas, el marcador y Finger Pickle tienen la suya.",
      },
      {
        zh: "白底的文章和規則卡頁面，左上角的切換選單改成白底配色，看得更清楚；規則卡也能從左上角切換到其他服務。",
        en: "On the white article and rules-card pages, the switcher in the top-left corner now comes in light colours that read clearly, and the rules card can switch to the other services from there too.",
        ja: "白い背景の記事とルールカードのページでは、左上の切り替えメニューが明るい配色になり見やすくなりました。ルールカードからも左上で他のサービスへ切り替えられます。",
        vi: "Trên các trang bài viết và thẻ luật nền trắng, menu chuyển dịch vụ ở góc trên bên trái giờ có màu sáng dễ nhìn, và thẻ luật cũng chuyển sang các dịch vụ khác từ đó được.",
        es: "En las páginas blancas de artículos y de la tarjeta de reglas, el selector de la esquina superior izquierda usa ahora colores claros que se leen mejor, y desde la tarjeta de reglas también puedes cambiar a los otros servicios.",
      },
      {
        zh: "手指匹克的鏡頭會跟著斜球轉過去：接球的人被拉到邊線外時，人和擊球點都留在畫面裡，雙打時也更靠向要擊球的那一位。",
        en: "Finger Pickle's camera now turns after a wide ball: when it pulls the player out past the sideline, they and the point where they hit stay on screen, and in doubles the view leans further toward whoever is about to hit.",
        ja: "フィンガーピックルのカメラが角度のある球を追うようになりました。サイドラインの外へ振られても、選手と打点が画面に残り、ダブルスでは打つ選手のほうへより大きく向きます。",
        vi: "Camera của Finger Pickle giờ xoay theo bóng chéo góc: khi người chơi bị kéo ra ngoài đường biên, cả người và điểm đánh vẫn nằm trong màn hình, và khi đánh đôi, góc nhìn nghiêng nhiều hơn về phía người sắp đánh.",
        es: "La cámara de Finger Pickle ahora gira tras una bola abierta: cuando saca al jugador más allá de la línea lateral, él y el punto de golpe siguen en pantalla, y en dobles la vista se inclina más hacia quien va a golpear.",
      },
      {
        zh: "在 iPhone 的 Safari 或加到主畫面的 App 裡，打開的面板不會再整張被框起來，點到空白處也不會閃灰底。",
        en: "In Safari on iPhone, or the app added to your home screen, an open panel is no longer outlined all round, and tapping its blank space no longer flashes it grey.",
        ja: "iPhone の Safari やホーム画面に追加したアプリで、開いたパネル全体に枠が付いたり、空白をタップして灰色に光ったりしなくなりました。",
        vi: "Trên Safari của iPhone hoặc ứng dụng thêm vào màn hình chính, bảng đang mở không còn bị viền quanh, và chạm vào chỗ trống cũng không còn nháy màu xám.",
        es: "En Safari del iPhone, o en la app añadida a la pantalla de inicio, un panel abierto ya no aparece recuadrado entero ni parpadea en gris al tocar su espacio vacío.",
      },
      {
        zh: "手指匹克的關卡挑戰固定是一對一的單打：練習模式選了雙打，關卡裡也不會多出隊友。",
        en: "Finger Pickle's challenges are always one-on-one singles: picking doubles for practice no longer brings a partner into them.",
        ja: "フィンガーピックルのチャレンジは常に1対1のシングルスです。練習モードでダブルスを選んでも、チャレンジにパートナーは出てきません。",
        vi: "Các thử thách của Finger Pickle luôn là đánh đơn một chọi một: chọn đánh đôi khi luyện tập sẽ không còn mang đồng đội vào thử thách.",
        es: "Los desafíos de Finger Pickle son siempre individuales, uno contra uno: elegir dobles en la práctica ya no mete a un compañero en ellos.",
      },
    ],
  },
  {
    date: "2026-12-10",
    shots: [
      {
        src: "/changelog/2026-12-10-finger.webp",
        caption: {
          zh: "新遊戲「手指匹克」：手指一滑，把球打回去",
          en: "New game, Finger Pickle: swipe to hit the ball back",
          ja: "新しいゲーム「フィンガーピックル」：指でスワイプしてボールを打ち返す",
          vi: "Trò chơi mới Finger Pickle: vuốt ngón tay để đánh bóng trở lại",
          es: "Nuevo juego, Finger Pickle: desliza el dedo para devolver la bola",
        },
      },
      {
        src: "/changelog/2026-12-10-languages.webp",
        caption: {
          zh: "右上角的語言按鈕：繁中、簡中、英、日、越、西六種語言",
          en: "The language button at the top right: six languages to choose from",
          ja: "右上の言語ボタンから、6つの言語を選べます",
          vi: "Nút ngôn ngữ ở góc trên bên phải: chọn một trong sáu ngôn ngữ",
          es: "El botón de idioma, arriba a la derecha: seis idiomas para elegir",
        },
      },
    ],
    items: [
      {
        zh: "新遊戲「手指匹克」：手指一滑把球打回去，滑越長打越深、滑越快打越平。有單打和雙打、簡單到困難三種難度，五個場地都能打，沒網路也能玩。",
        en: "New game, Finger Pickle: swipe to hit the ball back, longer for deeper and faster for flatter. Singles or doubles, three difficulties, all five courts, and it plays offline.",
        ja: "新ゲーム「フィンガーピックル」：指でスワイプしてボールを打ち返します。長くスワイプするほど深く、速くスワイプするほどフラットな球になります。シングルスとダブルス、かんたんからむずかしいまで3段階の難易度があり、5つのコートすべてで遊べて、オフラインでもプレイできます。",
        vi: "Trò chơi mới Finger Pickle: vuốt ngón tay để đánh bóng trở lại, vuốt càng dài bóng càng sâu, vuốt càng nhanh bóng càng thẳng. Có đánh đơn và đánh đôi, ba mức độ từ dễ đến khó, chơi được ở cả năm sân và không cần mạng.",
        es: "Nuevo juego, Finger Pickle: desliza el dedo para devolver la pelota; cuanto más largo, más profunda, y cuanto más rápido, más plana. Individuales o dobles, tres niveles de dificultad de fácil a difícil, las cinco pistas, y funciona sin conexión.",
      },
      {
        zh: "網站有六種語言了：繁體中文、簡體中文、英文、日文、越南文和西班牙文。右上角的語言按鈕可以切換；第一次來會照你的瀏覽器語言打開，網址也帶著語言，分享出去對方看到的是同一種語言。",
        en: "The site now speaks six languages: Traditional and Simplified Chinese, English, Japanese, Vietnamese and Spanish. Switch with the language button at the top right. On your first visit it opens in your browser's language, and the address carries the language, so a shared link opens in the same one.",
        ja: "サイトが6つの言語に対応しました：繁体字中国語、簡体字中国語、英語、日本語、ベトナム語、スペイン語。右上の言語ボタンで切り替えられます。初めて開いたときはブラウザの言語で表示され、URLにも言語が入るので、共有したリンクも同じ言語で開きます。",
        vi: "Trang web giờ có sáu ngôn ngữ: tiếng Trung phồn thể, tiếng Trung giản thể, tiếng Anh, tiếng Nhật, tiếng Việt và tiếng Tây Ban Nha. Đổi ngôn ngữ bằng nút ở góc trên bên phải. Lần đầu vào, trang mở theo ngôn ngữ của trình duyệt, và địa chỉ trang mang theo ngôn ngữ nên liên kết bạn chia sẻ sẽ mở đúng ngôn ngữ đó.",
        es: "El sitio ya está en seis idiomas: chino tradicional y simplificado, inglés, japonés, vietnamita y español. Cámbialo con el botón de idioma, arriba a la derecha. La primera vez se abre en el idioma de tu navegador, y la dirección lleva el idioma, así que un enlace compartido se abre en el mismo.",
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
    shots: [
      {
        src: "/changelog/2026-12-09-practice.webp",
        caption: {
          zh: "第 8 章「練習」：看一球，判斷是好球、失誤還是重發",
          en: "Chapter 8, Practice: watch a rally and call it good, a fault or a replay",
          ja: "第8章「練習」：ラリーを見て、有効、フォルト、やり直しを判定",
          vi: "Chương 8, Luyện tập: xem một pha bóng và phán quyết bóng tốt, lỗi hay đánh lại",
          es: "Capítulo 8, Práctica: mira el punto y decide si es buena, falta o se repite",
        },
      },
    ],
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
    shots: [
      {
        src: "/changelog/2026-12-08-scenes.webp",
        caption: {
          zh: "五個真實地標場景之一：東京鐵塔下的芝公園",
          en: "One of five real landmark locations: Shiba Park, under Tokyo Tower",
          ja: "実在の名所5か所のひとつ：東京タワーのふもとの芝公園",
          vi: "Một trong năm bối cảnh địa danh thật: công viên Shiba dưới chân tháp Tokyo",
          es: "Uno de los cinco lugares emblemáticos reales: el parque Shiba, bajo la Torre de Tokio",
        },
      },
    ],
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
