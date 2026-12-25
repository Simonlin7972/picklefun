import type { ArticleText } from "@/lib/learn";

/** "Luật đánh đơn pickleball", the Vietnamese edition of singles-rules/zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const SINGLES_RULES_VI: ArticleText = {
  title: "Luật đánh đơn pickleball: cách tính điểm, giao bóng bên nào",
  description:
    "Luật đánh đơn pickleball dễ hiểu: sân bằng sân đánh đôi, chỉ hô hai con số, không có người giao số 2, điểm chẵn giao bên phải, lẻ giao bên trái. Có ví dụ và 3D.",
  body: `
Luật đánh đơn pickleball gần như giống hệt đánh đôi: sân bằng nhau, cách giao bóng như nhau, luật hai lần nảy và vùng bếp cũng áp dụng y như vậy. Chỉ có ba chỗ khác: **chỉ hô hai con số**, **thua một pha là đổi giao bóng ngay**, và **nhìn điểm của chính mình để biết giao từ bên nào**.

Cách nhớ cũng đơn giản: điểm của bạn **chẵn thì giao bên phải, lẻ thì giao bên trái**. Đã biết đánh đôi thì xem xong ví dụ dưới đây là bạn ra sân được rồi.

<Open3D title="Xem giao bóng đánh đơn trên sân 3D" text="Chuyển qua lại giữa giao từ bên phải và bên trái, xem bóng phải rơi vào ô giao bóng nào." />

## Đánh đơn khác đánh đôi ở đâu

| Nội dung | Đánh đơn | Đánh đôi |
|---|---|---|
| Kích thước sân | 6.10 × 13.41 m (20 × 44 feet) | Giống nhau |
| Hô điểm | Hai con số, ví dụ 4-2 | Ba con số, ví dụ 4-2-1 |
| Hô điểm đầu ván | 0-0 | 0-0-2 |
| Người giao bóng | Mỗi lượt chỉ một người, thua pha là đổi giao bóng | Cả hai người đều thua một pha mới đổi giao bóng |
| Giao từ bên nào | Theo điểm của mình, chẵn bên phải, lẻ bên trái | Được điểm thì hai người đổi bên, vẫn người đó giao tiếp |
| Điều kiện thắng | Đến 11 điểm và cách biệt 2 | Giống nhau |

Sân đánh đơn pickleball không hẹp hơn, khác với tennis và cầu lông. Một mình bạn phải lo cả phần sân mà bình thường hai người chia nhau, nên đánh đơn mệt hơn. Chi tiết về sân có trong bài [kích thước sân pickleball](/learn/court-dimensions).

## Giao từ bên nào: chẵn bên phải, lẻ bên trái

Khi đánh đơn, bạn nhìn vào **điểm của chính người giao bóng**. Điểm chẵn như 0, 2, 4 thì giao từ bên phải, điểm lẻ như 1, 3, 5 thì giao từ bên trái. Bóng vẫn phải vào ô giao bóng chéo góc và bay qua khỏi bếp.

<Compare>
  <Loop clip="serve-in" verdict="ok" caption="Điểm của mình chẵn: giao từ bên phải sang ô chéo góc." />
  <Loop clip="serve-in-left" verdict="ok" caption="Điểm của mình lẻ: giao từ bên trái sang ô chéo góc." />
</Compare>

### Người đỡ giao bóng đứng ở đâu

Người đỡ không cần nhìn điểm của mình, chỉ cần đứng chéo góc với người giao. Người giao đứng bên phải thì bạn đứng bên phải của mình, người giao đứng bên trái thì bạn đứng bên trái của mình.

## Cách tính điểm đánh đơn

Đánh đơn phổ biến nhất cũng là tính điểm khi giao bóng, **chỉ người giao thắng pha bóng mới được điểm**. Người giao thắng thì được 1 điểm, đổi sang bên kia và giao tiếp. Thua thì không mất điểm, nhưng quyền giao sang ngay đối thủ, vì không có người giao số 2.

Khi hô điểm, hô điểm của người giao trước, rồi đến điểm của đối thủ. Đi thử một đoạn đầu ván:

| Hô điểm pha này | Ai giao, từ bên nào | Kết quả | Pha tiếp theo |
|---|---|---|---|
| 0-0 | Minh, bên phải | Minh thắng, được 1 điểm | Minh hô 1-0, giao từ bên trái |
| 1-0 | Minh, bên trái | Minh thua, đổi giao bóng | Huy hô 0-1, giao từ bên phải |
| 0-1 | Huy, bên phải | Huy thắng, được 1 điểm | Huy hô 1-1, giao từ bên trái |
| 1-1 | Huy, bên trái | Huy thua, đổi giao bóng | Minh hô 1-1, giao từ bên trái |

Dòng cuối là chỗ dễ nhầm. Khi quyền giao trở lại với Minh, Minh đang có 1 điểm, là số lẻ, nên phải giao từ bên trái. Không phải cứ đổi giao bóng là bắt đầu lại từ bên phải.

Một số giải đánh đơn cũng dùng [tính điểm mỗi pha](/learn/rally-scoring), pha nào cũng có người được điểm. Nguyên tắc chẵn bên phải, lẻ bên trái vẫn như vậy.

## Những luật đánh đơn vẫn phải theo

### Luật hai lần nảy

Quả giao bóng phải nảy rồi mới được đỡ, quả trả về cũng phải nảy rồi mới được đánh. Mỗi bên nảy một lần xong mới được vô-lê, giống hệt đánh đôi. Xem [luật hai lần nảy](/learn/two-bounce-rule).

### Luật vùng bếp

Lúc vô-lê, chân không được ở trong bếp và cũng không được giẫm lên vạch bếp. Bóng nảy rồi thì bạn mới bước vào đánh. Các tình huống cụ thể có trong [luật vùng bếp](/learn/kitchen-rule).

## Lần đầu đánh đơn cần chú ý gì

### Giao bóng và trả giao bóng cố gắng đánh sâu

Sân đánh đơn rất trống. Đưa bóng về gần vạch cuối sân thì đối thủ phải chạy thêm vài bước, còn bạn có thêm thời gian chuẩn bị. Vì vậy thay vì đánh thật mạnh, có lẽ bạn nên tập đánh đủ sâu trước.

### Đánh xong thì về giữa sân

Đánh xong một cú, rất dễ đứng yên tại chỗ nhìn bóng, trong khi nửa sân còn lại đang bỏ trống. Hãy tập thói quen quay về giữa sân, rồi xem đối thủ định đánh vào đâu.

### Trả giao bóng xong có thể tiến lên

Người đỡ giao bóng sau khi đánh trả thì không còn bị luật hai lần nảy giữ lại nữa. Nếu quả trả đủ sâu, bạn có thể tranh thủ lên đứng sau vạch bếp. Còn người giao vẫn phải chờ bóng nảy, nên cứ ở gần vạch cuối sân sẽ an toàn hơn.

Nếu không muốn tự nhớ điểm và chỗ đứng, bạn dùng thử [bảng tính điểm của PickleFun](/score). Đầu ván chọn đánh đơn, mỗi pha chạm vào người thắng, ứng dụng sẽ cho biết pha tiếp theo hô thế nào và giao từ bên nào.

<Open3D chapter="bounce" demo="legal" clip="two-bounce-legal" title="Xem phần mở đầu một pha bóng" text="Trên sân 3D, quả giao và quả trả giao mỗi quả nảy một lần, sau cú thứ ba mới có vô-lê. Bạn có thể dừng và xem chậm." />
`,
  faq: [
    {
      q: "Sân đánh đơn pickleball có nhỏ hơn không?",
      a: "Không. Đánh đơn và đánh đôi dùng cùng một sân, 6.10 × 13.41 m (20 × 44 feet), không có vạch biên riêng cho đánh đơn như tennis hay cầu lông.",
    },
    {
      q: "Đánh đơn pickleball hô điểm thế nào?",
      a: "Chỉ hô hai con số, điểm người giao trước rồi đến điểm đối thủ. Đầu ván là 0-0, không có con số thứ ba như đánh đôi.",
    },
    {
      q: "Đánh đơn giao bóng từ bên trái hay bên phải?",
      a: "Nhìn điểm của người giao: chẵn (0, 2, 4) giao từ bên phải, lẻ (1, 3, 5) giao từ bên trái. Người đỡ đứng ở phía chéo góc.",
    },
    {
      q: "Đánh đơn giao bóng hỏng thì sao?",
      a: "Không mất điểm, nhưng quyền giao sang ngay đối thủ, vì đánh đơn không có người giao số 2.",
    },
    {
      q: "Đánh đơn có áp dụng luật hai lần nảy không?",
      a: "Có. Quả giao bóng và quả trả giao bóng đều phải nảy rồi mới được đánh. Mỗi bên nảy một lần xong mới được vô-lê, giống đánh đôi.",
    },
  ],
};
