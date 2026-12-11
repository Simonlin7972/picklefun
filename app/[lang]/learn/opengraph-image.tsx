import { tr } from "@/lib/i18n";
import { shareCard } from "@/lib/shareCard";
import { LEARN_SHARE } from "@/lib/shareCopy";
import { shareLang, shareMeta, shareWords } from "@/lib/shareRoute";

type Props = { params: Promise<{ lang: string }> };

export async function generateImageMetadata({ params }: Props) {
  return shareMeta(tr(LEARN_SHARE.alt, await shareLang(params)));
}

export default async function Image({ params }: Props) {
  return shareCard({ photo: "public/learn/media/two-bounce-legal.jpg", shift: 250, ...shareWords(LEARN_SHARE, await shareLang(params)) });
}
