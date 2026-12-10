"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { ServiceSwitcher } from "@/components/ui/ServiceSwitcher";
import { ICON_BUTTON, Modal, PRIMARY, SECONDARY } from "@/components/ui/primitives";

/** The page behind the scoreboard: the loading screen's dark glow, since there is no court behind it. */
export const PAGE = "bg-[radial-gradient(ellipse_at_top,var(--color-page-glow)_0%,var(--color-page)_70%)] text-ink";

/** A panel: faint glass, as the lesson panels are. */
export const PANEL = "rounded-2xl bg-fill ring-1 ring-hairline";

/** A text field on the dark page. */
export const FIELD =
  "h-11 w-full min-w-0 rounded-xl bg-fill px-3 text-base text-ink ring-1 ring-hairline transition outline-none placeholder:text-ink-hint focus:bg-fill-strong focus:ring-accent/60";

// The buttons are the site's own, shared with the 3D lessons and the game.
export { ICON_BUTTON, PRIMARY, SECONDARY };

/**
 * The site's mark, as it sits in the corner of the 3D lessons. On a phone it links back to them;
 * with a title, a wider screen shows the brand in full, which switches between the services.
 */
export function Brand({ title }: { title?: string }) {
  const shape = title ? "gap-2 rounded-2xl py-2 pr-3.5 pl-2.5" : "h-11 w-11 justify-center rounded-full";
  const mark = (
    <Link
      href="/"
      aria-label="回到 PickleFun 3D 教學"
      className={`flex shrink-0 items-center bg-glass ring-1 ring-hairline backdrop-blur-md transition hover:bg-glass-hover ${shape} ${title ? "md:hidden" : ""}`}
    >
      <Logo className="h-7 w-7 shrink-0" />
      {title && <span className="text-sm font-semibold text-ink-body">{title}</span>}
    </Link>
  );
  if (!title) return mark;
  // On a wider screen it sits in the screen's top-left corner, as in the other services, and an
  // empty row of its height keeps the page's column clear of it.
  return (
    <>
      {mark}
      <span aria-hidden className="hidden h-12 md:block" />
      <ServiceSwitcher current="score" className="fixed left-[var(--edge)] top-[var(--edge)] z-30 hidden md:block" />
    </>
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
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="m-auto w-[min(92vw,22rem)] rounded-2xl bg-glass-dialog p-0">
      <div className="flex flex-col gap-4 p-5">
        <h2 id={titleId} className="text-base font-bold">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-ink-secondary">{children}</p>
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
            className="h-11 rounded-full bg-danger px-5 text-sm font-semibold text-ink transition hover:bg-fault"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
