import { SHARE_SIZE, shareCard } from "@/lib/shareCard";

export const alt = "匹克球即時計分器：手機上的計分畫面，報分 2-1-1、誰發球站哪邊，背景是頂樓球場";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ photo: "score.jpg", shift: -110, phone: "score-phone.jpg", title: "即時計分器", line: "每球按誰贏，自動報分", note: "雙打發球順序・誰站哪邊・離線也能用" });
}
