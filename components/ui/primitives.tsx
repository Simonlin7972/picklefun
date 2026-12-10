"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type AnimationEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { layoutOf, type Layout } from "@/lib/sheet";
import { X } from "./icons";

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
export const GLASS_BUTTON = "flex shrink-0 items-center justify-center rounded-full bg-glass text-ink ring-1 ring-hairline backdrop-blur-md transition hover:bg-glass-hover active:scale-95";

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

/** A popup over the page: a native modal dialog, so focus and Escape are handled for free. */
export function Modal({
  open,
  onClose,
  labelledBy,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) showDialog(d);
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      // The HUD lets clicks through to the court everywhere but its own controls, and a dialog
      // opened from inside it would inherit that, so it takes its clicks back.
      // A click on the backdrop lands on the dialog itself, outside its content box.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`dialog-in pointer-events-auto text-ink shadow-2xl shadow-black/40 ring-1 ring-hairline backdrop:bg-scrim backdrop:backdrop-blur-sm ${className}`}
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

/** A pull on the sheet's top has to travel this far before it counts, so a tap there stays a tap. */
const PULL_START = 8;
/** A pull this far down lets the sheet go. */
const PULL_DISMISS = 72;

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

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      // A sheet that was pulled away last time starts back in its place.
      d.style.transform = d.style.transition = "";
      showDialog(d);
    }
    if (!open && d.open) d.close();
  }, [open]);

  // The handle is only for a sheet with more than fits, where it says there is more to pull up
  // and scroll; a short one goes without. Measured while it is open, as its rows come and go.
  const scroller = useRef<HTMLDivElement>(null);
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

  // The sheet follows a pull on its top. The pull is followed on the window, so it carries on when the finger leaves the sheet.
  const onPull = (down: ReactPointerEvent) => {
    const d = ref.current;
    if (!d) return;
    const startY = down.clientY;
    let dy = 0;
    const move = (e: PointerEvent) => {
      dy = Math.max(0, e.clientY - startY);
      if (dy < PULL_START) return;
      d.style.transition = "none";
      d.style.transform = `translateY(${dy}px)`;
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (dy < PULL_START) return;
      // Letting go must not also press whatever is under the finger.
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
      if (dy > PULL_DISMISS) return onClose();
      d.style.transition = "transform 0.2s ease-out";
      d.style.transform = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the dimmed page lands on the dialog itself, outside its content.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="sheet-in pointer-events-auto m-0 mx-auto mt-auto mb-[max(var(--edge),env(safe-area-inset-bottom))] max-h-[calc(100dvh-4rem)] w-[calc(100%-2*var(--edge))] max-w-none flex-col bg-transparent md:max-w-lg p-0 text-ink backdrop:bg-scrim open:flex"
    >
      {/* The handle floats just above the card, on the dimmed page. The ✕ is the button; the handle is the same thing for a finger. */}
      {scrolls && (
        <div aria-hidden onClick={onClose} onPointerDown={onPull} className="flex w-full shrink-0 touch-none justify-center pt-3 pb-2">
          <span className="h-1 w-10 rounded-full bg-white/60" />
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-slate-900 shadow-2xl shadow-black/40 ring-1 ring-hairline">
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
