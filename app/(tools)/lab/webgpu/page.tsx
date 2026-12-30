import { Suspense } from "react";
import type { Metadata } from "next";
import WebGPULab from "@/components/lab/WebGPULab";

export const metadata: Metadata = {
  title: "WebGPU lab | PickleFun",
  // An internal test page: kept out of search.
  robots: { index: false, follow: false },
};

export default function WebGPULabPage() {
  // The lab reads its starting setup from the address, which is only known per request.
  return (
    <Suspense fallback={null}>
      <WebGPULab />
    </Suspense>
  );
}
