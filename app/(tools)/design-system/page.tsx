import type { Metadata } from "next";
import DesignSystem from "@/components/design-system/DesignSystem";

export const metadata: Metadata = {
  title: "Design System | PickleFun",
  // An internal page: kept out of search.
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return <DesignSystem />;
}
