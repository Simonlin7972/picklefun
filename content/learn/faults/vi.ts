import type { ArticleText } from "@/lib/learn";

/**
 * "Lỗi trong pickleball", the Vietnamese edition. Rewritten for Vietnamese readers from the
 * Traditional Chinese original (zh.ts), with the same clips and 3D links.
 * The body is MDX: keep backticks, dollar-brace and curly braces out of it.
 */
export const FAULTS_VI: ArticleText = {
  title: "Lỗi trong pickleball 2027: chạm vạch, nảy hai lần, trúng người",
  description:
    "Lỗi trong pickleball mới nhất 2027: bóng chạm vạch, ra ngoài, trúng người, nảy hai lần, chạm lưới, và luật mới về ai hô lỗi, hô khi nào. Có hoạt hình 3D.",
  body: `
**Lỗi** trong pickleball là bất kỳ sai phạm nào khiến pha bóng kết thúc, và bên phạm lỗi thua pha bóng đó. Những lỗi trong pickleball hay gặp nhất là đánh bóng ra ngoài, để bóng nảy hai lần bên mình, chạm vào lưới, và để bóng trúng người trước khi nảy. Bóng chạm bất kỳ vạch nào cũng là bóng trong, chỉ trừ một trường hợp: quả giao bóng rơi trúng vạch bếp là lỗi.

<Open3D title="Xem các tình huống hay gặp trên sân 3D" text="Chuyển qua lại giữa bóng chạm vạch, bóng nảy hai lần và bóng ra ngoài mà bạn không nên chạm vào, rồi dừng đúng lúc bóng chạm đất." />

Sau khi có lỗi thì chuyện gì xảy ra còn tùy ai phạm lỗi. Nếu bên đỡ giao bóng phạm lỗi, bên giao bóng được một điểm. Nếu bên giao bóng phạm lỗi, không ai được điểm, và quyền giao chuyển sang đồng đội hoặc sang đội kia (đổi giao bóng). Bài [cách tính điểm pickleball](/learn/scoring) giải thích từng bước.

Phần lớn các lỗi chia làm ba nhóm:

- **Bóng rơi ở đâu:** ra ngoài, hoặc trúng vạch (vẫn là trong).
- **Bóng chạm vào cái gì:** người chơi, lưới, cột lưới, trần nhà.
- **Vi phạm một luật cụ thể:** giao bóng, luật hai lần nảy, vùng bếp.

Hãy bắt đầu với chuyện gây tranh cãi nhiều nhất trên sân: xử bóng chạm vạch.

## Bóng chạm vạch là bóng trong

Trong pickleball, **bóng chạm vạch là bóng trong**. Vạch cuối sân, vạch biên, vạch giữa và vạch bếp đều vậy. Ngoại lệ duy nhất là giao bóng: quả giao phải bay qua khỏi bếp, nên giao trúng vạch bếp là lỗi.

<Loop clip="fault-on-the-line" verdict="ok" caption="Bóng tưởng như sắp ra ngoài, nhưng rơi trúng vạch biên. Bóng trong, đánh tiếp." />

### Ai xử bóng, và xử thế nào

Khi không có trọng tài, **bóng rơi bên nào thì người chơi bên đó xử**. Có vài nguyên tắc:

- Chỉ xử bóng ra ngoài khi bạn thấy rõ có khe hở giữa bóng và vạch. Không chắc thì là bóng trong.
- Khi đánh đôi, nếu một người nói ngoài còn người kia nói trong, bóng tính là trong.
- Hô bóng ngoài ngay lập tức, bằng lời hoặc ra hiệu tay. Không được chờ xem đồng đội có đỡ kịp không rồi mới quyết.
- Người chơi trên sân tự xử bóng trong hay ngoài, đừng dựa vào khán giả để quyết định.

Hô bóng ngoài cũng có giới hạn về thời điểm. Nếu bạn đã đánh trả, bạn phải hô ngoài trước khi đối thủ đánh bóng, hoặc trước khi pha bóng kết thúc. Nếu không, pha bóng tiếp tục. Nếu bạn không đánh trả, chỉ cần hô ngay thì vẫn tính, kể cả khi lời hô vang lên sau khi pha bóng đã kết thúc. Còn nếu thật sự nhìn không rõ và muốn nhờ đối thủ xử giúp, từ năm 2027 bạn phải hỏi trước khi hô điểm cho pha tiếp theo.

## Bóng ra ngoài hoặc không qua lưới

Đây là lỗi đơn giản nhất. Bóng rơi ngoài sân, hoặc trúng lưới rồi rớt lại bên mình, là pha bóng kết thúc. Giao bóng cũng vậy.

<Compare>
  <Loop clip="serve-out" verdict="fault" caption="Bóng giao rơi ra ngoài vạch biên: lỗi." />
  <Loop clip="serve-net" verdict="fault" caption="Bóng giao mắc lưới, không qua được: lỗi." />
</Compare>

## Bóng trúng người thì bạn bị lỗi

Nhiều người nghĩ bóng rõ ràng sắp ra ngoài mà trúng mình thì không tính. Có tính đấy. Nếu bóng chạm vào người, quần áo hoặc bất cứ thứ gì một người chơi đang mặc hay mang theo, người đó bị lỗi, **kể cả khi bóng chưa nảy**. Đứng ngoài sân và bóng rõ ràng đang bay ra ngoài thì cũng vậy. Riêng cây vợt hay chiếc mũ đã rơi xuống phần sân của mình thì khác: bóng trúng vào đó không bị lỗi, pha bóng vẫn tiếp tục.

Vì vậy khi bóng rõ ràng bay dài hoặc chệch ra ngoài, cách khôn ngoan là nghiêng người tránh và để bóng rơi ra ngoài. Pha bóng đó là của bạn.

<Loop clip="fault-let-it-go" verdict="ok" caption="Bóng sắp bay quá vạch cuối sân. Tránh ra, đừng chạm vào, chờ bóng rơi ra ngoài là bạn thắng pha này." />

Ngoại lệ duy nhất là bàn tay cầm vợt. Nếu bóng trúng bàn tay đang cầm vợt, ở bất kỳ chỗ nào từ cổ tay trở xuống, thì tính như vợt chạm bóng, nên miễn là trong một cú đánh bình thường, pha bóng vẫn tiếp tục.

## Nảy hai lần: bóng nảy hai lần bên phần sân của bạn

Khi bóng đã nảy bên phần sân của bạn, bạn phải đánh trả trước khi bóng nảy lần thứ hai. Nảy hai lần là thua pha bóng. Điều này khác với [luật hai lần nảy](/learn/two-bounce-rule), luật nói về việc bóng nảy mỗi bên một lần ở đầu pha bóng, chứ không phải nảy hai lần ở cùng một bên.

<Loop clip="fault-double-bounce" verdict="fault" caption="Đối thủ đánh ngắn, bóng nảy hai lần bên này trước khi người chơi kịp tới. Thua pha bóng." />

## Lỗi chạm lưới, cột lưới và vươn qua lưới

### Chạm lưới khi pha bóng chưa kết thúc

Khi pha bóng vẫn đang diễn ra, người, quần áo hay vợt của bạn chạm vào lưới hoặc cột lưới đều là lỗi. Nhiều người đánh xong thì theo đà chạm vào lưới. Nhưng chừng nào đối thủ còn cơ hội đánh trả, pha bóng chưa kết thúc, và chạm lưới vẫn là lỗi.

### Bóng trúng cột lưới

Nếu cú đánh của bạn trúng cột lưới trước khi chạm đất, đó là lỗi của bạn: cột lưới nằm ngoài sân, nên tính như bóng ra ngoài, không phải một phần của lưới. Nhưng cần phân biệt với một trường hợp khác: nếu bóng đã qua lưới, nảy trong sân đối thủ, rồi mới trúng cột lưới vì xoáy hoặc vì gió, thì tính là đối thủ không đỡ được, và bạn thắng pha bóng.

### Vung vợt qua phía trên lưới

Bình thường bạn phải chờ bóng qua lưới sang phía mình rồi mới đánh. Nhưng nếu bạn chạm bóng ở phía sân mình, động tác vung theo có thể đưa vợt qua phía trên lưới, miễn là không chạm vào lưới. Ngoài ra, nếu bóng nảy bên sân bạn rồi vì xoáy hoặc vì gió mà bật ngược về bên kia, bạn được vươn qua lưới để đánh, và luật 2027 ghi rõ lúc này đối thủ không được cản bạn.

### Bóng đi vòng qua cột lưới là bóng hợp lệ

Bóng không nhất thiết phải bay qua phía trên lưới. Cú đánh đi vòng phía ngoài cột lưới và rơi vào sân đối thủ là hợp lệ, và không cần cao hơn lưới.

## Chạm bóng hai lần: chạm bóng hai lần trong một cú vung

Luật ghi rõ, **một người chạm bóng nhiều hơn một lần trong một cú vung liên tục, cùng một hướng** là hợp lệ. Nhưng nếu cú vung bị ngắt quãng, đổi hướng, hoặc cả hai đồng đội cùng chạm bóng, đó là lỗi.

## Bóng trúng trần nhà hoặc vật khác

Khi chơi trong nhà, nếu cú đánh của bạn trúng trần nhà, đèn hoặc bất kỳ vật cố định nào trước khi rơi vào sân đối thủ, người đánh cú đó bị lỗi.

## Lỗi do vi phạm một luật cụ thể

Ngoài những lỗi trên, có ba luật khiến người mới bị lỗi nhiều hơn cả. Mỗi luật có một bài hướng dẫn riêng:

| Luật | Lỗi hay gặp | Đọc thêm |
|---|---|---|
| Giao bóng | Giẫm lên vạch cuối sân, giao vào bếp hoặc trúng vạch bếp, giao sai ô | [Luật giao bóng](/learn/serve-rules) |
| Luật hai lần nảy | Đánh quả giao bóng hoặc quả trả giao bóng khi chưa nảy | [Luật hai lần nảy](/learn/two-bounce-rule) |
| Vùng bếp | Vô-lê khi chân ở trong bếp, hoặc quán tính đẩy bạn vào bếp sau cú vô-lê | [Luật vùng bếp](/learn/kitchen-rule) |

Bếp, hay vùng cấm vô-lê (NVZ), là khu vực rộng 2.13 m tính từ lưới ở mỗi bên.

<Compare>
  <Loop clip="two-bounce-fault" verdict="fault" caption="Luật hai lần nảy: vô-lê khi quả trả giao bóng chưa nảy." />
  <Loop clip="kitchen-momentum" verdict="fault" caption="Vùng bếp: vô-lê xong bị quán tính đẩy vào bếp." />
</Compare>

## Ai hô lỗi, và hô khi nào

Trận đấu bình thường không có trọng tài, nên lỗi là do người chơi tự hô. Đây cũng là phần luật 2027 thay đổi khá nhiều:

- **Lỗi của bạn hoặc đồng đội**: bắt buộc phải tự hô. Luật cũ viết là “nên”, từ 2027 đổi thành “phải”.
- **Đối thủ giẫm vạch bếp khi vô-lê, hoặc giẫm vạch khi giao bóng**: khi không có trọng tài, bạn được hô.
- **Thời hạn**: chậm nhất là **trước khi bắt đầu hô điểm cho pha tiếp theo**. Đã bắt đầu hô điểm thì kết quả pha trước không đổi được nữa.

Nếu hai đội không thống nhất về lỗi ở vùng bếp hoặc lỗi giẫm vạch khi giao bóng, luật quy định **đánh lại pha đó**. Nếu hai người cùng đội không thống nhất với nhau thì xử theo hướng có lợi cho đối thủ. Với các lỗi khác, bạn có thể nhắc sau khi pha bóng kết thúc, nhưng người bị cho là phạm lỗi mới là người quyết định cuối cùng. Dù sao phần lớn mọi người ra sân là để vui.

<Open3D demo="double" clip="fault-double-bounce" title="Giờ bạn tự xử bóng" text="Dừng và xem chậm trên sân 3D, nhìn từ mọi góc xem bóng có chạm vạch không và đã nảy mấy lần ở một bên." />
`,
  faq: [
    {
      q: "Bóng chạm vạch trong pickleball là trong hay ngoài?",
      a: "Bóng chạm bất kỳ vạch nào cũng là bóng trong, gồm vạch cuối sân, vạch biên, vạch giữa và vạch bếp. Ngoại lệ duy nhất là giao bóng: quả giao rơi trúng vạch bếp là lỗi.",
    },
    {
      q: "Bóng trúng người trong pickleball thì tính sao?",
      a: "Nếu bóng chạm vào người, quần áo hoặc thứ gì bạn đang mặc hay mang theo, bạn bị lỗi và thua pha bóng, kể cả khi bóng chưa nảy. Kể cả khi bạn đứng ngoài sân và bóng đang bay ra ngoài, nên hãy để bóng ngoài rơi xuống thay vì chạm vào nó.",
    },
    {
      q: "Bóng trúng tay cầm vợt có bị lỗi không?",
      a: "Không. Bóng trúng bàn tay đang cầm vợt, ở chỗ nào từ cổ tay trở xuống, được tính như vợt chạm bóng. Miễn là trong một cú đánh bình thường thì pha bóng tiếp tục.",
    },
    {
      q: "Không nhìn rõ bóng trong hay ngoài thì xử thế nào?",
      a: "Xử là bóng trong. Bạn chỉ được xử bóng ngoài khi thấy rõ khe hở giữa bóng và vạch. Khi đánh đôi, nếu bạn và đồng đội xử khác nhau, bóng tính là trong.",
    },
    {
      q: "Vợt vươn qua lưới trong pickleball có bị lỗi không?",
      a: "Không, nếu bạn chạm bóng ở phía sân mình thì động tác vung theo có thể đưa vợt qua phía trên lưới, miễn là không chạm lưới. Điều không được làm là vươn sang phía bên kia để đánh bóng khi bóng chưa qua lưới.",
    },
  ],
};
