import { create } from "zustand";

const KEY = "picklefun.onboarding";

/** What the visitor said they came for on their first visit, or that they skipped the question. */
export type Intent = "new" | "knows" | "score" | "skip";
const INTENTS: Intent[] = ["new", "knows", "score", "skip"];

type Saved = { intent?: Intent; tapped?: boolean; dragged?: boolean };

type Onboarding = Saved & {
  /** False until this browser's record is read, so nothing shows on a guess. */
  loaded: boolean;
  /** The visitor reset their progress during this visit and is starting over. */
  restarted: boolean;
  load: () => void;
  choose: (intent: Intent) => void;
  /** The visitor has opened a part of the court. */
  tapDone: () => void;
  /** The visitor has turned the court, or the hint about it has had its turn. */
  dragDone: () => void;
  /** Forgets all of it, so the next look at the court is a first visit again. */
  reset: () => void;
};

function save({ intent, tapped, dragged }: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ intent, tapped, dragged }));
  } catch {
    // Storage blocked: the welcome comes back next visit.
  }
}

/**
 * The first visit's welcome and the hints on the court, remembered in the browser so each
 * shows once.
 */
export const useOnboarding = create<Onboarding>((set, get) => ({
  loaded: false,
  restarted: false,
  load: () => {
    const next: Saved = {};
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      if (raw && typeof raw === "object") {
        const r = raw as Record<string, unknown>;
        if (INTENTS.includes(r.intent as Intent)) next.intent = r.intent as Intent;
        if (r.tapped === true) next.tapped = true;
        if (r.dragged === true) next.dragged = true;
      }
    } catch {
      // Nothing readable saved: a first visit.
    }
    set({ ...next, loaded: true });
  },
  choose: (intent) => {
    set({ intent });
    save({ ...get(), intent });
  },
  tapDone: () => {
    if (get().tapped) return;
    set({ tapped: true });
    save({ ...get(), tapped: true });
  },
  dragDone: () => {
    if (get().dragged) return;
    set({ dragged: true });
    save({ ...get(), dragged: true });
  },
  reset: () => {
    set({ intent: undefined, tapped: undefined, dragged: undefined, restarted: true });
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Storage blocked: nothing was kept anyway.
    }
  },
}));

/**
 * The address the page was opened at, read once when this module loads in the browser,
 * before anything tidies the address. A visitor sent to a particular chapter or
 * demonstration (from an article, a shared link) already knows what they came for, and one
 * sent back by Stripe after buying a coffee (`sponsor`) has been here before.
 */
const arrival = typeof window === "undefined" ? "" : window.location.search;
export const arrivedWithTarget = () => {
  const q = new URLSearchParams(arrival);
  return ["ch", "zone", "demo", "sponsor"].some((k) => q.has(k));
};
