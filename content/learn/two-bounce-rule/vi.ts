import type { ArticleText } from "@/lib/learn";

/**
 * "Luật hai lần nảy pickleball", the Vietnamese edition. Rewritten for Vietnamese readers
 * from the Traditional Chinese original (zh.ts), not translated line by line; the facts,
 * clips and 3D links are the same.
 * The body is MDX: Markdown, plus <Loop>, <Compare> and <Open3D> (components/learn).
 * Keep backticks and dollar-brace out of it.
 */
export const TWO_BOUNCE_VI: ArticleText = {
  title: "Luật hai lần nảy pickleball 2027: giải thích bằng hoạt hình 3D",
  description:
    "Luật hai lần nảy pickleball mới nhất 2027: quả giao bóng và quả trả giao bóng đều phải nảy trước khi ai được vô-lê. Xem pha bóng đúng và hai lỗi hay gặp qua 3D.",
  body: `
**Luật hai lần nảy pickleball** (two-bounce rule, hay double-bounce rule) quy định bóng phải nảy mỗi bên một lần rồi mới ai được vô-lê. Bên đỡ giao bóng phải để quả giao bóng nảy rồi mới đánh trả, và bên giao bóng cũng phải để quả trả giao bóng nảy rồi mới đánh cú thứ ba. Sau hai lần nảy đó, cả hai bên đều được vô-lê hoặc để bóng nảy, đánh đơn hay đánh đôi đều như nhau.

Nói cách khác, hai cú đầu tiên của mỗi pha bóng, tức quả giao bóng và quả trả giao bóng, luôn được đánh sau khi bóng nảy. Khi cú thứ ba đã qua lưới, mỗi bên tự chọn chờ bóng nảy hay đánh bóng trên không.

<Open3D title="Xem luật hai lần nảy trên sân 3D" text="Quả giao bóng nảy, quả trả giao bóng nảy, và chỉ sau cú thứ ba mới có cú vô-lê đầu tiên. Bạn có thể dừng, xem chậm hoặc xoay sân sang bất kỳ góc nào." />

## Luật hai lần nảy là gì?

Nếu chỉ nhớ một câu, hãy nhớ: **mỗi bên nảy một lần, rồi mới được vô-lê.** Đoạn dưới đây là cách mở đầu pha bóng chuẩn nhất. Quả giao bóng rơi vào ô giao bóng chéo góc và nảy. Quả trả giao bóng bay về và nảy bên phần sân của bên giao bóng. Chỉ sau cú thứ ba mới có cú vô-lê đầu tiên.

<Loop clip="two-bounce-legal" verdict="ok" caption="Quả giao bóng nảy, quả trả giao bóng nảy, và khi cú thứ ba bay sang, người đỡ giao bóng vô-lê ngay từ sau vạch bếp (vòng xanh)." />

Tách từng cú ra sẽ thấy, thật ra luật chỉ ràng buộc cú thứ hai và cú thứ ba:

| Cú đánh | Ai đánh | Quy định |
|---|---|---|
| 1. Giao bóng | Bên giao bóng | Giao từ dưới lên vào ô giao bóng chéo góc |
| 2. Trả giao bóng | Bên đỡ giao bóng | Phải để bóng nảy trước |
| 3. Cú thứ ba | Bên giao bóng | Phải để bóng nảy trước |
| Từ cú 4 trở đi | Cả hai bên | Vô-lê hay để bóng nảy, tùy bạn |

Hai lần nảy ở đây là **mỗi bên một lần**, không phải hai lần ở cùng một bên. Nếu bóng nảy hai lần bên phần sân của bạn rồi bạn mới đánh, bạn thua pha bóng. Đó là một luật khác, không phải luật hai lần nảy.

## Hai lỗi hai lần nảy hay gặp nhất

Gần như mọi lỗi hai lần nảy đều cùng một nguyên nhân: có người quá vội lao lên. Mỗi bên bị giữ lại đúng một cú, nên lỗi cũng chia làm hai loại. Còn những cách khác để mất pha bóng, xem [các lỗi trong pickleball](/learn/faults).

### Bên đỡ giao bóng: đánh khi quả giao bóng chưa nảy

Nếu người đỡ giao bóng đứng quá sâu vào trong sân, rất dễ theo phản xạ đưa vợt ra chặn bóng. Đánh quả giao bóng khi nó chưa nảy là lỗi của bên đỡ giao bóng, và họ thua pha bóng. Quả giao bóng chạm vào người hoặc vợt của bên đỡ giao bóng trước khi nảy cũng vậy.

<Loop clip="two-bounce-receiver-fault" verdict="fault" caption="Người đỡ giao bóng đứng trong sân và đánh trả khi quả giao bóng chưa nảy (vòng đỏ). Thua pha bóng." />

### Bên giao bóng: vô-lê khi quả trả giao bóng chưa nảy

Đây là lỗi người mới hay mắc nhất. Giao bóng xong, bạn nghĩ mình nên lên lưới, nên lao về phía trước. Quả trả giao bóng bay tới ngay trước mặt và bạn vô-lê luôn theo phản xạ. Nhưng bóng chưa nảy, nên đó là lỗi của bên giao bóng.

<Compare>
  <Loop clip="two-bounce-legal" verdict="ok" caption="Người giao bóng đứng lại gần vạch cuối sân, để quả trả giao bóng nảy rồi mới đánh cú thứ ba." />
  <Loop clip="two-bounce-fault" verdict="fault" caption="Người giao bóng lao lên và vô-lê khi quả trả giao bóng chưa nảy (vòng đỏ)." />
</Compare>

## Vì sao có luật hai lần nảy?

Sân pickleball nhỏ, khoảng trống trước lưới cũng ngắn. Nếu không có luật này, người giao bóng có thể giao xong là chạy thẳng lên lưới và vô-lê bất cứ quả nào bay về. Ai giao bóng sẽ được lợi rất lớn, và phần lớn pha bóng sẽ kết thúc sau hai, ba cú.

Có luật này, bên giao bóng phải đứng lại phía sau chờ quả trả giao bóng nảy, trong khi bên đỡ giao bóng tranh thủ thời gian đó để lên tới vạch bếp. Hai bên được cân bằng lại. Đó cũng là lý do pha bóng pickleball thường kéo dài hơn, và người mới với người chơi lâu năm dễ chơi chung với nhau hơn.

## Chơi thế nào với luật hai lần nảy

### Khi bạn giao bóng: giao xong thì đứng lại phía sau

Giao bóng xong, một thói quen tốt là đứng lại gần vạch cuối sân, để quả trả giao bóng nảy, đánh cú thứ ba, rồi mới từ từ tiến lên. Nhiều người dùng [cú drop thứ ba](/learn/third-shot-drop) (third shot drop) ở đây: một cú đánh nhẹ rơi vào bếp của đối thủ, cho bạn thời gian lên lưới. Đây là một trong những cú đánh đặc trưng nhất của pickleball.

### Khi bạn đỡ giao bóng: trả xong thì tiến lên

Bên đỡ giao bóng phải để quả giao bóng nảy, nhưng khi đã đánh trả rồi thì không còn giới hạn nào nữa. Vì vậy trả giao bóng xong, bạn có thể đi thẳng lên vạch bếp và chờ quả tiếp theo ở lưới. Chỉ cần nhớ là không được vô-lê khi đang đứng trong [bếp](/learn/kitchen-rule), tức vùng cấm vô-lê (NVZ), và giẫm lên vạch bếp cũng tính là đang ở trong bếp.

<Open3D demo="receiverFault" clip="two-bounce-receiver-fault" title="Giờ xem kỹ các lỗi" text="Trên sân 3D, chuyển qua lại giữa pha bóng hợp lệ, lỗi của người đỡ giao bóng và lỗi của người giao bóng. Dừng đúng lúc chạm bóng và nhìn từ mọi góc xem bóng thật sự đã nảy chưa." />
`,
  faq: [
    {
      q: "Luật hai lần nảy có áp dụng khi đánh đơn không?",
      a: "Có. Đánh đơn hay đánh đôi đều vậy: người đỡ giao bóng phải để quả giao bóng nảy rồi mới đánh, và người giao bóng phải để quả trả giao bóng nảy rồi mới đánh. Khi bóng đã nảy mỗi bên một lần, bên nào cũng được vô-lê.",
    },
    {
      q: "Khi nào thì được vô-lê trong pickleball?",
      a: "Khi bóng đã nảy mỗi bên một lần, sau quả giao bóng và sau quả trả giao bóng, cả hai bên đều được vô-lê. Bạn vẫn không được vô-lê khi đứng trong bếp, vùng cấm vô-lê rộng 2.13 m ở mỗi bên lưới, và giẫm lên vạch bếp cũng tính là ở trong bếp.",
    },
    {
      q: "Vi phạm luật hai lần nảy thì bị gì?",
      a: "Đó là lỗi, và bên phạm lỗi thua pha bóng. Nếu bên đỡ giao bóng phạm lỗi, bên giao bóng được một điểm. Nếu bên giao bóng phạm lỗi, theo cách tính điểm khi giao bóng thì đội kia không được điểm, nhưng quyền giao chuyển sang đồng đội của người giao hoặc sang đội kia.",
    },
    {
      q: "Quả giao bóng chưa nảy mà trúng người đỡ giao bóng thì tính sao?",
      a: "Đó là lỗi của bên đỡ giao bóng, và bên giao bóng được một điểm. Quả giao bóng chạm vào người, quần áo hay vợt của bên đỡ giao bóng trước khi nảy cũng tính như đánh bóng khi chưa nảy.",
    },
    {
      q: "Luật hai lần nảy có phải là bóng nảy hai lần ở một bên không?",
      a: "Không. Hai lần nảy là mỗi bên một lần: một lần sau quả giao bóng và một lần sau quả trả giao bóng. Nếu bóng nảy hai lần bên phần sân của bạn rồi bạn mới đánh, bạn thua pha bóng, đó là một luật khác.",
    },
  ],
};
