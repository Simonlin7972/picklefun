import type { ArticleText } from "@/lib/learn";

/** "Thuật ngữ pickleball", the Vietnamese edition of glossary/zh.ts. The terms follow lib/glossary.ts. MDX: no backticks, dollar-brace or curly braces. */
export const GLOSSARY_VI: ArticleText = {
  title: "Thuật ngữ pickleball: dink, kitchen, side out là gì?",
  description:
    "Thuật ngữ pickleball hay nghe trên sân, giải thích dễ hiểu: kitchen là vùng cấm vô-lê, dink là cú đánh nhẹ vào bếp, side out là đổi giao bóng. Kèm hoạt hình 3D.",
  body: `
Thuật ngữ pickleball phần lớn dùng thẳng tiếng Anh. Ba từ hay nghe nhất là **kitchen** (bếp), khu vực trước lưới không được vô-lê, **dink**, cú đánh nhẹ thả bóng vào bếp của đối thủ, và **side out** (đổi giao bóng), tức quyền giao chuyển sang đội kia.

Mới chơi mà nghe người khác nói mấy từ này chắc sẽ hơi ngơ ngác, nhưng những từ hay dùng cũng chỉ khoảng hai mươi mấy từ. Dưới đây chia theo sân, cú đánh, luật và tính điểm. Bạn không cần học thuộc một lượt, nghe từ nào lạ thì quay lại tra là được.

<Open3D title="Đối chiếu tên gọi trên sân 3D" text="Chạm vào từng khu vực trên sân để xem tên tiếng Việt, tiếng Anh và luật liên quan." />

## Sân

| Thuật ngữ | Tiếng Anh | Ý nghĩa |
|---|---|---|
| Bếp, vùng cấm vô-lê | kitchen, non-volley zone (NVZ) | Khu vực 2.13 m ở mỗi bên lưới, đứng trong đó không được vô-lê |
| Vạch bếp | kitchen line, NVZ line | Đường biên của bếp, vạch cũng tính là bếp |
| Vạch cuối sân | baseline | Vạch sau cùng của sân, giao bóng phải đứng sau vạch này |
| Vạch biên | sideline | Hai vạch ở hai bên trái và phải của sân |
| Vạch giữa | centerline | Vạch chia phần sân sau thành ô giao bóng trái và phải |
| Ô giao bóng | service court | Hai ô trái và phải nằm giữa vạch bếp và vạch cuối sân, ô phải còn gọi là ô chẵn, ô trái là ô lẻ |

<Loop clip="court-zones" caption="Lần lượt sáng lên: bếp, ô giao bóng bên phải và bên trái, vạch cuối sân, rồi vạch biên." />

Vì sao gọi là bếp thì thật ra không có lời giải thích chắc chắn, còn trong sách luật chỉ viết là vùng cấm vô-lê. Kích thước từng khu vực có trong bài [kích thước sân pickleball](/learn/court-dimensions).

## Cú đánh

| Thuật ngữ | Tiếng Anh | Ý nghĩa |
|---|---|---|
| Giao bóng | serve | Cú đánh đầu tiên của mỗi pha, đánh từ dưới lên vào ô giao bóng chéo góc |
| Giao bóng thả nảy | drop serve | Buông tay cho bóng tự rơi, nảy lên rồi mới giao |
| Trả giao bóng | return of serve | Cú đánh trả quả giao bóng, bắt buộc phải chờ bóng nảy |
| Vô-lê | volley | Đánh bóng trên không trước khi bóng chạm đất |
| Dink | dink | Cú đánh nhẹ gần lưới, cho bóng rơi vào bếp của đối thủ |
| Drop (thả bóng) | drop | Đánh bóng vòng cung từ giữa sân hoặc cuối sân, cho rơi vào bếp của đối thủ |
| Drive (đánh mạnh) | drive | Cú đánh nhanh và thẳng, thường nhắm về cuối sân đối thủ |
| Lob (bóng bổng) | lob | Đánh bóng cao qua đầu đối thủ, rơi về cuối sân |
| Đập bóng | smash, overhead | Đánh bóng cao từ trên đầu xuống |
| Cú drop thứ ba | third shot drop | Cú thứ ba của bên giao bóng, thả bóng vào bếp để có thời gian lên lưới |

### Dink và drop khác nhau ở đâu

Cả hai đều là bóng nhẹ rơi vào bếp của đối thủ, khác nhau ở chỗ đánh từ đâu. Đánh ngay ở vạch bếp là dink, đánh từ giữa sân hoặc gần vạch cuối sân là drop.

<Compare>
  <Loop clip="stroke-dink" caption="Dink: đứng ở vạch bếp, nhẹ nhàng đưa bóng qua lưới." />
  <Loop clip="stroke-drop" caption="Drop: đánh vòng cung từ cuối sân, bóng rơi vào bếp." />
</Compare>

Mỗi cú đều có bài riêng, bạn xem [cách đánh dink](/learn/dink) và [cú drop thứ ba](/learn/third-shot-drop).

## Luật

| Thuật ngữ | Tiếng Anh | Ý nghĩa |
|---|---|---|
| Luật hai lần nảy | two-bounce rule | Quả giao bóng và quả trả giao bóng đều phải nảy rồi mới được đánh, sau đó mới được vô-lê |
| Lỗi | fault | Sai phạm khiến pha bóng kết thúc ngay |
| Pha bóng | rally | Từ lúc giao bóng đến khi pha bóng kết thúc |
| Bóng trong, bóng ngoài | in, out | Chạm vạch là trong, chỉ trừ quả giao bóng trúng vạch bếp |
| Lỗi quán tính | momentum fault | Vô-lê xong không phanh kịp, bước vào bếp |
| Bóng chết | dead ball | Pha bóng đã kết thúc, chuyện xảy ra sau đó không ảnh hưởng kết quả |
| Đánh lại | replay, let | Pha này không tính, đánh lại từ đầu |

Dễ nhầm nhất ở đây là luật hai lần nảy. Luật này nói bóng nảy **mỗi bên một lần**, không phải nảy hai lần ở cùng một bên, xem [luật hai lần nảy](/learn/two-bounce-rule). Còn cách xử từng loại lỗi thì có trong [các lỗi trong pickleball](/learn/faults).

## Tính điểm

| Thuật ngữ | Tiếng Anh | Ý nghĩa |
|---|---|---|
| Tính điểm khi giao bóng | side-out scoring | Chỉ bên giao bóng thắng mới được điểm |
| Tính điểm mỗi pha | rally scoring | Bên thắng pha bóng nào cũng được điểm |
| Người giao bóng số 1, số 2 | first server, second server | Hai người trong một đội đánh đôi thay nhau giao bóng |
| Đổi giao bóng | side out | Quyền giao chuyển sang đội kia |
| Điểm kết thúc ván | game point | Thắng thêm một pha là thắng ván |

<Loop clip="score-side-out" caption="Side out: bên giao bóng thua và không còn người giao tiếp theo, quyền giao sang đội kia." />

Khi nghe ai đó hô “4-2-1”, ba con số lần lượt là điểm bên giao bóng, điểm bên đỡ giao bóng, và người giao bóng số mấy. Giải thích đầy đủ có trong [cách tính điểm pickleball](/learn/scoring).

## Tiếng lóng hay nghe trên sân

Những từ này không có trong sách luật, nhưng ra sân là nghe rất nhiều:

- **open play**: người có mặt tại sân thay nhau ghép cặp để chơi, không cần tự hẹn đủ bốn người. Ở Việt Nam hay gọi là đánh social hoặc xé vé.
- **paddle tap**: đánh xong, bốn người lên lưới chạm nhẹ vợt để cảm ơn nhau.
- **pickled**: thua cả ván mà không được điểm nào, mong là đừng ai gặp phải.
- **banger**: người thích cú nào cũng đánh thật mạnh.
- **stacking**: một cách xếp vị trí khi đánh đôi, để mỗi người luôn được đứng ở bên mình đánh tốt nhất.
- **ATP**: viết tắt của around the post, bóng đi vòng phía ngoài cột lưới chứ không qua phía trên lưới. Cú này hợp lệ.
- **Erne**: đứng bên ngoài bếp, sát lưới, để vô-lê. Nhìn rất giống phạm lỗi, nhưng miễn là chân không chạm bếp thì hợp lệ.

Nếu muốn một bản in mang ra sân, bạn xem [bảng tra nhanh luật và thuật ngữ](/rules).

<Open3D chapter="strokes" demo="dink" clip="stroke-dink" title="Xem từng cú đánh trông thế nào" text="Trên sân 3D, chuyển qua lại giữa dink, drive, drop, lob và smash để xem động tác và đường bóng." />
`,
  faq: [
    {
      q: "Kitchen trong pickleball là gì?",
      a: "Kitchen là bếp, tên chính thức là vùng cấm vô-lê (non-volley zone), tức khu vực 2.13 m ở mỗi bên lưới. Đứng trong đó thì không được đánh bóng trước khi bóng nảy.",
    },
    {
      q: "Dink là gì?",
      a: "Dink là cú đánh nhẹ ở gần lưới, cho bóng vừa qua lưới rồi rơi vào bếp của đối thủ, khiến họ không đập ngay được.",
    },
    {
      q: "Side out là gì?",
      a: "Side out là đổi giao bóng, tức quyền giao chuyển sang đội kia. Khi đánh đôi, thường phải cả hai người giao đều thua một pha thì mới đổi giao bóng.",
    },
    {
      q: "NVZ trong pickleball là gì?",
      a: "NVZ là viết tắt của non-volley zone, nghĩa là vùng cấm vô-lê, cũng chính là bếp.",
    },
    {
      q: "Drop và dink khác nhau thế nào?",
      a: "Cả hai đều là bóng nhẹ rơi vào bếp của đối thủ. Dink đánh khi đứng gần vạch bếp, còn drop đánh từ giữa sân hoặc gần vạch cuối sân, bóng bay xa hơn và vòng cung lớn hơn.",
    },
  ],
};
