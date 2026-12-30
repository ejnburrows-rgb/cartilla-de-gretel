import { useCallback, useEffect, useState, type RefObject } from "react";

/** Full Page is the Workbook view; Digital Focus is an optional reading aid. */
const STORAGE_KEY = "cartilla.workbook-focus.v1";

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

/** The page's printed parts in reading order; each step is one group of elements. */
export function focusSteps(root: ParentNode): Element[][] {
  const all = (selector: string) => [...root.querySelectorAll(selector)];
  const each = (selector: string) => all(selector).map((element) => [element]);
  const fills = all(".fp-ix-fill__item");
  const fillRows: Element[][] = [];
  for (let i = 0; i < fills.length; i += 3) fillRows.push(fills.slice(i, i + 3));
  const writingSteps: Element[][] = [];
  const writingBands = new Map<string, Element[]>();
  for (const line of all(".fp-writing-line")) {
    const bandId = line.closest("[data-writing-band]")?.getAttribute("data-writing-band");
    if (!bandId) {
      writingSteps.push([line]);
      continue;
    }
    let group = writingBands.get(bandId);
    if (!group) {
      group = [];
      writingBands.set(bandId, group);
      writingSteps.push(group);
    }
    group.push(line);
  }
  return [
    ...each(".fp-ix-row"),
    ...each(".fp-ix-pick__row"),
    ...each(".native-syllable"),
    ...each(".am-direct-pencil__left-card"),
    // The centre letter starts every line, so it is never dimmed.
    ...all(".am-direct-pencil__row").map((row) => [...row.querySelectorAll(".am-direct-pencil__target")]),
    ...fillRows,
    ...writingSteps,
    ...each(".fp-writing-response"),
    ...each(".fp-region--reading-sentences p"),
    ...all(".am-dibuja").filter((element) => !element.closest(".fp-writing-line")).map((element) => [element]),
  ].filter((group) => group.length > 0);
}

export function useDigitalFocus(rootRef: RefObject<HTMLElement | null>, pageId: string | undefined, idle: boolean) {
  const [on, setOn] = useState(readPreference);
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => setStep(0), [pageId]);

  useEffect(() => {
    const root = rootRef.current?.querySelector(".native-lesson-viewer__leaf .native-lesson-viewer__content");
    if (!root || !idle) return;
    const apply = () => {
      const steps = focusSteps(root);
      setCount(steps.length);
      steps.forEach((group, index) =>
        group.forEach((element) => {
          if (on) element.setAttribute("data-focus-step", index === step ? "current" : "other");
          else element.removeAttribute("data-focus-step");
        }),
      );
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, { childList: true, subtree: true });
    // Working on another part moves the focus there; nothing is ever locked.
    const follow = (event: Event) => {
      const index = focusSteps(root).findIndex((group) => group.some((element) => element.contains(event.target as Node)));
      if (index >= 0) setStep(index);
    };
    if (on) {
      root.addEventListener("pointerdown", follow, true);
      root.addEventListener("focusin", follow);
    }
    return () => {
      observer.disconnect();
      root.removeEventListener("pointerdown", follow, true);
      root.removeEventListener("focusin", follow);
    };
  }, [rootRef, pageId, idle, on, step]);

  const toggle = useCallback(() => {
    setOn((current) => {
      try {
        localStorage.setItem(STORAGE_KEY, current ? "off" : "on");
      } catch {
        // The choice still applies to this visit.
      }
      return !current;
    });
    setStep(0);
  }, []);

  const move = useCallback(
    (delta: number) => {
      const next = Math.min(Math.max(0, step + delta), Math.max(0, count - 1));
      setStep(next);
      const root = rootRef.current?.querySelector(".native-lesson-viewer__leaf .native-lesson-viewer__content");
      if (root) focusSteps(root)[next]?.[0]?.scrollIntoView?.({ block: "nearest" });
    },
    [rootRef, step, count],
  );

  return { on, step, count, toggle, move };
}
