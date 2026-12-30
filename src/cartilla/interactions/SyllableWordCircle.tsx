import { learnerStorageKey, useLearnerScope } from "@/lib/learner-storage";
import { loadLassoProgress } from "@/lib/activity-canvas-store";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import type { PageRegion } from "@/lib/book-faithful";
import { useActivityEvents, useActivityState } from "@/lib/activity-events";
import { WorkbookPencilMark } from "@/components/cartilla/WorkbookPencilMark";

export function validSyllableStarts(word: string, syllable: string): number[] {
  const normalize = (value: string) =>
    value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
  const text = normalize(word);
  const target = normalize(syllable);
  return target
    ? Array.from({ length: word.length }, (_, i) => i).filter((i) => text.startsWith(target, i))
    : [];
}

type PendingMark = {
  wordIndex: number;
  start: number;
  correct: boolean;
};

function clampMarkStart(word: string, syllable: string, start: number): number {
  const span = Math.max(1, syllable.length);
  return Math.max(0, Math.min(start, Math.max(0, word.length - span)));
}

function measureLetterRect(el: Element): DOMRect {
  if (typeof document !== "undefined" && typeof document.createRange === "function") {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rect = range.getBoundingClientRect();
    if (rect.width > 0) return rect;
  }
  return el.getBoundingClientRect();
}

export function SyllableWordCircle(props: { region: PageRegion; lessonId?: string }) {
  const scope = useLearnerScope();
  return <LearnerSyllableWordCircle key={`${scope}:${props.region.id}`} {...props} />;
}

function LearnerSyllableWordCircle({ region, lessonId }: { region: PageRegion; lessonId?: string }) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const sourceRows = region.matchRows ?? [];
  const words = sourceRows.flat();
  // The printed page has two-word rows on pages 68 and 88. Preserve their
  // source positions without changing the flat indices used by saved work.
  const twoWordRows = sourceRows.length > 0 && sourceRows.every((row) => row.length === 2);
  const shortRowsInThreeColumnPage = twoWordRows && sourceRows.length === 2;
  const sourcePositions = sourceRows.flatMap((row, rowIndex) =>
    row.map((_, columnIndex) => ({ row: rowIndex + 1, column: columnIndex + 1 })),
  );
  const isTarget = (i: number) => words[i]?.correct !== false;
  const correctCount = words.filter((entry) => entry.correct !== false).length;
  const key = learnerStorageKey(`cartilla-circle-${region.id}`);
  const startsKey = learnerStorageKey(`cartilla-circle-starts-${region.id}`);
  const legacyKey = `${lessonId ?? "x"}:${region.id}`;
  const letterBoxRefs = useRef<Record<number, HTMLSpanElement | null>>({});
  const [measureTick, setMeasureTick] = useState(0);
  const [marked, setMarked] = useState<Set<number>>(() => {
    try {
      // A newer pencil-circle save (even an intentionally cleared []) wins.
      const current = localStorage.getItem(key);
      if (current !== null) {
        const stored: unknown = JSON.parse(current);
        return new Set(Array.isArray(stored)
          ? stored.filter((i): i is number =>
              Number.isInteger(i) && i >= 0 && i < words.length && isTarget(i))
          : []);
      }

      // Legacy source IDs: <region-id>-<row>-<column>.
      // Read their progress, never reinstate the retired rope presentation.
      const legacy = new Set(loadLassoProgress(legacyKey)?.completedIds ?? []);
      const restored = new Set<number>();
      let flatIndex = 0;
      for (const [rowIndex, row] of (region.matchRows ?? []).entries()) {
        for (const [columnIndex, entry] of row.entries()) {
          if (
            legacy.has(`${region.id}-${rowIndex}-${columnIndex}`) &&
            entry.correct !== false &&
            validSyllableStarts(entry.word, region.syllable ?? "").length > 0
          ) restored.add(flatIndex);
          flatIndex++;
        }
      }
      return restored;
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    // Persist migrated answers once, on their original learner scope.
    // Never resurrect erased answers: [] is an explicit newer save.
    try {
      if (localStorage.getItem(key) === null && marked.size > 0) {
        localStorage.setItem(key, JSON.stringify([...marked]));
      }
    } catch {
      // Storage can be disabled; in-memory exercise remains usable.
    }
  }, [key, marked]);

  const initialStarts = useMemo(() => {
    try {
      const raw = localStorage.getItem(startsKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as Record<number, number>;
        }
      }
    } catch { /* Ignore invalid saved highlights. */ }
    return {};
  }, [startsKey]);

  const [selectedStarts, setSelectedStarts] = useActivityState<Record<number, number>>(
    "syllableStarts",
    initialStarts,
  );
  const [pending, setPending] = useState<PendingMark | null>(null);
  const syllable = region.syllable ?? "";

  useEffect(() => {
    if (correctCount > 0 && marked.size === correctCount) {
      gretelEvent("activity:complete", { restored: true });
    }
  }, [correctCount, marked, gretelEvent]);

  // Re-measure actual glyph positions on resize or font load (mount-only listeners).
  useEffect(() => {
    const bump = () => {
      if (Object.values(letterBoxRefs.current).some((el) => el !== null && el.offsetWidth > 0)) {
        setMeasureTick((t) => t + 1);
      }
    };
    window.addEventListener("resize", bump);
    if (typeof document !== "undefined" && "fonts" in document && typeof document.fonts?.ready?.then === "function") {
      void document.fonts.ready.then(bump);
    }
    return () => {
      window.removeEventListener("resize", bump);
    };
  }, []);

  // Re-measure actual glyph positions after state updates (spacing added) when laid out.
  useEffect(() => {
    if (!Object.values(letterBoxRefs.current).some((el) => el !== null && el.offsetWidth > 0)) return;
    const raf = window.requestAnimationFrame(() => setMeasureTick((t) => t + 1));
    return () => window.cancelAnimationFrame(raf);
  }, [marked, pending, selectedStarts]);

  const persistMarked = (next: Set<number>) => {
    try {
      localStorage.setItem(key, JSON.stringify([...next]));
    } catch {
      /* storage can be disabled */
    }
  };

  const persistStarts = (next: Record<number, number>) => {
    try {
      localStorage.setItem(startsKey, JSON.stringify(next));
    } catch {
      /* storage can be disabled */
    }
  };

  const commitCorrect = (wordIndex: number, start: number) => {
    const next = new Set(marked);
    next.add(wordIndex);
    const nextStarts = { ...selectedStarts, [wordIndex]: start };
    setSelectedStarts(nextStarts);
    setMarked(next);
    persistMarked(next);
    persistStarts(nextStarts);
    setPending(null);

    if (correctCount > 0 && next.size === correctCount) {
      gretelEvent("activity:complete");
      if (lessonId) {
        recordEvent({
          lessonId,
          kind: "exercise",
          score: 1,
          total: 1,
          meta: { exercise: `syllable_circle_${region.id}`, completed: true },
        });
      }
    }
  };

  const removeCorrect = (wordIndex: number) => {
    const next = new Set(marked);
    next.delete(wordIndex);
    setMarked(next);
    persistMarked(next);
    const nextStarts = { ...selectedStarts };
    delete nextStarts[wordIndex];
    setSelectedStarts(nextStarts);
    persistStarts(nextStarts);
    gretelEvent("activity:retry", { reason: "work-cleared" });
  };

  const attempt = (wordIndex: number, start: number, correct: boolean) => {
    if (pending) {
      if (pending.wordIndex === wordIndex) return;
      if (pending.correct) commitCorrect(pending.wordIndex, pending.start);
      else setPending(null);
    }
    const normalizedStart = clampMarkStart(words[wordIndex]?.word ?? "", syllable, start);
    if (
      correct &&
      marked.has(wordIndex) &&
      (selectedStarts[wordIndex] ?? validSyllableStarts(words[wordIndex].word, syllable)[0]) ===
        normalizedStart
    ) {
      removeCorrect(wordIndex);
      return;
    }
    setPending({ wordIndex, start: normalizedStart, correct });
  };

  const handlePointerUp = (
    event: ReactPointerEvent<HTMLButtonElement>,
    wordIndex: number,
  ) => {
    if (pending) {
      if (pending.wordIndex === wordIndex) return;
      if (pending.correct) commitCorrect(pending.wordIndex, pending.start);
      else setPending(null);
    }
    const word = words[wordIndex]?.word ?? "";
    if (!word) return;
    const letters = [...event.currentTarget.querySelectorAll(".native-syllable__letter")];
    let charIndex = letters.findIndex((letter) => {
      const rect = letter.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX < rect.right &&
        event.clientY >= rect.top && event.clientY < rect.bottom;
    });
    // Button padding is not an answer. Grade only the printed letters touched.
    if (charIndex < 0) {
      charIndex = letters.findIndex((letter) => {
        const rect = letter.getBoundingClientRect();
        return rect.width > 0 && event.clientX >= rect.left - 8 && event.clientX <= rect.right + 8 &&
          event.clientY >= rect.top - 8 && event.clientY <= rect.bottom + 8;
      });
    }
    if (charIndex < 0) return;
    const starts = validSyllableStarts(word, syllable);
    const occurrence =
      starts.find(
        (start) => charIndex >= start && charIndex < start + Math.max(1, syllable.length),
      );
    const correct = isTarget(wordIndex) && occurrence !== undefined;
    attempt(wordIndex, occurrence ?? charIndex, correct);
  };

  const handleKeyboardActivate = (wordIndex: number) => {
    if (pending) {
      if (pending.wordIndex === wordIndex) return;
      if (pending.correct) commitCorrect(pending.wordIndex, pending.start);
      else setPending(null);
    }
    const word = words[wordIndex]?.word ?? "";
    const starts = validSyllableStarts(word, syllable);
    const start = starts[0] ?? 0;
    attempt(wordIndex, start, isTarget(wordIndex) && starts.length > 0);
  };

  const activeRangeFor = (wordIndex: number): { start: number; span: number; pendingHere: PendingMark | null } | null => {
    const word = words[wordIndex]?.word ?? "";
    if (!word) return null;
    const pendingHere = pending?.wordIndex === wordIndex ? pending : null;
    const committedStart = marked.has(wordIndex)
      ? selectedStarts[wordIndex] ?? validSyllableStarts(word, syllable)[0]
      : undefined;
    const start = pendingHere?.start ?? committedStart;
    if (start === undefined) return null;
    const normalizedStart = clampMarkStart(word, syllable, start);
    const span = Math.max(1, Math.min(Math.max(1, syllable.length), word.length - normalizedStart));
    return { start: normalizedStart, span, pendingHere };
  };

  const overlayFor = (wordIndex: number) => {
    void measureTick;
    const word = words[wordIndex]?.word ?? "";
    const range = activeRangeFor(wordIndex);
    if (!word || !range) return null;
    const { start: normalizedStart, span: spanLength, pendingHere } = range;

    // Default percentage placement (used when layout boxes have 0 width, e.g. jsdom).
    let style: CSSProperties = {
      left: `${(normalizedStart / word.length) * 100}%`,
      width: `${(spanLength / word.length) * 100}%`,
    };

    // Measure actual rendered letter glyphs so wide ("m") and narrow ("i"/"j")
    // letters get a fitted oval that wraps the syllable without cutting strokes.
    const boxEl = letterBoxRefs.current[wordIndex];
    if (boxEl && boxEl.offsetWidth > 0) {
      const letters = boxEl.querySelectorAll(".native-syllable__letter");
      const first = letters[normalizedStart];
      const last = letters[normalizedStart + spanLength - 1];
      if (first && last) {
        const boxRect = boxEl.getBoundingClientRect();
        const aRect = measureLetterRect(first);
        const zRect = measureLetterRect(last);
        if (boxRect.width > 0 && aRect.width > 0 && zRect.width > 0) {
          const zoom = boxRect.width / boxEl.offsetWidth;
          const em = Number.parseFloat(window.getComputedStyle(boxEl).fontSize) || 18;
          const padLeft = 0.42 * em;
          const padRight = 0.56 * em;
          style = {
            left: `${(aRect.left - boxRect.left) / zoom - padLeft}px`,
            width: `${(zRect.right - aRect.left) / zoom + padLeft + padRight}px`,
            height: "2.05em",
          };
        }
      }
    }

    return (
      <span className="native-syllable__mark" style={style} aria-hidden="true">
        {pendingHere ? (
          <WorkbookPencilMark
            key={`pending-${wordIndex}-${pendingHere.start}-${pendingHere.correct}`}
            markType="circle"
            isCorrect={pendingHere.correct}
            disableCloseUp
            itemId={`${region.id}-${wordIndex}`}
            onSuccess={() => commitCorrect(wordIndex, pendingHere.start)}
            onRetry={() => setPending((current) => (current?.wordIndex === wordIndex ? null : current))}
          />
        ) : (
          <WorkbookPencilMark
            markType="circle"
            status="correct"
            disableCloseUp
            itemId={`${region.id}-${wordIndex}-restored`}
          />
        )}
      </span>
    );
  };

  return (
    <section className="native-syllable" aria-label={`Busca ${syllable} en cada palabra`}>
      <h2>{syllable}</h2>
      <div
        className="native-syllable__words"
        style={twoWordRows ? { gridTemplateColumns: `repeat(${shortRowsInThreeColumnPage ? 3 : 2}, minmax(0, 1fr))` } : undefined}
      >
        {words.map((entry, i) => {
          const retrying = pending?.wordIndex === i && pending.correct === false;
          const range = activeRangeFor(i);
          const chars = Array.from(entry.word);
          return (
            <button
              key={`${i}-${entry.word}`}
              type="button"
              className={`native-syllable__word${retrying ? " is-retrying" : ""}`}
              style={shortRowsInThreeColumnPage ? {
                gridRow: sourcePositions[i].row,
                gridColumn: sourcePositions[i].column,
              } : undefined}
              aria-label={entry.word}
              aria-pressed={marked.has(i)}
              aria-disabled={pending !== null}
              disabled={pending !== null}
              onPointerUp={(event) => handlePointerUp(event, i)}
              onClick={(event) => {
                if (event.detail === 0) handleKeyboardActivate(i);
              }}
            >
              <span
                className="native-syllable__letters"
                aria-hidden="true"
                ref={(el) => {
                  letterBoxRefs.current[i] = el;
                }}
              >
                {chars.map((letter, position) => {
                  const spaceLeft = Boolean(range && position === range.start && range.start > 0);
                  const spaceRight = Boolean(
                    range &&
                      position === range.start + range.span - 1 &&
                      range.start + range.span < chars.length,
                  );
                  const letterStyle =
                    spaceLeft || spaceRight
                      ? ({
                          marginLeft: spaceLeft ? "0.5em" : undefined,
                          marginRight: spaceRight ? "0.5em" : undefined,
                        } as CSSProperties)
                      : undefined;
                  return (
                    <span
                      key={position}
                      className="native-syllable__letter"
                      style={letterStyle}
                    >
                      {letter}
                    </span>
                  );
                })}
                {overlayFor(i)}
              </span>
            </button>
          );
        })}
      </div>
      <p role="status" aria-live="polite">
        {pending?.correct === false
          ? "Inténtalo otra vez"
          : `${marked.size} de ${correctCount} respuestas correctas`}
      </p>
    </section>
  );
}
