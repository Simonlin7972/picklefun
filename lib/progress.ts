import { create } from "zustand";
import { LESSONS } from "./chapters";
import type { ChapterId } from "./store";

const KEY = "picklefun.progress";

type Progress = {
  /** The lesson chapters seen through, in the order they were finished. */
  done: ChapterId[];
  /** Reads what this browser saved. Called once the page is running, so the server-drawn page matches. */
  load: () => void;
  mark: (chapter: ChapterId) => void;
  reset: () => void;
};

function save(done: ChapterId[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(done));
  } catch {
    // Storage blocked: progress lasts for this visit.
  }
}

/** Which lesson chapters the visitor has finished, kept in the browser. */
export const useProgress = create<Progress>((set, get) => ({
  done: [],
  load: () => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) set({ done: LESSONS.filter((id) => saved.includes(id)) });
    } catch {
      // Nothing readable saved: start from nothing.
    }
  },
  mark: (chapter) => {
    const { done } = get();
    if (!LESSONS.includes(chapter) || done.includes(chapter)) return;
    const next = [...done, chapter];
    set({ done: next });
    save(next);
  },
  reset: () => {
    set({ done: [] });
    save([]);
  },
}));
