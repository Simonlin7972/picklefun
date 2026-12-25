import type { ArticleText } from "@/lib/learn";

/**
 * "Cách tính điểm pickleball", the Vietnamese edition. Rewritten for Vietnamese readers
 * from the Traditional Chinese original (zh.ts), not translated line by line. MDX: no
 * backticks, dollar-brace or curly braces (see two-bounce-rule/zh.ts).
 */
export const SCORING_VI: ArticleText = {
  title: "Cách tính điểm pickleball 2027: hô điểm 4-2-1 và 0-0-2 là gì",
  description:
    "Cách tính điểm pickleball mới nhất 2027: chỉ bên giao bóng được điểm, ván đến 11, cách biệt 2, hô 4-2-1 là gì, và luật mới khi quên hô điểm. Có hoạt hình 3D.",
  body: `
Cách tính điểm pickleball phổ biến nhất là **tính điểm khi giao bóng** (side-out scoring): **chỉ đội đang giao bóng mới ghi được điểm**, và một ván thường đánh **đến 11 điểm, phải cách biệt 2 điểm**. Khi đánh đôi, trước mỗi lần giao, người giao bóng hô **ba con số**, ví dụ 4-2-1: điểm của bên giao bóng, điểm của bên đỡ giao bóng, và đang là người giao bóng số 1 hay số 2.

Lần đầu ra sân nghe ai đó hô “4-2-1” mà không hiểu gì thì bạn không phải người duy nhất. Chỉ cần biết mỗi con số nghĩa là gì và quyền giao bóng xoay vòng ra sao, việc tính điểm sẽ đơn giản hơn bạn nghĩ nhiều.

<Open3D title="Xem một trận đấu mô phỏng trên sân 3D" text="Sau mỗi pha bóng, bảng điểm và vị trí người chơi đều cập nhật theo, để bạn thấy điểm số, người giao bóng và việc đổi bên đi cùng nhau thế nào." />

## Cách hô điểm khi đánh đôi

Thứ tự ba con số không bao giờ thay đổi:

| Vị trí | Ý nghĩa | Trong “4-2-1” |
|---|---|---|
| Số thứ nhất | Điểm của bên giao bóng | Bên giao bóng có 4 điểm |
| Số thứ hai | Điểm của bên đỡ giao bóng | Bên đỡ giao bóng có 2 điểm |
| Số thứ ba | Người giao bóng số mấy của bên giao bóng | Người giao bóng số 1 đang giao |

Vậy “4-2-1” nghĩa là đội đang giao có 4 điểm, đội kia có 2 điểm, và người giao bóng số 1 của đội giao đang cầm bóng. Điểm của bên giao bóng **luôn được hô trước**, nên khi quyền giao chuyển sang đội kia, hai số đầu sẽ đảo chỗ. Tỉ số 4-2 sẽ thành 2-4 khi đội kia giao.

Hô điểm là việc của người giao bóng. Hô to trước mỗi lần giao, rồi giao bóng trong vòng 10 giây sau khi hô. Quy định cho chính cú giao thì xem ở [luật giao bóng](/learn/serve-rules).

## Quyền giao bóng xoay vòng: người giao số 1, số 2 và đổi giao bóng

Khi đánh đôi, cả hai người trong đội đều được giao bóng. Khi đội bạn giành được quyền giao, người đang đứng bên phải giao trước, và đó là **người giao bóng số 1** của lượt này. Tiếp theo:

- Người giao số 1 thắng pha bóng: đội bạn được 1 điểm, người giao đổi bên với đồng đội và giao tiếp.
- Người giao số 1 thua pha bóng: không mất điểm. Đồng đội trở thành **người giao bóng số 2** và giao từ chỗ mình đang đứng.
- Người giao số 2 thắng pha bóng: đội bạn được 1 điểm, người giao đổi bên với đồng đội và giao tiếp.
- Người giao số 2 cũng thua: quyền giao chuyển sang đội kia. Việc này gọi là **đổi giao bóng** (side out).

Nói cách khác, đội nào còn thắng thì còn được giao. Quyền giao chỉ sang đội kia khi cả hai người đều đã thua một pha.

<Compare>
  <Loop clip="score-point" caption="Bên giao bóng thắng: được 1 điểm, hai người đổi bên, vẫn người đó giao tiếp." />
  <Loop clip="score-second-server" caption="Người giao số 1 thua pha bóng: không ai đổi bên, đồng đội thành người giao số 2 và giao từ chỗ đang đứng." />
</Compare>

## Vì sao ván đấu bắt đầu bằng 0-0-2

Theo cách xoay vòng trên, mỗi đội có hai người giao trong một lượt. Nếu đội giao trước cũng có hai người giao ngay từ lượt đầu, họ sẽ được lợi hơn một chút. Vì vậy ở lượt đầu tiên của mỗi ván, đội giao trước **chỉ có một người giao bóng**. Để lời hô điểm thống nhất, người này được tính là người giao bóng số 2, và ván bắt đầu bằng “0-0-2”. Khi người đó thua một pha thì đổi giao bóng, và từ đó trở đi cả hai đội xoay vòng người giao số 1 và số 2 như bình thường.

<Loop clip="score-side-out" caption="Đầu ván, bên giao bóng thua một pha. Vì chỉ có một người giao nên quyền giao sang thẳng đội kia." />

Đây là diễn biến đầu một ván:

| Hô điểm trước pha bóng | Chuyện gì xảy ra | Lần hô tiếp theo |
|---|---|---|
| 0-0-2 | Bên giao bóng thắng, được 1 điểm, người giao đổi bên | 1-0-2 |
| 1-0-2 | Bên giao bóng thua. Đầu ván chỉ có một người giao, nên đổi giao bóng | 0-1-1 |
| 0-1-1 | Bên giao bóng thắng, được 1 điểm, người giao đổi bên | 1-1-1 |
| 1-1-1 | Bên giao bóng thua, người giao số 2 vào giao | 1-1-2 |
| 1-1-2 | Bên giao bóng thua, đổi giao bóng | 1-1-1 |

<CallPractice />

## Đứng ở đâu: điểm chẵn bên phải, điểm lẻ bên trái

Vì người giao bóng đổi bên với đồng đội sau mỗi điểm, chơi một lúc rất dễ quên ai phải đứng đâu. Có một cách kiểm tra đơn giản: nhìn vào người **đứng bên phải lúc bắt đầu ván** của mỗi đội. Khi điểm của đội đó là số chẵn (0, 2, 4...), người này phải đứng bên phải, ở ô chẵn. Khi điểm là số lẻ (1, 3, 5...), người này phải đứng bên trái, ở ô lẻ.

Bên đỡ giao bóng không đổi bên khi thắng hay thua pha bóng. Chỉ bên giao bóng mới đổi bên, và chỉ khi ghi được điểm. Nếu điểm số và vị trí không khớp, nghĩa là có người đứng sai chỗ. Hãy sửa lại trước lần giao tiếp theo.

Còn nếu đối thủ giao sai người hoặc đứng sai bên, từ ngày 1/1/2027 bạn phải dừng trận **trước khi quả trả giao bóng được đánh**. Đợi trả giao xong mới dừng thì người dừng trận lại là người bị lỗi. Vì vậy khi thấy nghi ngờ, tốt nhất bạn hỏi cho rõ trước khi giao bóng.

## Cách tính điểm khi đánh đơn

Đánh đơn cũng tính điểm khi giao bóng, ván đến 11 và cách biệt 2. Vì mỗi bên chỉ có một người, có vài điểm khác:

- Bạn chỉ hô hai con số, điểm của người giao và điểm của người đỡ giao bóng. Ván bắt đầu bằng “0-0”.
- Người giao bóng thua pha bóng là đổi giao bóng ngay. Không có người giao số 2.
- Giao từ bên phải khi điểm của chính bạn là số chẵn, từ bên trái khi là số lẻ.

Ví dụ đầy đủ và cách đứng có trong [luật đánh đơn](/learn/singles-rules).

## Tính điểm mỗi pha (rally scoring)

Một số giải đấu và câu lạc bộ dùng **tính điểm mỗi pha** (rally scoring). Pha bóng nào cũng có người được điểm, bất kể ai giao, nên trận đấu nhanh hơn và dễ sắp lịch hơn.

Theo luật USA Pickleball, tính điểm mỗi pha đến năm 2027 vẫn là **lựa chọn tạm thời**, mỗi giải tự quyết có dùng hay không. Ván thường đánh đến 11, 15 hoặc 21 điểm. Từ năm 2026, **bên đỡ giao bóng cũng có thể ghi điểm quyết định**. Luật cũ quy định điểm cuối cùng của ván chỉ được ghi khi chính mình giao bóng. Bây giờ, ai thắng pha bóng đó là thắng ván, kể cả khi đang đỡ giao bóng. Thứ tự giao bóng và cách đứng cũng hơi khác, bạn xem ở bài [tính điểm mỗi pha](/learn/rally-scoring).

## Hô sai điểm thì sao

Hô sai điểm thì xử thế nào, mấu chốt là **quả trả giao bóng đã được đánh hay chưa**:

- Nếu phát hiện hô sai trước khi quả trả giao bóng được đánh, bạn có thể dừng trận, và pha bóng được đánh lại với điểm đúng.
- Nếu bạn dừng trận để sửa điểm nhưng thật ra điểm đã hô đúng, người dừng trận bị tính lỗi.
- Nếu dừng trận sau khi quả trả giao bóng đã được đánh, người dừng trận cũng bị tính lỗi.
- Nếu chỉ phát hiện sau khi pha bóng đã kết thúc, kết quả pha đó vẫn giữ nguyên. Sửa lại điểm trước lần giao tiếp theo.

Còn nếu người giao **quên hô điểm** mà giao luôn, luật 2027 có thêm một điều mới. Dừng trận trước khi quả trả giao bóng được đánh thì hô bổ sung điểm rồi đánh lại pha đó. Dừng sau khi đã trả giao thì người dừng trận bị lỗi. Nếu không ai dừng, kết quả pha bóng vẫn giữ nguyên. Các thay đổi khác có trong bài [luật pickleball 2027](/learn/rule-changes).

Nếu không muốn nhẩm điểm trong đầu khi ra sân, bạn thử dùng [bảng tính điểm của PickleFun](/score). Mỗi pha chỉ cần chạm vào đội thắng, ứng dụng sẽ tự tính điểm, người giao bóng và vị trí đứng cho bạn.

<Open3D demo="servers" clip="score-second-server" title="Đến lượt bạn hô điểm" text="Trên sân 3D, chuyển qua lại giữa lúc bắt đầu ván, người giao số 1 và số 2. Sau mỗi pha bóng, tự hô điểm trước, rồi đối chiếu với bảng điểm." />
`,
  faq: [
    {
      q: "Pickleball đánh bao nhiêu điểm thì thắng?",
      a: "Phần lớn các ván đánh đến 11 điểm và phải cách biệt 2 điểm. Ván có thể kết thúc 11-9, nhưng khi hòa 10-10 thì đánh tiếp đến khi một đội dẫn 2 điểm, ví dụ 12-10. Một số giải chơi đến 15 hoặc 21 điểm.",
    },
    {
      q: "Bên đỡ giao bóng thắng pha bóng có được điểm không?",
      a: "Không, nếu chơi tính điểm khi giao bóng như phần lớn các trận. Bên đỡ giao bóng thắng chỉ khiến bên kia chuyển sang người giao số 2 hoặc đổi giao bóng. Chỉ khi tính điểm mỗi pha thì pha nào cũng có đội được điểm.",
    },
    {
      q: "Vì sao đánh đôi pickleball bắt đầu bằng 0-0-2?",
      a: "Để đội giao trước không được lợi thêm. Ở lượt đầu của ván, đội đó chỉ có một người giao thay vì hai, và người này được gọi là người giao bóng số 2 để lời hô điểm thống nhất. Người đó thua một pha là đổi giao bóng.",
    },
    {
      q: "Con số thứ ba khi hô điểm pickleball là gì?",
      a: "Khi đánh đôi, số thứ ba cho biết ai trong đội giao bóng đang giao: 1 là người giao đầu tiên của lượt này, 2 là người thứ hai. Khi người giao số 2 cũng thua, quyền giao chuyển sang đội kia.",
    },
    {
      q: "Đánh đơn pickleball tính điểm thế nào?",
      a: "Đánh đơn chỉ hô hai con số, điểm người giao rồi đến điểm người đỡ giao bóng, bắt đầu từ 0-0. Điểm của bạn chẵn thì giao từ bên phải, lẻ thì từ bên trái, và người giao thua là quyền giao sang đối thủ ngay.",
    },
  ],
};
