import type { Metadata } from "next";
import { Suspense } from "react";
import Scoreboard from "@/components/score/Scoreboard";

const TITLE = "匹克球計分器 | PickleFun";
const DESCRIPTION = "雙打匹克球現場計分：每球只按誰贏，自動報分（例如 4-2-1）、顯示誰發球站哪邊。可撤銷、存在手機、離線可用。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/score" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/score" },
  twitter: { title: TITLE, description: DESCRIPTION },
};

export default function ScorePage() {
  return (
    <main className="flex flex-1 flex-col bg-slate-950">
      <Suspense fallback={<p className="m-auto text-sm text-slate-400">載入計分器…</p>}>
        <Scoreboard />
      </Suspense>
    </main>
  );
}
