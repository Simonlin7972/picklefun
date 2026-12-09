"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
 * The site's plain controls. They know nothing of the 3D lessons, so any page can use
 * them without loading the lessons' state.
 */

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
    if (open && !d.open) d.showModal();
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
      className={`dialog-in pointer-events-auto text-white shadow-2xl shadow-black/40 ring-1 ring-white/10 backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm ${className}`}
    >
      {children}
    </dialog>
  );
}

/** Two or more mutually exclusive options shown as one pill. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex rounded-xl bg-white/5 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`h-9 flex-1 rounded-lg px-2 text-sm font-medium transition pointer-coarse:h-11 ${
            value === o.value ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"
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
    <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-lime-300" : "bg-white/20"}`} aria-hidden>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
  );
}
