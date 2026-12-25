import type { ArticleText } from "@/lib/learn";

/**
 * "Luật giao bóng pickleball", the Vietnamese edition. Rewritten for Vietnamese readers from the
 * Traditional Chinese original (zh.ts), not translated line by line. Same clips and
 * 3D links; keep backticks and dollar-brace out of the MDX body.
 */
export const SERVE_RULES_VI: ArticleText = {
  title: "Luật giao bóng pickleball mới nhất 2027: vị trí, vạch và lưới",
  description:
    "Luật giao bóng pickleball mới nhất 2027: giao từ dưới lên, chéo góc, qua khỏi bếp. Xem 3D bóng chạm vạch, chạm lưới, và luật mới khi giao mà quên hô điểm.",
  body: `
Luật giao bóng pickleball gói gọn trong bốn điều: **đứng sau vạch cuối sân**, **đánh bóng từ dưới lên**, **đưa bóng vào ô giao bóng chéo góc**, và **bóng phải bay qua khỏi bếp**. Mỗi lượt bạn chỉ có một lần giao, không có quả giao thứ hai. Quả giao chạm lưới mà vẫn rơi đúng ô thì vẫn đánh tiếp, không giao lại.

<Open3D title="Xem bóng giao rơi ở đâu trên sân 3D" text="Chuyển qua lại giữa quả giao tốt, bóng chạm vạch cuối sân, bóng rơi vào bếp, bóng chạm vạch bếp và bóng sai ô, xem mỗi trường hợp được xử thế nào." />

## Đứng ở đâu khi giao bóng

Lúc chạm bóng, ít nhất một chân phải đặt trên mặt đất phía sau vạch cuối sân. Không chân nào được chạm vạch cuối sân hay vào trong sân, và cũng không được đứng ra ngoài phần kéo dài tưởng tượng của vạch biên và vạch giữa. Nói đơn giản, bạn giao từ phía sau vạch cuối sân, trong nửa sân của mình. Giẫm lên vạch cuối sân là lỗi.

Ba người còn lại thì tự do hơn nhiều. Đồng đội của bạn và cả hai người bên đỡ giao bóng có thể đứng bất cứ đâu ở phía sân của mình, trong sân hay ngoài sân đều được.

Giao từ bên phải hay bên trái tùy vào điểm số và lượt của ai. Mỗi khi đội bạn giành quyền giao, người đứng bên phải giao trước. Thắng một điểm thì bạn đổi bên với đồng đội. Thứ tự đầy đủ có trong [cách tính điểm pickleball](/learn/scoring).

## Bóng giao phải rơi vào đâu

Bóng phải giao vào ô giao bóng **chéo góc**, và phải bay qua khỏi bếp của đội kia, tức vùng cấm vô-lê rộng 2.13 m trước lưới. Chạm lưới không sao, miễn là cuối cùng bóng rơi đúng ô giao bóng.

<Loop clip="serve-in" verdict="ok" caption="Giao từ bên phải vào ô giao bóng chéo góc, bóng rơi qua khỏi bếp: giao hợp lệ." />

Chuyện vạch là chỗ nhiều người nhầm nhất. Trong pickleball, bóng chạm vạch là bóng trong, và giao bóng cũng vậy: rơi trúng vạch cuối sân, vạch biên hay vạch giữa đều hợp lệ. Ngoại lệ duy nhất là **vạch bếp**. Vạch bếp được tính là một phần của bếp, nên quả giao rơi trúng vạch bếp coi như rơi vào bếp, và đó là lỗi.

<Compare>
  <Loop clip="serve-baseline" verdict="ok" caption="Trúng vạch cuối sân: hợp lệ." />
  <Loop clip="serve-kitchen-line" verdict="fault" caption="Trúng vạch bếp: lỗi." />
</Compare>

Đây là các điểm rơi hay gặp và cách xử:

| Bóng giao rơi ở đâu | Kết quả |
|---|---|
| Trong ô giao bóng chéo góc | Hợp lệ |
| Trúng vạch cuối sân, vạch biên hoặc vạch giữa | Hợp lệ |
| Chạm lưới rồi rơi vào ô giao bóng chéo góc | Hợp lệ, đánh tiếp |
| Trong bếp, hoặc trúng vạch bếp | Lỗi |
| Vào ô giao bóng thẳng phía trước | Lỗi |
| Ra ngoài sân, hoặc không qua lưới | Lỗi |

<Compare>
  <Loop clip="serve-kitchen" verdict="fault" caption="Quá ngắn, rơi vào bếp: lỗi." />
  <Loop clip="serve-wrong-court" verdict="fault" caption="Giao thẳng phía trước thay vì chéo góc: lỗi." />
</Compare>

## Giao bóng vô-lê và giao bóng thả nảy

Có hai cách giao hợp lệ. **Giao bóng vô-lê** (volley serve) là đánh bóng trên không, không để bóng nảy. **Giao bóng thả nảy** (drop serve) là để bóng nảy trước rồi mới đánh. Trong trận cả hai đều được phép, và mỗi lần giao bạn tự chọn cách nào cũng được.

Giao bóng vô-lê có nhiều quy định hơn. Ngay lúc chạm bóng, phải đồng thời thỏa cả ba điều:

- Vợt chuyển động rõ ràng theo đường vòng cung từ dưới lên
- Điểm cao nhất của đầu vợt rõ ràng không cao hơn cổ tay
- Điểm chạm bóng rõ ràng ở dưới thắt lưng

Từ năm 2026, luật thêm chữ “rõ ràng” (clear, clearly) vào cả ba điều, và bản 2027 vẫn giữ cách viết này. Động tác của bạn phải nhìn qua là thấy hợp lệ. Những cú giao nằm ở vùng mập mờ, trông như sắp thành vung ngang, sẽ dễ bị bắt lỗi hơn trong trận có trọng tài.

Giao bóng thả nảy thì đơn giản hơn nhiều. Chỉ cần buông tay cho bóng tự rơi, không ném xuống và không tung lên, rồi đánh sau khi bóng nảy. Các quy định về hướng vung vợt và độ cao điểm chạm ở trên không áp dụng, nên nhiều người mới thấy giao bóng thả nảy dễ học hơn.

Dù giao kiểu nào, lúc thả bóng bạn cũng không được dùng tay hay vợt làm bóng xoáy. Còn vợt tạo xoáy ngay lúc chạm bóng thì được phép, luật cũng ghi rõ điều này.

## Chạm lưới, một lần giao mỗi lượt và hô điểm

Trước đây quả giao chạm lưới sẽ được giao lại (let), nhưng luật đó đã bỏ từ năm 2021. Giờ quả giao chạm lưới mà rơi đúng ô giao bóng là hợp lệ, và bên đỡ giao bóng phải đánh trả. Chỉ khi rơi sai chỗ hoặc không qua lưới mới là lỗi. Lưu ý là chỉ áp dụng khi bóng chạm vào lưới. Quả giao trúng cột lưới là lỗi.

Mỗi khi đến lượt giao, bạn chỉ có một lần. Không có quả giao thứ hai như tennis. Trước khi giao hãy hô điểm, rồi giao trong vòng 10 giây sau khi hô.

Từ ngày 1/1/2027, phần này có hai thay đổi nhỏ. Một là **quên hô điểm mà đã giao**: nếu có người dừng trận trước khi quả trả giao bóng được đánh thì hô bổ sung điểm rồi giao lại. Quả trả đã được đánh rồi mới dừng thì người dừng trận bị lỗi. Còn không ai dừng thì kết quả pha bóng vẫn giữ nguyên. Hai là **quá 10 giây mới giao**: trong trận có trọng tài, lần đầu sẽ bị nhắc bằng lời chứ không bị tính lỗi ngay như trước.

Giao bóng hỏng không làm bên giao mất điểm. Thay vào đó, quyền giao chuyển sang đồng đội hoặc sang đội kia, chi tiết có trong [cách tính điểm pickleball](/learn/scoring).

## Những lỗi giao bóng người mới hay mắc

### Giẫm lên vạch cuối sân

Rất nhiều người vô thức bước lên khi giao, và mũi chân chạm vạch cuối sân. Bạn thử đứng lùi ra sau một chút ngay từ đầu, để trọng tâm có chỗ dồn về trước.

### Giao quá ngắn, vào bếp hoặc trúng vạch bếp

Người mới thường sợ đánh ra ngoài nên đánh nhẹ tay, và bóng rơi vào bếp. Quả giao sâu, rơi gần vạch cuối sân mới là tốt. Đội kia khó đánh trả mạnh hơn, và bóng cũng cách xa vạch bếp.

### Giao xong lao lên ngay

Quả trả giao bóng phải nảy rồi bạn mới được đánh, nên giao xong hãy đứng lại gần vạch cuối sân, đánh xong cú thứ ba rồi mới tiến lên. Đó là [luật hai lần nảy](/learn/two-bounce-rule).

<Open3D demo="kitchenLine" clip="serve-kitchen-line" title="Tự mình xử bóng" text="Trên sân 3D, chuyển qua lại giữa quả giao tốt, vạch cuối sân, vạch bếp, sai ô, ra ngoài và chạm lưới, rồi dừng đúng lúc bóng chạm đất." />
`,
  faq: [
    {
      q: "Giao bóng pickleball chạm lưới có được giao lại không?",
      a: "Không. Luật giao lại khi chạm lưới đã bỏ từ năm 2021. Quả giao chạm lưới rồi rơi vào ô giao bóng chéo góc là hợp lệ và đánh tiếp. Chỉ khi rơi sai chỗ hoặc không qua lưới mới là lỗi.",
    },
    {
      q: "Giao bóng pickleball chạm vạch có được không?",
      a: "Được, bóng giao rơi trúng vạch cuối sân, vạch biên hay vạch giữa đều là bóng trong. Rơi trúng vạch bếp là lỗi, vì vạch bếp thuộc về bếp và bóng giao phải bay qua khỏi bếp.",
    },
    {
      q: "Pickleball có được giao bóng trên cao (giao tay trên) không?",
      a: "Không. Giao bóng vô-lê phải vung vợt từ dưới lên, đầu vợt không cao hơn cổ tay và điểm chạm bóng ở dưới thắt lưng. Giao bóng thả nảy, tức để bóng nảy rồi mới đánh, thì không bị giới hạn về hướng vung hay độ cao điểm chạm.",
    },
    {
      q: "Pickleball được giao bóng mấy lần?",
      a: "Mỗi lượt một lần, không có quả giao thứ hai. Giao hỏng không mất điểm, quyền giao chuyển sang đồng đội hoặc sang đội kia. Đội giao trước ở mỗi ván chỉ có một người giao trong lượt đầu tiên.",
    },
    {
      q: "Giao bóng pickleball có được đánh xoáy không?",
      a: "Không được tạo xoáy lúc thả bóng, bằng tay hay bằng vợt. Nhưng vợt được tạo xoáy ngay lúc chạm bóng, luật có ghi rõ điều này.",
    },
  ],
};
