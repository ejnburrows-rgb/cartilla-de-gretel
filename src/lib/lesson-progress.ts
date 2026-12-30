import { learnerStorageKey } from "./learner-storage";
import { getStudentSession } from "./student-session";
import { useEffect, useState } from "react";

const KEY = "cartilla.lesson-progress.v1";
const SKIP_KEY = "cartilla.demo.skip-lessons";

function read(): Set<number> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(learnerStorageKey(KEY));
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as number[];
    return new Set(arr.filter((n) => Number.isFinite(n)));
  } catch {
    return new Set();
  }
}

function write(set: Set<number>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(learnerStorageKey(KEY), JSON.stringify([...set].sort((a, b) => a - b)));
    window.dispatchEvent(new Event("cartilla:lesson-progress"));
  } catch {
    /* ignore */
  }
}

export function isLessonCompleted(n: number): boolean {
  return read().has(n);
}

/** In interactive demo sessions, allow skipping directly to any lesson 1–24 unless explicitly turned off. */
export function isDemoSkipEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (import.meta.env.MODE === "test") return false;
  try {
    const val = localStorage.getItem(SKIP_KEY);
    if (val === "false") return false;
    return true;
  } catch {
    return true;
  }
}

export function setDemoSkipEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SKIP_KEY, enabled ? "true" : "false");
    window.dispatchEvent(new Event("cartilla:lesson-progress"));
  } catch {
    /* ignore */
  }
}

/** Demonstration mode: every lesson and Workbook page can be opened without
 * marking any exercise complete. A signed-in real student keeps the normal
 * sequential progression even when VITE_CRM_REVIEW is enabled. */
export function isDemoNavigationEnabled(): boolean {
  return isDemoSkipEnabled() && !getStudentSession();
}

/** Demo sessions expose every lesson; signed-in real students keep the sequential rule. */
export function isLessonUnlocked(n: number): boolean {
  if (!getStudentSession()) {
    if (
      import.meta.env.VITE_CRM_REVIEW === "true" &&
      import.meta.env.MODE !== "test"
    ) {
      return true;
    }
    if (isDemoNavigationEnabled()) return true;
  }
  if (n <= 1) return true;
  return read().has(n - 1);
}

export function hydrateLessonProgress(completedLessons: number[]) {
  write(new Set(completedLessons.filter((n) => Number.isFinite(n) && n > 0)));
}

export function markLessonCompleted(n: number) {
  const s = read();
  s.add(n);
  write(s);
}
export function resetProgress() {
  write(new Set());
  writePages({});
}

/* ── Page-level completion (same progress model, finer grain) ──────────────
 * Records which required workbook activities of a printed page the student
 * finished, keyed by printed page number. Fed only by the existing
 * `activity:complete` events of the workbook activities (see page-completion.ts). */
const PAGE_KEY = "cartilla.page-completion.v1";

function readPages(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(learnerStorageKey(PAGE_KEY));
    const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writePages(value: Record<string, string[]>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(learnerStorageKey(PAGE_KEY), JSON.stringify(value));
    window.dispatchEvent(new Event("cartilla:lesson-progress"));
  } catch {
    /* ignore */
  }
}

// The two E activities now require an additional answer. Keep previous
// records and individual marks intact, but only accept current completion.
function completionKey(pageNumber: number) {
  return pageNumber === 10 || pageNumber === 11 ? `${pageNumber}:elote` : String(pageNumber);
}

export function getCompletedPageActivities(pageNumber: number): string[] {
  const list = readPages()[completionKey(pageNumber)];
  return Array.isArray(list) ? list.filter((id) => typeof id === "string") : [];
}

export function markPageActivityCompleted(pageNumber: number, activityId: string) {
  const all = readPages();
  const rawList = all[completionKey(pageNumber)];
  const list = new Set(Array.isArray(rawList) ? rawList : []);
  if (list.has(activityId)) return;
  list.add(activityId);
  all[completionKey(pageNumber)] = [...list];
  writePages(all);
}

export function unmarkPageActivityCompleted(pageNumber: number, activityId: string) {
  const all = readPages();
  const rawList = all[completionKey(pageNumber)];
  const list = Array.isArray(rawList) ? rawList : [];
  if (!list.includes(activityId)) return;
  all[completionKey(pageNumber)] = list.filter((id) => id !== activityId);
  writePages(all);
}

export function useLessonProgress() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const h = () => setTick((t) => t + 1);
    window.addEventListener("storage", h);
    window.addEventListener("cartilla:student-session", h);
    window.addEventListener("cartilla:lesson-progress", h);
    return () => {
      window.removeEventListener("storage", h);
      window.removeEventListener("cartilla:student-session", h);
      window.removeEventListener("cartilla:lesson-progress", h);
    };
  }, []);
  return {
    completed: read(),
    isCompleted: (n: number) => read().has(n),
    isUnlocked: isLessonUnlocked,
    markCompleted: markLessonCompleted,
    reset: resetProgress,
  };
}
