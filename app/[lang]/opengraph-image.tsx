import { tr } from "@/lib/i18n";
import { shareCard } from "@/lib/shareCard";
import { HOME_SHARE } from "@/lib/shareCopy";
import { shareLang, shareMeta, shareWords } from "@/lib/shareRoute";

type Props = { params: Promise<{ lang: string }> };

export async function generateImageMetadata({ params }: Props) {
  return shareMeta(tr(HOME_SHARE.alt, await shareLang(params)));
}

export default async function Image({ params }: Props) {
  return shareCard({ photo: "assets/og/home.jpg", shift: 170, ...shareWords(HOME_SHARE, await shareLang(params)) });
}
