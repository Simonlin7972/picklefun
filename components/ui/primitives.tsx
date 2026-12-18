"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type AnimationEvent,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { layoutOf, type Layout } from "@/lib/sheet";
import { Check, Grip, X } from "./icons";

/*
 * The site's plain controls. They know nothing of the 3D lessons, so any page can use
 * them without loading the lessons' state.
 */

/*
 * Whether the last thing the person did was press a key, rather than touch or click. Focus
 * follows a popup in and back out only for them: on a touch screen, a focused button just
 * lights up for nothing.
 */
let usingKeys = false;
if (typeof window !== "undefined") {
  window.addEventListener("keydown", () => (usingKeys = true), true);
  window.addEventListener("pointerdown", () => (usingKeys = false), true);
}

/** Moves focus to an element, but only for someone using the keyboard. */
/**
 * Keeps a dropdown on screen after it closes, while it folds back into its button. Render the
 * menu while `shown`, and give it `fold` among its classes and `onAnimationEnd`; `closing` makes
 * it inert, so nothing in it can be reached on its way out.
 */
export function useFold(open: boolean) {
  const [held, setHeld] = useState(open);
  if (open && !held) setHeld(true);
  const closing = held && !open;
  return {
    shown: open || held,
    closing,
    fold: closing ? "menu-out pointer-events-none" : "menu-in",
    onAnimationEnd: (e: AnimationEvent) => {
      if (closing && e.target === e.currentTarget) setHeld(false);
    },
  };
}

export function focusForKeys(el: HTMLElement | null | undefined) {
  if (usingKeys) el?.focus({ preventScroll: true });
}

/**
 * Opens a native dialog. The browser puts focus on its first button, which on a touch screen
 * lights up the close button as the dialog appears, so for touch and clicks the focus is let go.
 */
export function showDialog(d: HTMLDialogElement) {
  d.showModal();
  if (!usingKeys) (document.activeElement as HTMLElement | null)?.blur();
}

/*
 * The button recipes, as class lists: give them a height, padding and text size where they are used.
 * Lime is the one primary action on a screen; its text is always slate-950.
 */
export const PRIMARY =
  "rounded-full bg-accent font-semibold text-on-accent transition hover:bg-accent-soft active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100";
export const SECONDARY = "rounded-full bg-fill-strong font-medium text-ink transition hover:bg-fill-hover active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100";
export const ICON_BUTTON = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fill-strong text-ink transition hover:bg-fill-hover";
/** A round control floating over the court or the game: the dark glass of the top bar. */
/*
 * Outlines. Anything that can be pressed or typed in has a 2px one; a container that cannot
 * (a panel, a popup, a notice) keeps 1px, so the thicker line reads as "this does something".
 * They are rings, drawn outside the box, so changing one never moves what is inside.
 */
export const OUTLINE = "ring-2 ring-hairline";
/** The outline of a chosen row or player. */
export const OUTLINE_PICKED = "ring-2 ring-accent";
/** A text field on a dark page. */
export const FIELD =
  "h-11 w-full min-w-0 rounded-xl bg-fill px-3 text-base text-ink ring-2 ring-hairline transition outline-none placeholder:text-ink-hint focus:bg-fill-strong focus:ring-accent";

export const GLASS_BUTTON = "flex shrink-0 items-center justify-center rounded-full bg-glass text-ink ring-2 ring-hairline backdrop-blur-md transition hover:bg-glass-hover active:scale-95";

/**
 * A page's main action, held at the bottom of the screen while a long page scrolls under it: the
 * page fades out above it and it clears the phone's home bar. Put it last in the page's column
 * (inside the form it submits); it sticks while that column is on screen. One per page.
 */
export function BottomBar({ children, className = "" }: { children: ReactNode; className?: string }) {
  // Solid behind the button, so a disabled (faded) one does not show the page through it; the fade sits above.
  return (
    <div
      className={`sticky bottom-0 z-10 flex flex-col gap-2 bg-page pt-2 pb-edge before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-8 before:bg-gradient-to-t before:from-page before:to-transparent ${className}`}
    >
      {children}
    </div>
  );
}

/** The ✕ at the top right of a dialog or sheet: a bare 44px circle that lights up under the pointer. */
export function CloseButton({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-body transition hover:bg-fill-strong hover:text-ink ${className}`}
    >
      <X className="h-4 w-4" />
    </button>
  );
}

/*
 * A phone shows one sheet at a time. Each open sheet goes on a pile; one that comes up over
 * another sends it down out of sight, where it keeps everything it had, and when the top one
 * goes the one below comes back up. The lesson sheet is under them all (useSheetsOpen).
 */
let sheetPile: readonly string[] = [];
const pileWatchers = new Set<() => void>();
const setPile = (next: readonly string[]) => {
  sheetPile = next;
  for (const watcher of pileWatchers) watcher();
};
const watchPile = (onChange: () => void) => {
  pileWatchers.add(onChange);
  return () => void pileWatchers.delete(onChange);
};
const readPile = () => sheetPile;
const NO_SHEETS: readonly string[] = [];

/** Puts a sheet on the pile while it is open, and says whether another sheet has come up over it. */
export function useStackedSheet(open: boolean): boolean {
  const id = useId();
  useEffect(() => {
    if (!open) return;
    setPile([...sheetPile.filter((s) => s !== id), id]);
    return () => setPile(sheetPile.filter((s) => s !== id));
  }, [open, id]);
  const pile = useSyncExternalStore(watchPile, readPile, () => NO_SHEETS);
  const at = pile.indexOf(id);
  return at !== -1 && at < pile.length - 1;
}

/** Whether any sheet is open, for the lesson sheet, which steps down under them all. */
export const useSheetsOpen = () => useSyncExternalStore(watchPile, () => sheetPile.length > 0, () => false);

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Opens and closes a native dialog as `open` says. Closing plays its way out (the `closing`
 * class, see globals.css) before the dialog really closes, and opening again on the way out
 * takes it straight back.
 */
function useDialog(ref: RefObject<HTMLDialogElement | null>, open: boolean, onShow?: (d: HTMLDialogElement) => void) {
  const show = useEffectEvent((d: HTMLDialogElement) => onShow?.(d));
  // A page left behind stays in the document, hidden (cacheComponents keeps it, see Next's
  // "Preserving UI state"), and its effects are cleaned up, which drops the timer below. A
  // dialog still open there, even one on its way out, would stay modal and invisible, and the
  // next page could not be touched at all. So it closes outright the moment its page hides;
  // the effect below opens it again if its page comes back with it open.
  useLayoutEffect(() => {
    const d = ref.current;
    return () => {
      d?.classList.remove("closing");
      if (d?.open) d.close();
    };
  }, [ref]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      d.classList.remove("closing");
      if (!d.open) {
        show(d);
        showDialog(d);
      }
      return;
    }
    if (!d.open) return;
    if (reducedMotion()) return void d.close();
    d.classList.add("closing");
    const finish = () => {
      if (!d.classList.contains("closing")) return;
      d.classList.remove("closing");
      d.close();
    };
    const onEnd = (e: globalThis.AnimationEvent) => {
      if (e.target === d) finish();
    };
    d.addEventListener("animationend", onEnd);
    // In case the animation never runs, as in a tab in the background.
    const late = setTimeout(finish, 400);
    return () => {
      d.removeEventListener("animationend", onEnd);
      clearTimeout(late);
    };
  }, [ref, open]);
}

/** What a native dialog does on its own, told to the page instead: Escape and a click on the dimmed page ask it to close. */
const dialogEvents = (onClose: () => void) => ({
  // Escape goes through the page, so the dialog can play its way out.
  onCancel: (e: SyntheticEvent) => {
    e.preventDefault();
    onClose();
  },
  onClose,
  // A click on the dimmed page lands on the dialog itself, outside its content box.
  onClick: (e: ReactMouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  },
});

/** A phone's sheet: along the bottom, where the thumb is, clear of the home bar. */
const SHEET_BOX =
  "sheet-in m-0 mx-auto mt-auto mb-[max(var(--edge),env(safe-area-inset-bottom))] max-h-[calc(100dvh-4rem)] w-[calc(100%-2*var(--edge))] max-w-lg";

const MODAL_WIDTH = { sm: "w-[min(92vw,22rem)]", md: "w-[min(92vw,26rem)]", lg: "w-[min(92vw,30rem)]" } as const;

/**
 * A popup over the page, as a native modal dialog, so focus and Escape are handled for free.
 * A wide screen has it in the middle; a phone has it as a sheet from the bottom.
 * Its buttons go in DialogActions, at its foot.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  size = "sm",
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  size?: keyof typeof MODAL_WIDTH;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const phone = useLayout() !== "desk";
  useDialog(ref, open);
  const lowered = useStackedSheet(open && phone);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      data-lowered={lowered || undefined}
      {...dialogEvents(onClose)}
      // The HUD lets clicks through to the court everywhere but its own controls, and a dialog
      // opened from inside it would inherit that, so it takes its clicks back.
      className={`pointer-events-auto rounded-2xl p-0 text-ink shadow-2xl shadow-black/40 ring-1 ring-hairline open:flex open:flex-col ${
        phone
          ? `${SHEET_BOX} bg-sheet backdrop:bg-scrim-sheet`
          : `dialog-in m-auto max-h-[min(85dvh,40rem)] bg-glass-dialog backdrop:bg-scrim backdrop:backdrop-blur-sm ${MODAL_WIDTH[size]}`
      } ${className}`}
    >
      {children}
    </dialog>
  );
}

/** A dialog's title, with a line under it and its ✕ if it has them. */
export function DialogHeader({
  id,
  title,
  sub,
  onClose,
  closeLabel = "",
}: {
  id: string;
  title: ReactNode;
  sub?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 id={id} className="text-lg leading-tight font-bold tracking-tight">
          {title}
        </h2>
        {sub && <p className="mt-1 text-sm text-ink-caption">{sub}</p>}
      </div>
      {onClose && <CloseButton label={closeLabel} onClick={onClose} className="-mt-2.5 -mr-2.5" />}
    </div>
  );
}

/** A dialog's buttons, at its foot: along the right on a wide screen, sharing the width equally on a phone. */
export function DialogActions({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex gap-2 md:justify-end max-md:*:flex-1 ${className}`}>{children}</div>;
}

/**
 * A page over the page, as a native modal dialog: focus stays in it, Escape closes it, and the
 * page behind does not scroll. Render it while it is open.
 */
export function FullScreenDialog({
  onClose,
  labelledBy,
  label,
  className = "",
  children,
}: {
  onClose: () => void;
  labelledBy?: string;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    showDialog(d);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (d.open) d.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`pointer-events-auto fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain p-0 text-ink backdrop:bg-transparent ${className}`}
    >
      {children}
    </dialog>
  );
}

const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

/** Which layout this screen gets: a phone upright ("sheet"), a phone on its side ("side"), or a wide screen ("desk"). */
export const useLayout = (): Layout =>
  useSyncExternalStore(subscribeResize, () => layoutOf(window.innerWidth, window.innerHeight), () => "desk");

/** A pull has to travel this far before it counts, so a tap stays a tap. */
export const PULL_START = 8;
/** A pull this far down lets the sheet go. */
const PULL_DISMISS = 72;

/** After a drag, the click that letting go would make is swallowed, so it does not also press whatever is under the finger. */
export function swallowNextClick() {
  const swallow = (click: globalThis.MouseEvent) => {
    click.stopPropagation();
    click.preventDefault();
  };
  window.addEventListener("click", swallow, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
}

/**
 * Follows a drag that starts on an element, on the window, so it carries on when the finger
 * leaves it. `move` hears how far it has gone from the start; `end` hears the same when it is let
 * go. A drag shorter than PULL_START never starts and leaves the tap alone.
 */
export function followDrag(down: ReactPointerEvent, move: (dy: number, e: PointerEvent) => void, end: (dy: number, e: PointerEvent) => void) {
  const startY = down.clientY;
  let started = false;
  const onMove = (e: PointerEvent) => {
    const dy = e.clientY - startY;
    if (!started && Math.abs(dy) < PULL_START) return;
    started = true;
    move(dy, e);
  };
  const onEnd = (e: PointerEvent) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onEnd);
    window.removeEventListener("pointercancel", onEnd);
    if (!started) return;
    swallowNextClick();
    end(e.clientY - startY, e);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onEnd);
  window.addEventListener("pointercancel", onEnd);
}

/**
 * A list put in order by hand. Each row that can move has a grip (ReorderGrip) to hold and pull
 * up or down; the rows it passes make way, and letting go moves it there. On a keyboard the arrow
 * keys on a grip move its row one place. The first `count` rows can move; any after them stay put.
 */
export function useReorder(count: number, onMove: (from: number, to: number) => void) {
  const rows = useRef<(HTMLElement | null)[]>([]);
  const [drag, setDrag] = useState<{ from: number; to: number; dy: number; pitch: number } | null>(null);
  const focusGrip = (i: number) => requestAnimationFrame(() => rows.current[i]?.querySelector<HTMLElement>("[data-grip]")?.focus());
  const row = (i: number) => (el: HTMLElement | null) => {
    rows.current[i] = el;
  };
  const grip = (i: number) => ({
    onPointerDown: (down: ReactPointerEvent) => {
      if (down.button !== 0) return;
      const [a, b] = rows.current;
      // One row's height plus the gap under it: how far a row travels to swap with its neighbour.
      const pitch = a && b ? b.getBoundingClientRect().top - a.getBoundingClientRect().top : (a?.offsetHeight ?? 44);
      const clamp = (dy: number) => Math.max(-i * pitch, Math.min((count - 1 - i) * pitch, dy));
      const place = (dy: number) => i + Math.round(clamp(dy) / pitch);
      followDrag(
        down,
        (dy) => setDrag({ from: i, to: place(dy), dy: clamp(dy), pitch }),
        (dy) => {
          setDrag(null);
          if (place(dy) !== i) onMove(i, place(dy));
        },
      );
    },
    onKeyDown: (e: ReactKeyboardEvent) => {
      const to = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1;
      if (to < 0 || to >= count) return;
      e.preventDefault();
      onMove(i, to);
      focusGrip(to);
    },
  });
  /** Where row `i` sits while another is being dragged past it. */
  const style = (i: number): CSSProperties | undefined => {
    if (!drag) return undefined;
    if (i === drag.from) return { transform: `translateY(${drag.dy}px)`, position: "relative", zIndex: 10 };
    const shift = drag.from < i && i <= drag.to ? -drag.pitch : drag.to <= i && i < drag.from ? drag.pitch : 0;
    return { transform: `translateY(${shift}px)`, transition: "transform var(--duration-menu-out) var(--ease-glide)" };
  };
  return { row, grip, style, dragging: drag?.from ?? null };
}

/** The ⋮⋮ to hold and drag a row by; spread `useReorder`'s `grip(i)` on it. */
export function ReorderGrip({ label, ...handlers }: { label: string } & ReturnType<ReturnType<typeof useReorder>["grip"]>) {
  return (
    <button
      type="button"
      data-grip
      aria-label={label}
      {...handlers}
      className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-ink-hint transition hover:bg-fill-strong hover:text-ink-caption active:cursor-grabbing"
    >
      <Grip className="h-5 w-5" />
    </button>
  );
}

/**
 * A sheet that comes up from the bottom of a phone, where the thumb reaches: a handle, a
 * title, and a short list under them. It closes on its ✕, a tap outside it, a pull down, or Escape.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  closeLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const lowered = useStackedSheet(open);
  useDialog(ref, open, (d) => {
    // A sheet that was pulled away last time starts back in its place, scrolled to the top.
    d.style.transform = d.style.transition = "";
    scroller.current?.scrollTo({ top: 0 });
  });

  // The handle is only for a sheet with more than fits, where it says there is more to pull up
  // and scroll; a short one goes without. Measured while it is open, as its rows come and go.
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = scroller.current;
    if (!open || !el) return;
    const measure = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    for (const child of Array.from(el.children)) watch.observe(child);
    measure();
    return () => watch.disconnect();
  }, [open]);

  // The sheet follows a pull down on its top.
  const onPull = (down: ReactPointerEvent) => {
    const d = ref.current;
    if (!d) return;
    followDrag(
      down,
      (dy) => {
        d.style.transition = "none";
        d.style.transform = `translateY(${Math.max(0, dy)}px)`;
      },
      (dy) => {
        if (dy > PULL_DISMISS) return onClose();
        d.style.transition = "transform 0.2s ease-out";
        d.style.transform = "";
      },
    );
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lowered={lowered || undefined}
      {...dialogEvents(onClose)}
      className={`${SHEET_BOX} pointer-events-auto flex-col bg-transparent p-0 text-ink backdrop:bg-scrim-sheet open:flex`}
    >
      {/* The handle floats just above the card, on the dimmed page. The ✕ is the button; the handle is the same thing for a finger. */}
      {scrolls && (
        <div aria-hidden onClick={onClose} onPointerDown={onPull} className="flex w-full shrink-0 touch-none justify-center pt-3 pb-2">
          <span className="h-1 w-10 rounded-full bg-white/60" />
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-sheet shadow-2xl shadow-black/40 ring-1 ring-hairline">
        <div className="flex shrink-0 touch-none items-center justify-between gap-3 pt-3 pr-1.5 pl-4" onPointerDown={onPull}>
          <h2 id={titleId} className="text-lg leading-tight font-bold">
            {title}
          </h2>
          <CloseButton label={closeLabel} onClick={onClose} />
        </div>
        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-1 pb-3">
          {children}
        </div>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Menus: a dropdown from their button on a wide screen, a sheet on a phone. */

/** The glass of a round or pill button in a top bar, lit while what it opens is open. */
/** A round glass icon button in a top bar (⋯, language, ?): 40px with a mouse, 44px on a touch screen. */
export const glassIconButton = (open: boolean) =>
  `flex h-10 w-10 shrink-0 items-center justify-center rounded-full pointer-coarse:h-11 pointer-coarse:w-11 ${glassTrigger(open)}`;

export const glassTrigger = (open: boolean) =>
  `text-ink ring-2 backdrop-blur-md transition ${open ? "bg-glass-hover ring-hairline-strong" : "bg-glass ring-hairline hover:bg-glass-hover"}`;

/** A row of a menu or a list to pick from. */
export const MENU_ROW =
  "flex h-10 w-full shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 text-left text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-accent pointer-coarse:h-11 max-md:h-11 max-md:text-base";
const ROW_IDLE = "text-ink-body hover:bg-fill-strong hover:text-ink focus-visible:bg-fill-strong";
const ROW_PICKED = "bg-accent text-on-accent";

/** A menu does things (`menuitem`); a list picks one of its options (`option`). */
type MenuKind = "menu" | "listbox";
/** `sheet`: the menu is a sheet on a phone, where a row that opens another sheet leaves it on the pile to come back to. */
const MenuContext = createContext<{ kind: MenuKind; close: () => void; sheet: boolean }>({ kind: "menu", close: () => {}, sheet: false });

const ITEM = "[data-menu-item]:not([disabled])";
/** The row the keyboard starts on: the one picked or the page in use, or else the first. */
const startRow = (list: HTMLElement | null) =>
  list?.querySelector<HTMLElement>(`${ITEM}[aria-selected="true"], ${ITEM}[aria-current]`) ?? list?.querySelector<HTMLElement>(ITEM);

/** The arrow keys move through the rows, Home and End to the ends, and Escape closes. */
function rowKeys(e: ReactKeyboardEvent<HTMLElement>, close: () => void, onTab: () => void) {
  const rows = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(ITEM));
  const at = rows.indexOf(document.activeElement as HTMLElement);
  const move = (i: number) => rows[(i + rows.length) % rows.length]?.focus();
  if (e.key === "ArrowDown" || e.key === "ArrowRight") move(at + 1);
  else if (e.key === "ArrowUp" || e.key === "ArrowLeft") move(at - 1);
  else if (e.key === "Home") move(0);
  else if (e.key === "End") move(rows.length - 1);
  else if (e.key === "Escape") close();
  else if (e.key === "Tab") return onTab();
  else return;
  e.preventDefault();
}

/** Closes a popup on a press anywhere outside `root`, or on Escape wherever the focus is. */
export function useDismiss(open: boolean, root: RefObject<HTMLElement | null>, onDismiss: (how: "away" | "escape") => void) {
  const dismiss = useEffectEvent(onDismiss);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) dismiss("away");
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss("escape");
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open, root]);
}

/** What a menu's button needs: spread it on the <button>. */
export type MenuButtonProps = {
  ref: RefObject<HTMLButtonElement | null>;
  type: "button";
  onClick: () => void;
  onKeyDown: (e: ReactKeyboardEvent) => void;
  "aria-haspopup": "dialog" | "menu" | "listbox";
  "aria-expanded": boolean;
  "aria-controls"?: string;
};

/**
 * A button that opens a menu or a list of options: dropped down from the button on a wide
 * screen, and in a sheet from the bottom on a phone. The rows are MenuItems; the menu closes
 * on a pick, a press outside it, or Escape, and the keyboard goes back to the button.
 */
export function Menu({
  label,
  closeLabel,
  kind = "menu",
  align = "right",
  caption = false,
  className = "relative",
  panelClassName = "min-w-56",
  sheetClassName = "",
  onOpenChange,
  button,
  children,
}: {
  /** The menu's name: the sheet's title, and what a screen reader calls the list. */
  label: string;
  closeLabel: string;
  kind?: MenuKind;
  /** Which edge of the button the dropdown lines up with. */
  align?: "left" | "right";
  /** Show the name in small type at the top of the dropdown. */
  caption?: boolean;
  /** Places the button, and must position it (relative, absolute or fixed) for the dropdown to hang below it. */
  className?: string;
  /** The dropdown's width. */
  panelClassName?: string;
  /** How the rows are laid out in the sheet. */
  sheetClassName?: string;
  /** Told each time the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  button: (props: MenuButtonProps, open: boolean) => ReactNode;
  children: ReactNode;
}) {
  const phone = useLayout() !== "desk";
  const [open, setOpen] = useState(false);
  const fold = useFold(open && !phone);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();

  const told = useRef(false);
  const tell = useEffectEvent((o: boolean) => onOpenChange?.(o));
  useEffect(() => {
    if (open === told.current) return;
    told.current = open;
    tell(open);
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    focusForKeys(trigger.current);
  }, []);
  const ctx = useMemo(() => ({ kind, close, sheet: false }), [kind, close]);

  useDismiss(open && !phone, root, (how) => (how === "escape" ? close() : setOpen(false)));
  // The keyboard opens on the row in use.
  useEffect(() => {
    if (open && !phone) focusForKeys(startRow(list.current));
  }, [open, phone]);

  const props: MenuButtonProps = {
    ref: trigger,
    type: "button",
    onClick: () => setOpen((o) => !o),
    onKeyDown: (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      setOpen(true);
    },
    "aria-haspopup": phone ? "dialog" : kind,
    "aria-expanded": open,
    "aria-controls": phone ? undefined : `${id}-list`,
  };

  return (
    <div ref={root} className={className}>
      {button(props, open)}
      {!phone && fold.shown && (
        <MenuContext value={ctx}>
          <div
            ref={list}
            id={`${id}-list`}
            role={kind}
            aria-label={label}
            inert={fold.closing}
            onAnimationEnd={fold.onAnimationEnd}
            // A dropdown closes behind the keyboard as it moves on.
            onKeyDown={(e) => rowKeys(e, close, () => setOpen(false))}
            className={`${fold.fold} absolute top-full z-40 mt-2 ${align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"} flex max-h-[calc(100dvh-6rem-env(safe-area-inset-top))] flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-2xl bg-glass-popover p-1.5 shadow-xl shadow-black/30 ring-1 ring-hairline backdrop-blur-md ${panelClassName}`}
          >
            {caption && (
              <div aria-hidden className="px-3 pt-1.5 pb-1 text-xs font-medium text-ink-caption">
                {label}
              </div>
            )}
            {children}
          </div>
        </MenuContext>
      )}
      {phone && (
        <SheetMenu open={open} onClose={() => setOpen(false)} label={label} closeLabel={closeLabel} kind={kind} className={sheetClassName}>
          {children}
        </SheetMenu>
      )}
    </div>
  );
}

/** A menu or list of options in a sheet from the bottom, for a phone, opened by whatever needs it. */
export function SheetMenu({
  open,
  onClose,
  label,
  closeLabel,
  kind = "menu",
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  closeLabel: string;
  kind?: MenuKind;
  className?: string;
  children: ReactNode;
}) {
  const list = useRef<HTMLDivElement>(null);
  const ctx = useMemo(() => ({ kind, close: onClose, sheet: true }), [kind, onClose]);
  // The keyboard starts on the row in use. The sheet itself takes the focus back to its button when it closes.
  useEffect(() => {
    if (open) focusForKeys(startRow(list.current));
  }, [open]);
  return (
    <BottomSheet open={open} onClose={onClose} title={label} closeLabel={closeLabel}>
      <MenuContext value={ctx}>
        {/* Tab carries on to the sheet's ✕. */}
        <div ref={list} role={kind} aria-label={label} onKeyDown={(e) => rowKeys(e, onClose, () => {})} className={`flex flex-col gap-0.5 ${className}`}>
          {children}
        </div>
      </MenuContext>
    </BottomSheet>
  );
}

/**
 * A row of a Menu or SheetMenu. In a list of options it is picked or not, and the picked one
 * is lit with a ✓; in a menu it does something, links somewhere, or switches (`checked`).
 * Choosing it closes the menu first, unless `keepOpen`, or unless it `opens` a sheet over a
 * phone's menu sheet: then the menu waits below and comes back when that sheet closes.
 */
export function MenuItem({
  onSelect,
  href,
  target,
  rel,
  selected,
  checked,
  current,
  keepOpen,
  opens,
  lang,
  className = "",
  children,
}: {
  onSelect?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  /** In a list of options: whether this is the one picked. */
  selected?: boolean;
  /** A switch in a menu: whether it is on. */
  checked?: boolean;
  /** A link to the page already showing. */
  current?: boolean;
  keepOpen?: boolean;
  /**
   * Opens a dialog of its own: on a phone a sheet over the menu's sheet, and closing it lands back
   * in the menu. "page" opens a page of its own (a FullScreenDialog, such as 球友戰績): the menu
   * closes as it opens, so its back button lands on the page underneath, not on the menu.
   */
  opens?: boolean | "page";
  lang?: string;
  className?: string;
  children: ReactNode;
}) {
  const { kind, close, sheet } = useContext(MenuContext);
  const option = kind === "listbox";
  const props = {
    role: option ? "option" : checked !== undefined ? "menuitemcheckbox" : "menuitem",
    "data-menu-item": "",
    "aria-selected": option ? Boolean(selected) : undefined,
    "aria-checked": checked,
    "aria-current": current ? ("page" as const) : undefined,
    "aria-haspopup": opens ? ("dialog" as const) : undefined,
    lang,
    onClick: () => {
      if (!keepOpen && !(opens === true && sheet)) close();
      onSelect?.();
    },
    className: `${MENU_ROW} ${selected ? ROW_PICKED : ROW_IDLE} ${className}`,
  };
  const body = option ? (
    <>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {selected && <Check className="h-4 w-4 shrink-0" />}
    </>
  ) : (
    children
  );
  if (href)
    return (
      <Link href={href} target={target} rel={rel} {...props}>
        {body}
      </Link>
    );
  return (
    <button type="button" {...props}>
      {body}
    </button>
  );
}

/** A line between groups of a menu's rows. */
export function MenuSeparator({ className = "" }: { className?: string }) {
  return <div role="separator" className={`mx-2 my-1 h-px shrink-0 bg-fill-strong ${className}`} />;
}

/** Two or more mutually exclusive options shown as one pill. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
}) {
  const index = options.findIndex((o) => o.value === value);
  return (
    <div className="relative flex rounded-xl bg-fill p-1">
      {/* The white block under the picked option slides across to the next one picked. All options are the same width, so it moves a whole width per step. */}
      {index >= 0 && (
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 rounded-lg bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
        />
      )}
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`relative h-9 min-w-0 flex-1 basis-0 rounded-lg px-2 text-sm font-medium transition-colors duration-300 pointer-coarse:h-11 ${
            value === o.value ? "text-on-accent" : "text-ink-secondary hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** An on/off switch drawn inside a menu row, so the state reads at a glance. */
export function Switch({ on }: { on: boolean }) {
  return (
    <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-accent" : "bg-fill-hover"}`} aria-hidden>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
  );
}
