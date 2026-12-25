import type { ArticleText } from "@/lib/learn";

/** "Tính điểm mỗi pha (rally scoring)", the Vietnamese edition of rally-scoring/zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const RALLY_SCORING_VI: ArticleText = {
  title: "Rally scoring pickleball: cách tính điểm mỗi pha dễ hiểu",
  description:
    "Rally scoring (tính điểm mỗi pha) là ai thắng pha bóng cũng được 1 điểm, đánh đôi chỉ hô hai con số, mỗi lượt một người giao. Có bảng so sánh và ví dụ cụ thể.",
  body: `
**Tính điểm mỗi pha** (rally scoring) nghĩa là **bất kể ai giao bóng, cứ thắng pha bóng là được 1 điểm**. Khác biệt lớn nhất so với cách tính điểm khi giao bóng mà mọi người hay chơi là bên đỡ giao bóng thắng cũng được điểm.

Vì pha nào cũng có người được điểm nên thời gian một ván dễ ước lượng hơn. Một số giải đấu, và những câu lạc bộ đông người phải thay nhau vào sân, hay dùng cách này. Ngoài chuyện ghi điểm, cách hô điểm, thứ tự giao bóng và chỗ đứng khi đánh đôi cũng hơi khác, và đó là chỗ mọi người dễ lẫn nhất.

<Open3D title="Hiểu cách tính điểm khi giao bóng trước đã" text="Xem trên sân 3D bên giao bóng ghi điểm, chuyển sang người giao số 2 và đổi giao bóng ra sao. Sau đó so với tính điểm mỗi pha sẽ rõ hơn nhiều." />

## Hai cách tính điểm khác nhau ở đâu

| Nội dung | Tính điểm khi giao bóng (side-out scoring) | Tính điểm mỗi pha (rally scoring) |
|---|---|---|
| Ai được điểm | Chỉ bên giao bóng | Bên thắng pha bóng |
| Hô điểm đánh đôi | Ba con số, ví dụ 4-2-1 | Hai con số, ví dụ 4-2 |
| Đầu ván đánh đôi | 0-0-2 | 0-0 |
| Mấy người giao mỗi lượt | Hai người (lượt đầu ván chỉ một) | Một người, thua pha là đổi giao bóng |
| Một ván bao nhiêu điểm | Thường là 11 | 11, 15 hoặc 21, tùy giải |
| Điều kiện thắng | Cách biệt 2 điểm | Cách biệt 2 điểm |

Bình thường ra sân, nếu không ai nói gì thêm thì phần lớn là tính điểm khi giao bóng. Cách hô và xoay vòng của cách đó có trong [cách tính điểm pickleball](/learn/scoring).

## Thứ tự giao bóng khi đánh đôi

Trong đánh đôi tính điểm mỗi pha, **không có người giao số 2**. Mỗi lượt, một đội chỉ có một người giao, người đó thua một pha là quyền giao sang đội kia:

- Bên giao bóng thắng: được 1 điểm, hai người đổi bên, vẫn người đó giao tiếp.
- Bên đỡ giao bóng thắng: **bên đỡ được 1 điểm**, và đến lượt họ giao.
- Sau khi đổi giao bóng, đội đó đứng theo điểm mới của mình, và **người đang ở bên phải** sẽ giao.

### Làm sao biết mình đứng bên nào

Cách nhớ giống tính điểm khi giao bóng. Mỗi đội nhớ **lúc đầu ván ai đứng bên phải**. Điểm của đội là số chẵn thì người đó đứng bên phải, số lẻ thì đứng bên trái, đồng đội đứng bên còn lại.

Chỗ khác là bên đỡ giao bóng thắng cũng được điểm. Vậy nên vừa giành lại quyền giao thì điểm cũng đổi, và chỗ đứng phải đổi theo. Người mới chơi kiểu này hay quên nhất ở đây.

## Đi thử một đoạn tỉ số

Giả sử đội đỏ đầu ván có Minh đứng bên phải, đồng đội là Nam. Đội xanh đầu ván có Huy đứng bên phải, đồng đội là Lan. Đội đỏ giao trước:

| Hô điểm pha này | Người giao | Kết quả | Tỉ số và chỗ đứng mới |
|---|---|---|---|
| 0-0 | Minh (đỏ), bên phải | Đội đỏ thắng | Đỏ 1, xanh 0, đội đỏ đổi bên |
| 1-0 | Minh (đỏ), bên trái | Đội xanh thắng | Đỏ 1, xanh 1, điểm đội xanh lẻ nên Huy đứng bên trái, Lan đứng bên phải |
| 1-1 | Lan (xanh), bên phải | Đội xanh thắng | Đỏ 1, xanh 2, đội xanh đổi bên |
| 2-1 | Lan (xanh), bên trái | Đội đỏ thắng | Đỏ 2, xanh 2, điểm đội đỏ chẵn nên Minh về lại bên phải |
| 2-2 | Minh (đỏ), bên phải | Đánh tiếp | |

Dòng thứ hai chính là trường hợp vừa nói. Đội xanh vừa giành quyền giao vừa được 1 điểm, nên người đứng bên phải và giao đầu tiên là Lan, chứ không phải Huy, người đứng bên phải lúc đầu ván.

## Điểm cuối cùng thắng thế nào

Luật năm 2025 còn quy định điểm quyết định chỉ được ghi khi chính mình giao bóng, nên hay thấy tỉ số kẹt ở điểm cuối, hai bên cứ đổi giao bóng qua lại. Từ năm 2026, **bên đỡ giao bóng cũng có thể ghi thẳng điểm cuối cùng**. Chỉ cần thắng pha đó và cách biệt 2 điểm là ván đấu kết thúc.

Tuy vậy, một số câu lạc bộ và giải phong trào vẫn chơi theo kiểu “điểm cuối phải ghi khi mình giao bóng”, nên tốt nhất bạn hỏi rõ trước khi vào trận.

## Khi nào người ta dùng tính điểm mỗi pha

Theo luật USA Pickleball, đến năm 2027 đây vẫn là **lựa chọn tạm thời**, ban tổ chức giải tự quyết có dùng hay không. Riêng nội dung đánh đôi theo thể thức loại kép (thua hai trận mới bị loại) và giải vô địch quốc gia của Mỹ thì vẫn tính điểm khi giao bóng.

Còn người chơi bình thường thường gặp trong mấy trường hợp này:

- Sân ít, người đông, muốn ván nào cũng dài xấp xỉ nhau.
- Giải đồng đội hoặc đấu vòng tròn, cần kiểm soát lịch cả ngày.
- Người mới chơi thấy hô ba con số quá rối.

Nhược điểm có lẽ là khó lội ngược dòng hơn. Giao hỏng cũng tặng luôn đối thủ 1 điểm, nên [giao bóng](/learn/serve-rules) có chắc hay không càng quan trọng.

## Tính điểm mỗi pha khi đánh đơn

Đánh đơn còn đơn giản hơn: ai thắng pha bóng thì được 1 điểm và giao pha tiếp theo. Điểm của người giao chẵn thì giao từ bên phải, lẻ thì từ bên trái, giống nguyên tắc trong [luật đánh đơn](/learn/singles-rules).

Nói thêm một chút, [bảng tính điểm của PickleFun](/score) hiện dùng cách tính điểm khi giao bóng, chưa chuyển sang tính điểm mỗi pha được. Khi chơi kiểu này, bạn vẫn phải tự nhớ điểm.

<Open3D demo="servers" clip="score-second-server" title="Xem hai người giao bóng xoay vòng" text="Tính điểm khi giao bóng có người giao số 1 và số 2, tính điểm mỗi pha chỉ có một người. Xem một lần trên sân 3D là hết lẫn." />
`,
  faq: [
    {
      q: "Rally scoring khác side-out scoring ở đâu?",
      a: "Side-out scoring thì chỉ bên giao bóng thắng mới được điểm. Rally scoring thì ai thắng pha bóng cũng được điểm, đánh đôi chỉ hô hai con số, và mỗi lượt chỉ có một người giao.",
    },
    {
      q: "Tính điểm mỗi pha thì hô mấy con số?",
      a: "Hai con số: điểm bên giao bóng trước, rồi đến điểm bên đỡ giao bóng. Vì mỗi lượt chỉ có một người giao nên không cần con số thứ ba.",
    },
    {
      q: "Rally scoring đánh đến bao nhiêu điểm?",
      a: "Tùy quy định của giải, thường là 11, 15 hoặc 21 điểm, và nói chung phải cách biệt 2 điểm mới thắng.",
    },
    {
      q: "Bên đỡ giao bóng có ghi được điểm cuối cùng không?",
      a: "Theo luật USA Pickleball từ năm 2026 thì được, bên đỡ giao bóng thắng pha đó là thắng luôn ván. Nhưng một số giải phong trào và câu lạc bộ vẫn yêu cầu điểm cuối phải ghi khi mình giao bóng.",
    },
    {
      q: "Chơi bình thường nên dùng cách tính điểm nào?",
      a: "Phần lớn sân và câu lạc bộ tính điểm khi giao bóng. Nếu đông người và muốn kiểm soát thời gian, bạn có thể thống nhất trước với mọi người rồi chuyển sang tính điểm mỗi pha.",
    },
  ],
};
