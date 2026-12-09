"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { Modal } from "@/components/ui/primitives";

/** The page behind the scoreboard: the loading screen's dark glow, since there is no court behind it. */
export const PAGE = "bg-[radial-gradient(ellipse_at_top,#1e293b_0%,#020617_70%)] text-white";

/** A panel: faint glass, as the lesson panels are. */
export const PANEL = "rounded-2xl bg-white/5 ring-1 ring-white/10";

/** A text field on the dark page. */
export const FIELD =
  "h-11 w-full min-w-0 rounded-xl bg-white/5 px-3 text-base text-white ring-1 ring-white/10 transition outline-none placeholder:text-slate-500 focus:bg-white/10 focus:ring-lime-300/60";

export const PRIMARY = "rounded-full bg-lime-300 font-semibold text-slate-950 transition hover:bg-lime-200 active:scale-[0.98]";
export const SECONDARY = "rounded-full bg-white/10 font-medium text-white transition hover:bg-white/20 active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100";
export const ICON_BUTTON = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20";

/** The site's mark, as it sits in the corner of the 3D lessons, linking back to them. */
export function Brand({ title }: { title?: string }) {
  return (
    <Link href="/" aria-label="回到 PickleFun 3D 教學" className="flex shrink-0 items-center gap-2.5 rounded-2xl bg-slate-950/70 px-3 py-2 ring-1 ring-white/10 backdrop-blur-md transition hover:bg-slate-900/80">
      <Logo className="h-7 w-7 shrink-0" />
      <span className="font-brand text-xl leading-none font-extrabold text-white">
        Pickle<span className="text-lime-300">Fun</span>
      </span>
      {title && <span className="text-sm font-semibold text-slate-300">{title}</span>}
    </Link>
  );
}

/** Asks before something that ends a match, in the site's own dialog rather than the browser's. */
export function Confirm({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="m-auto w-[min(92vw,22rem)] rounded-2xl bg-slate-950/95 p-0">
      <div className="flex flex-col gap-4 p-5">
        <h2 id={titleId} className="text-base font-bold">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-slate-300">{children}</p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={`${SECONDARY} h-11 px-5 text-sm`}>
            取消
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onConfirm();
            }}
            className="h-11 rounded-full bg-red-500 px-5 text-sm font-semibold text-white transition hover:bg-red-400"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
