import { SHARE_SIZE, shareCard } from "@/lib/shareCard";

export const alt = "手指匹克遊戲：在台北 101 頂樓球場，滑動手指把匹克球打回去";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ photo: "game.jpg", shift: 150, title: "手指匹克遊戲", line: "滑動手指，把球打回去", note: "單打或雙打・三種難度・手機打開就能玩" });
}
