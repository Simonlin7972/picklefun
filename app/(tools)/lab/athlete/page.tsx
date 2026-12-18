import type { Metadata } from "next";
import AthleteLab from "@/components/lab/AthleteLab";

export const metadata: Metadata = {
  title: "Athlete lab | PickleFun",
  // An internal test page: kept out of search.
  robots: { index: false, follow: false },
};

export default function AthleteLabPage() {
  return <AthleteLab />;
}
