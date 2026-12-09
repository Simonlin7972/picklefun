"use client";

import { Printer } from "./icons";

/** Opens the browser's print dialog, where the card can also be saved as a PDF. */
export function PrintButton({ label, className }: { label: string; className: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
