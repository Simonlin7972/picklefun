"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { ServiceSwitcher } from "@/components/ui/ServiceSwitcher";
import { DialogActions, DialogHeader, FullScreenDialog, ICON_BUTTON, Modal, PRIMARY, SECONDARY } from "@/components/ui/primitives";
import { ChevronLeft } from "@/components/ui/icons";
import type { Text } from "@/lib/i18n";
import type { Level } from "@/lib/rotation";
import { COMMON } from "./copy/common";
import { useText } from "./i18n";

/** The page behind the scoreboard: the loading screen's dark glow, since there is no court behind it. */
export const PAGE = "bg-[radial-gradient(ellipse_at_top,var(--color-page-glow)_0%,var(--color-page)_70%)] text-ink";

/** A panel: faint glass, as the lesson panels are. */
export const PANEL = "rounded-2xl bg-fill ring-1 ring-hairline";

/** A text field on the dark page. */
export const FIELD =
  "h-11 w-full min-w-0 rounded-xl bg-fill px-3 text-base text-ink ring-1 ring-hairline transition outline-none placeholder:text-ink-hint focus:bg-fill-strong focus:ring-accent/60";

/** A menu row's icon and words, as the lesson's ⋯ menu lays them out (design system: 選單列). */
export const MENU_ICON = "h-4 w-4 shrink-0 text-ink-caption";
export const MENU_LABEL = "min-w-0 flex-1 truncate";

// The buttons are the site's own, shared with the 3D lessons and the game.
export { ICON_BUTTON, PRIMARY, SECONDARY };

/**
 * The brand in the corner, as in the other services. With a title it is the service switcher:
 * on a phone at the top of the page's column, on a wider screen in the screen's top-left corner,
 * with an empty row of its height keeping the column clear of it. Without one (during a match)
 * it is the bare ball, back to the 3D lessons.
 */
export function Brand({ title }: { title?: string }) {
  const t = useText();
  if (title)
    return (
      <>
        <span aria-hidden className="hidden h-12 md:block" />
        <ServiceSwitcher current="score" className="relative w-fit md:fixed md:left-[var(--edge)] md:top-[var(--edge)] md:z-30" />
      </>
    );
  return (
    <Link
      href="/"
      aria-label={t(COMMON.toLessons)}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-glass ring-1 ring-hairline backdrop-blur-md transition hover:bg-glass-hover"
    >
      <Logo className="h-7 w-7 shrink-0" />
    </Link>
  );
}

/** Asks before something that ends a match, in the site's own dialog rather than the browser's. */
export function Confirm({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  /** The button that keeps things as they are, when 取消 would read as the risky choice. */
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const t = useText();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-5">
        <DialogHeader id={titleId} title={title} />
        <p className="text-sm leading-relaxed text-ink-secondary">{children}</p>
        <DialogActions>
          <button type="button" onClick={onClose} className={`${SECONDARY} h-11 px-5 text-sm`}>
            {cancelLabel ?? t(COMMON.cancel)}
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
        </DialogActions>
      </div>
    </Modal>
  );
}

/** The short name of a level, as on its chip. */
export const LEVEL_LABEL: Record<Level, Text> = { 1: COMMON.level1, 2: COMMON.level2, 3: COMMON.level3 };
const LEVEL_TONE: Record<Level, string> = { 1: "bg-ok/15 text-ok", 2: "bg-fill-strong text-ink-body", 3: "bg-amber-400/15 text-amber-300" };
/** Each tap moves on to the next; the first tap on someone not yet rated marks them new, the commonest reason to rate. */
const NEXT_LEVEL: Record<Level, Level> = { 1: 2, 2: 3, 3: 1 };

/** How well someone plays, as a small tag to tap through 新手 → 中等 → 強. Not rated reads 程度. */
export function LevelChip({ name, level, onChange }: { name: string; level?: Level; onChange: (level: Level) => void }) {
  const t = useText();
  return (
    <button
      type="button"
      onClick={() => onChange(level ? NEXT_LEVEL[level] : 1)}
      aria-label={t(COMMON.levelOf, { name, level: t(level ? LEVEL_LABEL[level] : COMMON.notSet) })}
      className={`h-8 min-w-12 shrink-0 rounded-full px-2 text-xs font-bold transition ${level ? LEVEL_TONE[level] : "text-ink-hint ring-1 ring-hairline hover:text-ink-caption"}`}
    >
      {t(level ? LEVEL_LABEL[level] : COMMON.level)}
    </button>
  );
}

/** A page of its own over the current one, reached from a button or the ⋯ menu, with 返回 at the top. */
export function SubPage({
  title,
  hint,
  onClose,
  action,
  children,
}: {
  title: string;
  hint?: ReactNode;
  onClose: () => void;
  /** A small button at the top right, such as 管理. */
  action?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const t = useText();
  return (
    <FullScreenDialog onClose={onClose} labelledBy={titleId} className={PAGE}>
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-edge pt-edge">
        <header className="flex items-center justify-between gap-2">
          <button type="button" onClick={onClose} className={`${SECONDARY} flex h-11 items-center gap-1 pr-4 pl-2 text-sm`}>
            <ChevronLeft className="h-5 w-5" />
            {t(COMMON.back)}
          </button>
          {action}
        </header>
        <h1 id={titleId} className="mt-5 text-2xl leading-tight font-bold tracking-tight">
          {title}
        </h1>
        {hint && <p className="mt-1 text-sm text-ink-caption">{hint}</p>}
        {children}
      </div>
    </FullScreenDialog>
  );
}
