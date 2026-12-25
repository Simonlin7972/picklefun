import type { ArticleText } from "@/lib/learn";

/**
 * "Luật vùng bếp pickleball", the Vietnamese edition. Rewritten for Vietnamese readers from the
 * Traditional Chinese original (zh.ts), not translated line by line; same facts, same clips.
 * MDX: no backticks, dollar-brace or curly braces in it (see two-bounce-rule/zh.ts).
 */
export const KITCHEN_RULE_VI: ArticleText = {
  title: "Vùng bếp pickleball (kitchen): luật cấm vô-lê mới nhất 2027",
  description:
    "Luật vùng bếp pickleball (kitchen) mới nhất 2027: bạn được vào bếp bất cứ lúc nào, chỉ không được vô-lê ở đó. Hoạt hình 3D chỉ rõ lỗi giẫm vạch, lỗi quán tính.",
  body: `
Luật **vùng bếp pickleball** (kitchen) rất đơn giản: bạn được đứng trong bếp bất cứ lúc nào, chỉ là không được **vô-lê** khi đang chạm vào bếp. Bếp, tên chính thức là **vùng cấm vô-lê** (non-volley zone, NVZ), là khu vực sâu 2.13 m ở mỗi bên lưới, và vạch bếp cũng được tính là một phần của bếp.

Vậy bếp không phải chỗ cấm vào. Khi bóng đã nảy, bạn cứ việc bước vào và đánh. Điều duy nhất luật cấm là đánh bóng trên không khi bạn đang ở trong đó.

<Open3D title="Xem chân đặt ở đâu trên sân 3D" text="Chuyển qua lại giữa vô-lê sau vạch, vô-lê trong bếp, quán tính đẩy vào bếp và bước vào sau khi bóng nảy. Tự xoay sân để nhìn rõ vị trí chân." />

## Bếp nằm ở đâu và rộng bao nhiêu

Bếp tính từ lưới lùi về 2.13 m và trải hết chiều ngang sân, 6.10 m. Mỗi bên lưới có một bếp.

Đường kẻ giới hạn bếp gọi là **vạch bếp**, và vạch này thuộc về bếp. Đứng trên vạch cũng giống như đứng trong bếp.

## Thế nào là lỗi bếp

Toàn bộ luật xoay quanh một câu hỏi: lúc vô-lê, bạn có chạm vào bếp không?

### Tóm tắt trong một bảng

| Tình huống | Kết quả |
|---|---|
| Vô-lê khi cả hai chân ở sau vạch bếp | Hợp lệ |
| Vô-lê với vợt vươn ra phía trên bếp | Hợp lệ |
| Vô-lê khi một chân ở trong bếp hoặc trên vạch | Lỗi |
| Vô-lê xong, quán tính đẩy bạn vào bếp | Lỗi |
| Bước vào bếp sau khi bóng nảy rồi đánh | Hợp lệ |

### Vô-lê khi chân ở trong bếp

Nếu ngay lúc vô-lê, bất kỳ phần nào của bạn chạm vào bếp hoặc vạch bếp, đó là lỗi. Và không chỉ có chân. Mọi thứ bạn mặc hay cầm trên tay cũng tính. Vợt chạm mặt sân trong bếp, hay mũ rơi vào bếp, cũng đều là lỗi.

<Compare>
  <Loop clip="kitchen-behind" verdict="ok" caption="Cả hai chân ở sau vạch bếp. Vợt vươn ra phía trên bếp không sao cả." />
  <Loop clip="kitchen-inside" verdict="fault" caption="Một chân ở trong bếp lúc vô-lê. Thua pha bóng." />
</Compare>

Luật chỉ xét **bạn, hoặc đồ trên người bạn, có chạm vào mặt sân trong bếp hay không**, chứ không xét vợt hay bóng đang ở đâu. Đứng sau vạch và vươn vợt ra phía trên bếp để vô-lê là hoàn toàn hợp lệ.

### Quán tính đẩy bạn vào bếp sau cú vô-lê

Đây là lỗi mọi người hay quên. Lúc vô-lê chân bạn vẫn ở sau vạch, nhưng không dừng kịp, và sau đó bước vào bếp hoặc giẫm lên vạch. Vẫn là lỗi, kể cả khi bóng đã chạm đất và pha bóng đã kết thúc.

<Loop clip="kitchen-momentum" verdict="fault" caption="Chân ở sau vạch lúc vô-lê, nhưng quán tính đẩy người chơi vào bếp. Vẫn là lỗi." />

Theo luật, một cú vô-lê chỉ kết thúc khi bạn đã dừng lại và đứng vững. Bất cứ thứ gì chạm vào bếp trước lúc đó đều tính. Kể cả đồng đội: nếu lúc vô-lê bạn va vào đồng đội và đồng đội đang đứng trong bếp, đó cũng là lỗi.

### Vừa bước ra đã vô-lê ngay

Giả sử bạn đi vào bếp để đỡ một quả bóng ngắn. Muốn vô-lê lại thì **cả hai chân phải ra hẳn ngoài vạch bếp** trước. Mới đưa một chân ra đã vội vô-lê thì vẫn tính là vô-lê trong bếp.

## Khi nào được vào bếp

Bất cứ lúc nào bạn không vô-lê, bạn đều được ở trong bếp. Trường hợp hay gặp nhất là đối thủ thả bóng ngắn sát lưới: để bóng nảy, bước vào, đánh trả, rồi lùi lại sau vạch. Hoàn toàn hợp lệ.

<Loop clip="kitchen-bounced" verdict="ok" caption="Bóng nảy trước, rồi người chơi mới bước vào bếp để đánh. Hợp lệ." />

Luật cũng không giới hạn bạn được đứng trong bếp bao lâu. Có điều, khi đang ở trong đó, bạn không được đánh bất kỳ quả bóng nào chưa nảy. Vì vậy phần lớn người chơi đánh xong quả bóng ngắn ở lưới sẽ lùi về sau vạch để chờ cú tiếp theo.

Luật 2027 còn thêm một điều nghe hơi buồn cười: khi đang ở trong bếp, bạn không được thổi vào quả bóng còn đang chơi, hay lấy vợt, lấy mũ quạt để gió đổi hướng bóng. Không thành công thì vẫn là lỗi. Các thay đổi khác có trong bài [luật pickleball 2027](/learn/rule-changes).

## Vì sao pickleball có vùng bếp

Nếu không có bếp, ai cũng sẽ đứng sát lưới và đập mọi quả bóng bay qua. Trận đấu sẽ chỉ còn là chuyện ai tay dài hơn, phản xạ nhanh hơn.

Có bếp rồi, ai muốn vô-lê cũng phải đứng cách lưới hơn 2 m. Chỉ cần bạn đánh bóng thấp và nhẹ, đối thủ sẽ không tấn công ngay được. Đó là lý do pickleball có rất nhiều pha đánh nhẹ qua lại sát lưới, gọi là [dink](/learn/dink).

## Mẹo để tránh lỗi bếp

### Đứng lùi sau vạch bếp một chút

Khi đứng ở lưới chờ vô-lê, bạn thử để mũi chân cách vạch bếp một chút. Khoảng trống nhỏ đó giúp bạn có chỗ phanh lại, nên khi đổ người về trước sẽ ít bị giẫm lên vạch hơn.

### Đứng vững rồi mới di chuyển

Vô-lê xong, hãy lấy lại thăng bằng trước, rồi mới di chuyển sang ngang hoặc lùi lại. Đừng lao theo hướng vung vợt. Chỉ vậy thôi là tránh được phần lớn lỗi quán tính.

### Hai cú đầu vốn dĩ không được vô-lê

Vô-lê không chỉ bị giới hạn về vị trí mà còn về thời điểm. Quả giao bóng và quả trả giao bóng đều phải nảy rồi mới được đánh trả, nên cú trả giao bóng và cú đánh thứ ba không bao giờ là vô-lê. Xem chi tiết ở [luật hai lần nảy](/learn/two-bounce-rule).

<Open3D demo="momentum" clip="kitchen-momentum" title="Đến lượt bạn: nhìn chân" text="Dừng sân 3D đúng lúc vô-lê và nhìn từ bên hông xem chân có chạm vạch bếp không." />
`,
  faq: [
    {
      q: "Vùng bếp pickleball rộng bao nhiêu?",
      a: "Bếp, hay vùng cấm vô-lê, sâu 2.13 m ở mỗi bên lưới và trải hết chiều ngang sân là 6.10 m. Vạch bếp cũng được tính là một phần của bếp.",
    },
    {
      q: "Pickleball có được bước vào bếp không?",
      a: "Được. Bạn có thể vào bếp bất cứ lúc nào mình không vô-lê, ví dụ để đánh quả bóng đã nảy. Luật chỉ cấm vô-lê khi đang chạm vào bếp.",
    },
    {
      q: "Chân giẫm lên vạch bếp có được vô-lê không?",
      a: "Không. Vạch bếp thuộc về bếp, nên vô-lê khi chân chạm vạch là lỗi, giống hệt như vô-lê khi chân ở trong bếp.",
    },
    {
      q: "Pha bóng đã kết thúc rồi mới bị quán tính đẩy vào bếp thì có bị lỗi không?",
      a: "Có. Cú vô-lê chỉ kết thúc khi bạn đã dừng lại và đứng vững. Nếu quán tính đưa bạn vào bếp hoặc lên vạch bếp trước lúc đó thì vẫn là lỗi, kể cả khi bóng đã chạm đất.",
    },
    {
      q: "Vô-lê mà vợt vươn ra phía trên bếp có được không?",
      a: "Được. Luật chỉ xét bạn hoặc đồ bạn mặc, cầm có chạm vào mặt sân trong bếp hay không. Miễn là chân không chạm bếp và vạch bếp, vươn vợt ra phía trên bếp để vô-lê là hợp lệ.",
    },
  ],
};
