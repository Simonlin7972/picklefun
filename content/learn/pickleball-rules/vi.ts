import type { ArticleText } from "@/lib/learn";

/**
 * "Luật pickleball cơ bản cho người mới", the Vietnamese edition of the article the rest hang off.
 * Rewritten for Vietnamese readers from the zh original (pickleball-rules/zh.ts), not translated
 * line by line. MDX: no backticks, dollar-brace or curly braces in the body.
 */
export const PICKLEBALL_RULES_VI: ArticleText = {
  title: "Luật pickleball cơ bản cho người mới 2027: hiểu trong 10 phút",
  description:
    "Luật pickleball mới nhất 2027 gói gọn trong năm ý: giao bóng từ dưới lên, luật hai lần nảy, vùng bếp, cách tính điểm và các lỗi, kèm hoạt hình 3D cho từng luật.",
  body: `
Luật pickleball cơ bản cho người mới gói gọn trong năm ý: giao bóng từ dưới lên vào ô chéo góc, để hai cú đánh đầu tiên nảy đất, không vô-lê khi đứng trong bếp, chỉ bên giao bóng mới ghi điểm, và bóng chạm vạch được tính là trong sân. Phần lớn mọi người chơi đánh đôi, dùng vợt đặc và quả bóng nhựa có lỗ, trên một sân rộng cỡ sân cầu lông đánh đôi.

Pickleball kết hợp nét của tennis, cầu lông và bóng bàn, nên luật không khó. Nhưng có vài luật mà môn nào khác cũng không có, và người mới thường bị vướng đúng ở những chỗ đó. Bài này đi từ sân, rồi theo trọn một pha bóng từ lúc giao đến cú đánh cuối, mỗi luật đều có hoạt hình 3D. Đọc một lượt là bạn có thể ra sân chơi cùng mọi người.

<Open3D title="Dạo một vòng sân 3D" text="Chạm vào từng khu vực trên sân để xem tên gọi, kích thước và luật đi kèm với nó." />

## Sân: rộng cỡ sân cầu lông đánh đôi

Sân pickleball dài 13.41 m, rộng 6.10 m (44 × 20 feet). Lưới cao khoảng 91 cm ở hai bên và 86 cm ở giữa. Bảng số đo đầy đủ và cách mượn sân cầu lông để chơi có trong bài [kích thước sân pickleball](/learn/court-dimensions).

Đây là những khu vực quan trọng nhất trên sân:

| Khu vực | Nằm ở đâu | Luật đi kèm |
|---|---|---|
| Bếp (vùng cấm vô-lê, NVZ) | 2.13 m ở mỗi bên lưới | Không được vô-lê khi đang đứng trong đó |
| Ô giao bóng | Giữa vạch bếp và vạch cuối sân, vạch giữa chia thành ô trái và ô phải | Bóng giao phải rơi vào ô giao bóng chéo góc |
| Vạch cuối sân | Vạch ở cuối cùng của sân | Bạn giao bóng từ phía sau vạch này |

<Loop clip="court-zones" caption="Lần lượt sáng lên: bếp, ô giao bóng bên phải và bên trái, vạch cuối sân, rồi vạch biên." />

## Pha bóng bắt đầu thế nào: giao bóng

Mỗi pha bóng bắt đầu bằng một quả giao bóng. Bạn giao **từ dưới lên**, đứng sau vạch cuối sân, đưa bóng **chéo góc** vào ô giao bóng của đối thủ, và bóng phải bay qua khỏi bếp. Mỗi người giao chỉ có một lần. Nếu bóng chạm lưới mà vẫn rơi đúng ô thì cứ đánh tiếp.

<Loop clip="serve-in" verdict="ok" caption="Giao từ bên phải vào ô giao bóng chéo góc, bóng vượt qua bếp rồi mới chạm đất. Giao hợp lệ." />

Đứng ở đâu, bóng chạm vạch thì sao, và khác nhau giữa giao bóng vô-lê với giao bóng thả nảy, bạn xem ở [luật giao bóng](/learn/serve-rules).

## Hai cú đầu phải để bóng nảy: luật hai lần nảy

Sau quả giao bóng, bên đỡ giao bóng phải chờ bóng nảy rồi mới đánh, sau đó bên giao bóng cũng phải để quả trả về nảy đất. Khi bóng đã nảy mỗi bên một lần, cả hai đội mới được vô-lê, tức là đánh bóng trên không trước khi bóng chạm đất. Luật này khiến bên giao bóng không thể giao xong là lao ngay lên lưới, và cũng là điều làm pickleball khác hẳn các môn khác.

<Loop clip="two-bounce-legal" verdict="ok" caption="Quả giao bóng nảy, quả trả giao bóng nảy, và cú vô-lê đầu tiên chỉ xuất hiện sau cú đánh thứ ba." />

Thêm ví dụ và hai lỗi hay gặp nhất, xem [luật hai lần nảy](/learn/two-bounce-rule).

## Không vô-lê trong bếp

Bếp là phần sân rộng 2.13 m ở mỗi bên lưới, nơi bạn không được vô-lê. Nếu chân bạn đang ở trong bếp hoặc giẫm lên vạch bếp mà đánh bóng trước khi bóng nảy, đó là lỗi. Sau cú vô-lê mà quán tính đẩy bạn vào bếp thì cũng là lỗi. Còn khi bóng đã nảy, bạn có thể bước vào bếp để đánh bất cứ lúc nào.

<Loop clip="kitchen-inside" verdict="fault" caption="Vô-lê khi một chân đang ở trong bếp. Đội đó thua pha bóng." />

Khi nào được vào bếp, giẫm lên vạch có tính không, xem ở [luật vùng bếp](/learn/kitchen-rule).

## Tính điểm: chỉ bên giao bóng được điểm

Phần lớn các trận dùng cách tính điểm khi giao bóng (side-out), nghĩa là **chỉ đội đang giao bóng mới ghi được điểm**. Đội nào đạt 11 điểm trước và dẫn cách biệt 2 điểm thì thắng. Khi đánh đôi, cả hai người trong đội đều được giao bóng, và quyền giao chỉ chuyển sang đội kia (đổi giao bóng) sau khi cả hai người đều đã thua một pha. Trước mỗi lần giao bạn hô ba con số, ví dụ 4-2-1, và ván nào cũng bắt đầu bằng 0-0-2.

Phần này lần đầu đọc có thể hơi rối. Dễ nhất là làm theo ví dụ mở đầu ván trong [cách tính điểm pickleball](/learn/scoring), từng quả giao một. Một số câu lạc bộ dùng [tính điểm mỗi pha](/learn/rally-scoring), pha nào cũng có người được điểm. Còn nếu chơi một đấu một, bạn xem [luật đánh đơn](/learn/singles-rules).

## Khi nào bạn mất pha bóng

Pha bóng kết thúc khi có người phạm lỗi. Đây là những lỗi hay gặp nhất:

- Đánh bóng ra ngoài sân, hoặc bóng không qua lưới
- Để bóng nảy hai lần bên phần sân mình rồi mới đánh trả
- Bóng chạm vào người hoặc quần áo của bạn trước khi chạm đất
- Chạm vào lưới hoặc cột lưới khi pha bóng chưa kết thúc
- Vi phạm luật giao bóng, luật hai lần nảy hoặc luật vùng bếp

Khi xử bóng trong hay ngoài, nhớ rằng **bóng chạm vạch là bóng trong**, trừ quả giao bóng rơi trúng vạch bếp. Bóng bạn nhìn không rõ cũng tính là trong.

<Loop clip="fault-on-the-line" verdict="ok" caption="Bóng rơi trúng vạch biên. Bóng trong, đánh tiếp." />

Danh sách đầy đủ nằm ở [các lỗi trong pickleball](/learn/faults).

## Một pha bóng từ đầu đến cuối

Ghép các luật lại, một pha bóng thường diễn ra như sau:

1. Người giao bóng hô điểm, rồi giao từ dưới lên vào ô giao bóng chéo góc.
2. Bên đỡ giao bóng để bóng nảy, đánh trả, rồi tiến lên gần vạch bếp.
3. Bên giao bóng để quả trả về nảy, đánh cú thứ ba, rồi từ từ tiến lên.
4. Từ cú thứ tư trở đi, cả hai đội đều được vô-lê, miễn là lúc vô-lê chân không chạm vào bếp.
5. Đánh cho đến khi có người phạm lỗi. Nếu bên giao bóng thắng pha bóng, họ được một điểm. Nếu bên đỡ giao bóng thắng, quyền giao chuyển sang người giao tiếp theo hoặc sang đội kia.

Người mới hay quên nhất là bước 2 và bước 3: hai cú đánh đầu tiên sau giao bóng luôn phải để bóng nảy. Ra sân nghe từ nào lạ, bạn tra ở [thuật ngữ pickleball](/learn/glossary). Còn mỗi năm luật đổi những gì thì có trong bài [luật pickleball mới](/learn/rule-changes).

<Open3D chapter="quiz" title="Thử kiểm tra bản thân" text="Xem từng pha bóng trên sân 3D và đoán xem là hợp lệ hay phạm lỗi. Trả lời xong sẽ có giải thích vì sao." />
`,
  faq: [
    {
      q: "Pickleball chơi đơn hay chơi đôi?",
      a: "Cả hai, luật gần như giống nhau và đánh đôi là phổ biến nhất. Khi đánh đơn, bạn chỉ hô hai con số thay vì ba, và người giao bóng đứng bên phải hay bên trái tùy theo điểm của chính mình.",
    },
    {
      q: "Sân pickleball rộng bao nhiêu mét?",
      a: "Sân pickleball dài 13.41 m và rộng 6.10 m (44 × 20 feet), bằng cỡ sân cầu lông đánh đôi. Lưới cao khoảng 91 cm ở hai bên và 86 cm ở giữa.",
    },
    {
      q: "Pickleball bao nhiêu điểm thì thắng?",
      a: "Phần lớn các ván đánh đến 11 điểm và phải thắng cách biệt 2 điểm. Một số giải đấu chơi đến 15 hoặc 21 điểm.",
    },
    {
      q: "Pickleball có được vô-lê không?",
      a: "Được, nhưng phải chờ bóng đã nảy mỗi bên một lần (luật hai lần nảy), và lúc vô-lê chân bạn không được chạm vào bếp hay vạch bếp.",
    },
    {
      q: "Luật pickleball trong bài này là bản nào?",
      a: "Bài viết theo sách luật USA Pickleball 2026, có bổ sung các thay đổi có hiệu lực từ ngày 1/1/2027. Cách chơi cơ bản ở hai bản giống nhau. Phần lớn câu lạc bộ và giải đấu dùng bộ luật này, nhưng một số giải có thể thêm quy định riêng.",
    },
  ],
};
