import { useEffect, useMemo, useRef, useState } from "react";
import "@/styles/interactive-exercises.css";
import type { PageGridCell, PageRegion } from "@/lib/book-faithful";
import { useActivityEvents, useActivityState } from "@/lib/activity-events";
import { playCorrectChord, playWrongBuzz } from "@/lib/piano-audio";
import { LivingIllustration } from "@/components/living/LivingIllustration";
import { WorkbookPencilMark } from "./WorkbookPencilMark";
import {
  DndContext,
  useDraggable,
  useDroppable,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { feelBus } from "@/lib/feel-bus";

/** Pseudo-random per-cell animation offset so a grid never floats in lockstep. */
function floatDelay(index: number): string {
  return `${((index * 37) % 47) / 10}s`;
}

function ArtOrPending({ cell }: { cell: PageGridCell }) {
  if (cell.illustrationSrc) {
    return (
      <LivingIllustration src={cell.illustrationSrc} alt={cell.caption ?? ""} loading="lazy" />
    );
  }
  return (
    <div
      className="fp-art-pending"
      role="img"
      aria-label={
        cell.caption
          ? `Ilustración pendiente: ${cell.caption}`
          : "Ilustración pendiente"
      }
    >
      {cell.caption ? (
        <span className="fp-art-pending__word">{cell.caption}</span>
      ) : null}
      <span>pendiente</span>
    </div>
  );
}

/** How a picked picture is marked — follows the printed verb of the page. */
export type PictureMark = "circle" | "x";
/** Preserved contract for vowel-row response styling (not the removed lasso). */
type Grade = "correct" | "wrong" | "missed" | null;

function gradeOf(picked: boolean, correct: boolean | undefined): Grade {
  if (correct === undefined) return null;
  if (picked && correct) return "correct";
  if (picked && !correct) return "wrong";
  if (!picked && correct) return "missed";
  return null;
}
export function pictureMarkFor(instruction?: string): PictureMark {
  return instruction && /marca con una x/i.test(instruction) ? "x" : "circle";
}

interface ExerciseProps {
  region: PageRegion;
  accent: string;
  lessonId?: string;
}

/** Every source-faithful picture grid is marked by the approved wooden pencil and eraser. */
export function InteractivePictureGrid({
  region,
  accent,
  lessonId,
  precise = false,
  mark = "circle",
  pageSize,
}: ExerciseProps & { precise?: boolean; mark?: PictureMark; pageSize?: number }) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const cells = region.cells ?? [];
  const columns = region.columns ?? 4;
  const [pictureScreen, setPictureScreen] = useState(0);
  const screenCount = pageSize ? Math.ceil(cells.length / pageSize) : 1;
  const firstCell = pageSize ? pictureScreen * pageSize : 0;
  const visibleCells = pageSize ? cells.slice(firstCell, firstCell + pageSize) : cells;
  // A pre-elote solve on page 10 still has one picture left. Reuse the
  // validated marks below without restoring the old completion flag.
  const [solved, setSolved] = useActivityState(region.id === "p10-grid" ? "solved-elote" : "solved", false);
  const [validated, setValidated] = useActivityState<Set<number>>("validated", new Set());
  const [attempts, setAttempts] = useState(0);

  const restoredSolved = useRef(solved);
  useEffect(() => {
    if (solved && restoredSolved.current) gretelEvent("activity:complete", { restored: true });
  }, [solved, gretelEvent]);

  const [markingCells, setMarkingCells] = useState<Map<number, boolean>>(new Map());

  const hasAnswerKey = cells.some((cell) => cell.correct !== undefined);
  const totalCorrectRequired = hasAnswerKey
    ? cells.filter((cell) => cell.correct === true).length : cells.length;

  const handlePencilTap = (i: number) => {
    if (solved || validated.has(i) || markingCells.has(i)) return;
    if (markingCells.size > 0) {
      for (const [prevIdx, wasCorrect] of markingCells) {
        const itemId = `${region.id}-${prevIdx}`;
        if (wasCorrect) {
          const complete = new Set(validated).add(prevIdx).size === totalCorrectRequired;
          gretelEvent(complete ? "activity:complete" : "answer:correct", { itemId });
          handleCellCorrect(prevIdx);
        } else {
          gretelEvent("answer:wrong", { itemId });
          handleCellRetry();
        }
      }
    }
    const cell = cells[i];
    if (!cell || (hasAnswerKey && cell.correct === undefined)) return;
    setMarkingCells(new Map([[i, !hasAnswerKey || cell.correct === true]]));
  };

  const handleCellCorrect = (i: number) => {
    const next = new Set(validated).add(i);
    const complete = next.size === totalCorrectRequired;
    setValidated(next);
    setSolved(complete);
    playCorrectChord();
    if (complete && lessonId) {
      recordEvent({
        lessonId,
        kind: "exercise",
        score: totalCorrectRequired,
        total: totalCorrectRequired + attempts,
        meta: {
          exercise: `picture_grid_${region.id}`,
          completed: true,
          attemptCorrect: true,
          itemCount: cells.filter((cell) => cell.correct !== undefined).length,
          attempt: attempts + 1,
          corrected: attempts > 0,
        },
      });
    }
    setMarkingCells(new Map());
  };

  const handleCellRetry = () => {
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    if (lessonId) {
      recordEvent({
        lessonId,
        kind: "exercise",
        score: validated.size,
        total: totalCorrectRequired + nextAttempt,
        meta: {
          exercise: `picture_grid_${region.id}`,
          completed: false,
          attemptCorrect: false,
          itemCount: cells.filter((cell) => cell.correct !== undefined).length,
          attempt: nextAttempt,
          corrected: nextAttempt > 1,
        },
      });
    }
    setMarkingCells(new Map());
  };

  const rows: PageGridCell[][] = [];
  for (let i = 0; i < visibleCells.length; i += columns)
    rows.push(visibleCells.slice(i, i + columns));

  const exactColumns = precise && region.gridColumnFracs?.length === columns
    ? region.gridColumnFracs.map((fraction) => `${fraction * 100}%`).join(" ")
    : undefined;
  const exactRows = precise && region.gridRowFracs?.length === rows.length
    ? region.gridRowFracs.map((fraction) => `${fraction * 100}%`).join(" ")
    : undefined;

  return (
    <div className={`fp-ix-grid${precise ? " fp-ix-grid--precise" : ""}${pageSize ? " fp-ix-grid--paged" : ""}`} style={{ ["--ix-accent" as string]: accent, gridTemplateRows: exactRows }}>
      {pageSize && screenCount > 1 && <div className="fp-ix-grid__screens" aria-label="Grupos de dibujos">
        {Array.from({length: screenCount}, (_, screen) => <button type="button" key={screen}
          aria-pressed={pictureScreen === screen} disabled={markingCells.size > 0}
          onClick={() => setPictureScreen(screen)}>Dibujos {screen * pageSize + 1}-{Math.min(cells.length, (screen + 1) * pageSize)}</button>)}
      </div>}
      {rows.map((row, r) => (
        <div
          key={r}
          className="fp-ix-row"
          style={{ gridTemplateColumns: exactColumns ?? `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {row.map((cell, c) => {
            const i = firstCell + r * columns + c;
            const isMarking = markingCells.has(i);
            const isVal = validated.has(i);
            const isCorrect = isMarking ? markingCells.get(i) : isVal;

              return (
                <button
                  key={i}
                  type="button"
                  className={`fp-ix-cell relative ${isVal ? "graded-correct" : ""}`}
                  style={{ ["--ix-float-delay" as string]: floatDelay(i) }}
                  onClick={() => handlePencilTap(i)}
                  disabled={hasAnswerKey && cell.correct === undefined}
                  aria-disabled={solved || isVal || isMarking ? "true" : undefined}
                  aria-label={cell.caption ?? "dibujo"}
                  data-gretel-correct={cell.correct === undefined ? undefined : String(cell.correct)}
                  aria-pressed={isVal || isMarking}
                >
                  <ArtOrPending cell={cell} />
                  {(isMarking || isVal) && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-1 z-10">
                      <WorkbookPencilMark
                        round
                        markType={mark}
                        isCorrect={isCorrect}
                        itemId={`${region.id}-${i}`}
                        completeOnSuccess={Boolean(isCorrect) && validated.size + 1 === totalCorrectRequired}
                        status={isVal && !isMarking ? "correct" : undefined}
                        onSuccess={() => handleCellCorrect(i)}
                        onRetry={handleCellRetry}
                      />
                    </div>
                  )}
                </button>
              );
          })}
        </div>
      ))}

    </div>
  );
}

/** Digital vowel cue: keep the printed vowel visible, but use the natural
 * on-screen action — the child taps the matching picture directly. */
function VowelLetterLabel({
  letter,
  precise = false,
}: {
  letter: string;
  precise?: boolean;
}) {
  return (
    <span
      className="fp-ix-pick__letter"
      aria-label={`Vocal ${letter}`}
    >
      {precise ? letter : `${letter.toUpperCase()}${letter}`}
    </span>
  );
}

/** Direct-tap picture target for one vowel row. */
function VowelPictureCell({
  cell,
  index,
  grade,
  wrong,
  disabled,
  onTap,
}: {
  cell: PageGridCell;
  index: number;
  grade: Grade;
  wrong: boolean;
  disabled: boolean;
  onTap: () => void;
}) {
  const flagged = cell.correct === undefined;
  const classes = [
    "fp-ix-cell",
    grade === "correct" ? "graded-correct" : "",
    wrong ? "graded-wrong-flash" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type="button"
      className={classes}
      data-gretel-correct={cell.correct === undefined ? undefined : String(cell.correct)}
      data-flagged={flagged ? "true" : undefined}
      disabled={flagged || disabled}
      style={{ ["--ix-float-delay" as string]: floatDelay(index) }}
      onClick={onTap}
      aria-label={cell.caption ?? "dibujo"}
    >
      <ArtOrPending cell={cell} />
      <span className="fp-ix-cell__badge" aria-hidden="true" />
    </button>
  );
}

/** The printed page asks the child to identify the picture for each vowel.
 * On screen, translate that objective into a direct tap: no drag or extra
 * vowel-selection step is required. */
export function InteractiveVowelPickOne({
  region,
  accent,
  lessonId,
  precise = false,
}: ExerciseProps & { precise?: boolean }) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const rows = region.vowelRows ?? [];
  const exactRows = precise && region.gridRowFracs?.length === rows.length
    ? region.gridRowFracs.map((fraction) => `${fraction * 100}%`).join(" ")
    : undefined;
  const exactColumns = precise && region.gridColumnFracs?.length === 4
    ? region.gridColumnFracs
    : undefined;

  const [correctRows, setCorrectRows] = useActivityState<Set<number>>("correctRows", new Set());
  const [markingCells, setMarkingCells] = useState<Map<string, boolean>>(new Map());
  const [incorrectAttempts, setIncorrectAttempts] = useActivityState("incorrectAttempts", 0);
  const [completed, setCompleted] = useState(false);
  const restoredComplete = useRef(rows.length > 0 && correctRows.size === rows.length);

  useEffect(() => {
    if (rows.length > 0 && correctRows.size === rows.length && !completed) {
      setCompleted(true);
      if (restoredComplete.current) {
        gretelEvent("activity:complete", { restored: true });
      } else if (lessonId) {
        recordEvent({
          lessonId,
          kind: "exercise",
          score: rows.length,
          total: rows.length + incorrectAttempts,
          meta: { exercise: `vowel_pick_one_${region.id}`, completed: true, attemptCorrect: true },
        });
      }
    }
  }, [correctRows, rows.length, completed, lessonId, region.id, incorrectAttempts, gretelEvent, recordEvent]);

  const attempt = (rowIdx: number, cellIdx: number) => {
    if (correctRows.has(rowIdx) || markingCells.has(`${rowIdx}-${cellIdx}`)) return;
    if (markingCells.size > 0) {
      for (const [prevKey, wasCorrect] of markingCells) {
        const prevRow = Number(prevKey.split("-")[0]);
        const itemId = `${region.id}-${prevKey}`;
        if (wasCorrect) {
          const complete = new Set(correctRows).add(prevRow).size === rows.length;
          gretelEvent(complete ? "activity:complete" : "answer:correct", { itemId });
          handleCellCorrect(prevRow);
        } else {
          gretelEvent("answer:wrong", { itemId });
          handleCellRetry();
        }
      }
    }
    const cell = rows[rowIdx]?.cells[cellIdx];
    if (!cell || cell.correct === undefined) return;
    setMarkingCells(new Map([[`${rowIdx}-${cellIdx}`, cell.correct === true]]));
  };

  const handleCellCorrect = (rowIdx: number) => {
    setCorrectRows((prev) => new Set(prev).add(rowIdx));
    playCorrectChord();
    setMarkingCells(new Map());
  };

  const handleCellRetry = () => {
    const nextAttempt = incorrectAttempts + 1;
    setIncorrectAttempts(nextAttempt);
    if (lessonId) {
      recordEvent({
        lessonId,
        kind: "exercise",
        score: correctRows.size,
        total: rows.length + nextAttempt,
        meta: { exercise: `vowel_pick_one_${region.id}`, completed: false, attemptCorrect: false },
      });
    }
    setMarkingCells(new Map());
  };

  return (
    <div
      className={`fp-ix-pick${precise ? " fp-ix-pick--precise" : ""}`}
      style={{ ["--ix-accent" as string]: accent, gridTemplateRows: exactRows }}
    >
      {rows.map((row, r) => (
        <div
          key={r}
          className="fp-ix-pick__row"
          style={exactColumns ? { gridTemplateColumns: `${exactColumns[0] * 100}% 1fr` } : undefined}
        >
          <VowelLetterLabel letter={row.letter} precise={precise} />
          <div
            className="fp-ix-pick__cells"
            style={exactColumns ? {
              gridTemplateColumns: exactColumns.slice(1)
                .map((fraction) => `${fraction / (1 - exactColumns[0]) * 100}%`)
                .join(" "),
            } : undefined}
          >
            {row.cells.map((cell, cellIdx) => {
              const key = `${r}-${cellIdx}`;
              const isMarking = markingCells.has(key);
              const isRowCorrect = correctRows.has(r);
              const isThisCorrect = isRowCorrect && Boolean(cell.correct);
              const isCorrectMark = isMarking ? markingCells.get(key) : isThisCorrect;

              return (
                <button
                  key={cellIdx}
                  type="button"
                  className={`fp-ix-cell relative ${isThisCorrect ? "graded-correct" : ""}`}
                  style={{ ["--ix-float-delay" as string]: floatDelay(r * 3 + cellIdx) }}
                  disabled={cell.correct === undefined}
                  aria-disabled={isRowCorrect || isMarking ? "true" : undefined}
                  onClick={() => attempt(r, cellIdx)}
                  aria-label={cell.caption ?? "dibujo"}
                >
                  <ArtOrPending cell={cell} />
                  {(isMarking || isThisCorrect) && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-1 z-10">
                      <WorkbookPencilMark
                        round
                        markType="circle"
                        isCorrect={isCorrectMark}
                        itemId={`${region.id}-${r}-${cellIdx}`}
                        completeOnSuccess={Boolean(isCorrectMark) && correctRows.size + 1 === rows.length}
                        status={isThisCorrect && !isMarking ? "correct" : undefined}
                        onSuccess={() => handleCellCorrect(r)}
                        onRetry={handleCellRetry}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** "Traza una línea de la vocal al dibujo..." — no distractors, tap to connect each pair. */
export function InteractiveVowelMatchAll({
  region,
  accent,
  lessonId,
}: ExerciseProps) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const pairs = region.vowelPairs ?? [];
  const [linked, setLinked] = useActivityState<Set<number>>("picked", new Set());

  useEffect(() => { if (pairs.length > 0 && linked.size === pairs.length) gretelEvent("activity:complete", { restored: true }); }, [linked, pairs.length, gretelEvent]);

  const connect = (i: number) => {
    if (linked.has(i)) return;
    const next = new Set(linked);
    next.add(i);
    setLinked(next);
    gretelEvent("answer:correct");
    if (next.size === pairs.length) {
      gretelEvent("activity:complete");
      if (lessonId) {
        recordEvent({
          lessonId,
          kind: "exercise",
          score: pairs.length,
          total: pairs.length,
          meta: { exercise: `vowel_match_all_${region.id}`, completed: true },
        });
      }
    }
  };

  return (
    <div
      className="fp-ix-match-all"
      style={{ ["--ix-accent" as string]: accent }}
    >
      {pairs.map((pair, i) => (
        <div
          key={i}
          className={`fp-ix-match-row${linked.has(i) ? " linked" : ""}`}
        >
          <button
            type="button"
            className="fp-ix-letter-btn"
            onClick={() => connect(i)}
          >
            {pair.letter.toUpperCase()}
            {pair.letter}
          </button>
          <span className="fp-ix-track" aria-hidden="true">
            <svg viewBox="0 0 100 4" preserveAspectRatio="none">
              <path className="fp-ix-track__dash" d="M0,2 L100,2" />
            </svg>
            <svg viewBox="0 0 100 4" preserveAspectRatio="none">
              <path className="fp-ix-track__line" d="M0,2 L100,2" />
            </svg>
          </span>
          <button
            type="button"
            className="fp-ix-cell fp-ix-match-cell"
            style={{ ["--ix-float-delay" as string]: floatDelay(i) }}
            onClick={() => connect(i)}
          >
            <ArtOrPending cell={pair} />
          </button>
        </div>
      ))}
    </div>
  );
}

/** "Encierra en un círculo la sílaba correspondiente" — every word in a row
 * genuinely contains the target syllable (no distractors); tap each word to
 * mark it found, grade on check whether all got marked. */
export function InteractiveSyllableMatch({
  region,
  accent,
  lessonId,
}: ExerciseProps) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const rows = region.matchRows ?? [];
  const [picked, setPicked] = useActivityState<Set<string>>("picked", new Set());
  const [graded, setGraded] = useActivityState("graded", false);
  const [solved, setSolved] = useActivityState("solved", false);
  const [validated, setValidated] = useActivityState<Set<string>>("validated", new Set());
  const [attempts, setAttempts] = useState(0);
  const total = rows.reduce((n, row) => n + row.length, 0);

  useEffect(() => { if (solved) gretelEvent("activity:complete", { restored: true }); }, [solved, gretelEvent]);

  const toggle = (key: string) => {
    if (graded || validated.has(key)) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const targets = rows.flatMap((row, r) => row.map((entry, w) => ({ key: `${r}-${w}`, correct: entry.correct })));
  const remaining = targets.filter(t => t.correct === true && !picked.has(t.key)).length;
  const check = () => {
    setValidated(new Set(targets.filter(t => t.correct === true && picked.has(t.key)).map(t => t.key)));
    setGraded(true);
    let allCorrect = true;
    rows.forEach((row, r) => {
      row.forEach((entry, w) => {
        if (entry.correct === undefined) return;
        const g = gradeOf(picked.has(`${r}-${w}`), entry.correct);
        if (g === "wrong" || g === "missed") allCorrect = false;
      });
    });
    setSolved(allCorrect);
    setAttempts((n) => n + 1);
    gretelEvent(allCorrect ? "answer:correct" : "answer:wrong");
    if (allCorrect) {
      playCorrectChord();
      gretelEvent("activity:complete");
    } else playWrongBuzz();
    if (lessonId) {
      recordEvent({
        lessonId,
        kind: "exercise",
        score: targets.filter(t => t.correct === true && picked.has(t.key)).length,
        total: targets.filter(t => t.correct === true || (t.correct === false && picked.has(t.key))).length,
        meta: {
          exercise: `syllable_match_${region.id}`,
          completed: allCorrect,
          itemCount: total,
          attempt: attempts + 1,
          corrected: attempts > 0,
        },
      });
    }
  };

  return (
    <div
      className="fp-ix-syllable"
      style={{ ["--ix-accent" as string]: accent }}
    >
      <div className="fp-ix-syllable__top">
        <span className="fp-ix-syllable__label">{region.syllable}</span>
        <div className="fp-ix-syllable__rows">
          {rows.map((row, r) => (
            <div key={r} className="fp-ix-syllable__row">
              {row.map((entry, w) => {
                const key = `${r}-${w}`;
                const isPicked = picked.has(key);
                const g = graded || validated.has(key) ? gradeOf(isPicked, entry.correct) : null;
                const flagged = entry.correct === undefined;
                const classes = [
                  "fp-ix-syllable__word",
                  isPicked ? "picked" : "",
                  g === "correct" ? "graded-correct" : "",
                  g === "wrong" ? "graded-wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={key}
                    type="button"
                    className={classes}
                    data-gretel-correct={entry.correct === undefined ? undefined : String(entry.correct)}
                    disabled={flagged || graded || validated.has(key)}
                    onClick={() => toggle(key)}
                  >
                    {entry.illustrationSrc && (
                      <LivingIllustration
                        src={entry.illustrationSrc}
                        alt={entry.word}
                        className="fp-ix-syllable__img"
                        loading="lazy"
                      />
                    )}
                    <span>{entry.word}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {graded && !solved && <p role="status">Revisa las selecciones marcadas. Faltan {remaining} respuestas.</p>}
      <div className="fp-ix-check-row">
        <button
          type="button"
          className="fp-ix-check-btn"
          onClick={check}
          disabled={graded || picked.size === 0}
        >
          {solved ? "Completado" : "Comprobar"}
        </button>
        {graded && !solved && (
          <button
            type="button"
            className="fp-ix-check-btn"
            onClick={() => { setPicked(new Set(targets.filter(t => t.correct === true && picked.has(t.key)).map(t => t.key))); setGraded(false); }}
          >
            Corregir respuestas
          </button>
        )}
      </div>
    </div>
  );
}

function DraggableFillChoice({
  itemIdx,
  choiceIdx,
  text,
  isPicked,
  grade,
  flagged,
  disabled,
  onClick,
}: {
  itemIdx: number;
  choiceIdx: number;
  text: string;
  isPicked: boolean;
  grade: Grade;
  flagged: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `fill-choice-${itemIdx}-${choiceIdx}`,
    data: { itemIdx, choiceIdx },
    disabled: disabled || flagged,
  });

  const style: React.CSSProperties = {
    transform: transform
      ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)`
      : undefined,
    zIndex: isDragging ? 9999 : undefined,
    opacity: isDragging ? 0.4 : 1,
    touchAction: "none",
  };

  const classes = [
    "fp-ix-fill__choice",
    isPicked ? "picked" : "",
    grade === "correct" ? "graded-correct" : "",
    grade === "wrong" ? "is-retry" : "",
    isDragging ? "dragging" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      type="button"
      className={classes}
      style={style}
      data-gretel-correct={flagged ? undefined : String(grade === "correct")}
      disabled={disabled || flagged}
      onClick={onClick}
    >
      {text}
    </button>
  );
}

function DroppableBlankSlot({
  itemIdx,
  displayText,
  isCorrect,
}: {
  itemIdx: number;
  displayText: string;
  isCorrect: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `fill-blank-${itemIdx}`,
    data: { itemIdx },
  });

  return (
    <span
      ref={setNodeRef}
      className={`fp-ix-fill__blank${isOver ? " fp-ix-fill__blank--over" : ""}${isCorrect ? " fp-ix-fill__blank--correct" : ""}`}
      data-over={isOver ? "true" : undefined}
    >
      {displayText}
    </span>
  );
}

/**
 * Deterministic display-order helper for fill-in-blank choice sets.
 * Keeps `page-layouts.json` faithful to the printed book scans, and leaves
 * already-mixed sets (e.g. L24 p. 90) untouched. Only when every gradable
 * item in a multi-item region has its sole correct answer at index 0 (such as
 * L9 p. 30, L20 p. 74, and L21 p. 78) does it deterministically move half of
 * the correct answers to another slot while preserving `originalIdx` for
 * grading and persistence.
 */
export function orderFillChoices(
  regionId: string,
  items: NonNullable<PageRegion["fillItems"]>,
): Array<Array<{ choice: NonNullable<PageRegion["fillItems"]>[number]["choices"][number]; originalIdx: number }>> {
  const identity = items.map((item) =>
    item.choices.map((choice, originalIdx) => ({ choice, originalIdx })),
  );
  const gradableIndices = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => item.choices.length >= 2 && item.choices.filter((c) => c.correct === true).length === 1);

  if (gradableIndices.length < 2) return identity;
  const allAtZero = gradableIndices.every(({ item }) => item.choices[0]?.correct === true);
  if (!allAtZero) return identity;

  let hash = 0;
  for (let i = 0; i < regionId.length; i++) hash = (hash * 31 + regionId.charCodeAt(i)) >>> 0;

  // Balanced deterministic patterns so sibling 6-item pages do not share the same sequence.
  const patterns6 = [
    [0, 1, 1, 0, 0, 1],
    [1, 0, 0, 1, 1, 0],
    [1, 0, 1, 0, 0, 1],
    [0, 1, 0, 1, 1, 0],
  ];
  const pattern = gradableIndices.length === 6 ? patterns6[hash % patterns6.length]! : null;

  gradableIndices.forEach(({ item, idx }, gPos) => {
    const moveOut = pattern ? pattern[gPos] === 1 : (hash + gPos) % 2 === 1;
    if (!moveOut) return;
    const targetSlot = 1;
    const next = [...identity[idx]!];
    const [first] = next.splice(0, 1);
    next.splice(Math.min(targetSlot, item.choices.length - 1), 0, first!);
    identity[idx] = next;
  });

  return identity;
}

/** "Completa las palabras con la sílaba correcta" — tap or drag choice onto item blank. */
export function InteractiveFillInBlank({
  region,
  accent,
  lessonId,
}: ExerciseProps) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const items = region.fillItems ?? [];
  const orderedChoices = useMemo(() => orderFillChoices(region.id, items), [region.id, items]);
  const [picked, setPicked] = useActivityState<Record<number, number>>("picked", {});
  const [graded, setGraded] = useActivityState("graded", false);
  const [solved, setSolved] = useActivityState("solved", false);
  const [attempts, setAttempts] = useState(0);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  );

  useEffect(() => { if (solved) gretelEvent("activity:complete", { restored: true }); }, [solved, gretelEvent]);

  // Gentle reset timer for wrong choices
  useEffect(() => {
    const wrongEntries = Object.entries(picked).filter(([itemIdxStr, choiceIdx]) => {
      const itemIdx = Number(itemIdxStr);
      return items[itemIdx]?.choices[choiceIdx]?.correct !== true;
    });
    if (wrongEntries.length > 0) {
      const timer = setTimeout(() => {
        setPicked((prev) => {
          const next = { ...prev };
          wrongEntries.forEach(([itemIdxStr]) => {
            delete next[Number(itemIdxStr)];
          });
          return next;
        });
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [picked, items, setPicked]);

  const pick = (itemIdx: number, choiceIdx: number) => {
    if (items[itemIdx]?.choices[picked[itemIdx]]?.correct) return;
    const next = { ...picked, [itemIdx]: choiceIdx };
    setPicked(next);
    setGraded(true);
    const correct = items[itemIdx]?.choices[choiceIdx]?.correct === true;
    const gradable = items.filter((item) => item.choices.some((c) => c.correct));
    const score = items.filter((item, i) => item.choices[next[i]]?.correct).length;
    const complete = gradable.length > 0 && score === gradable.length;
    setSolved(complete);
    setAttempts((n) => n + 1);

    if (correct) {
      feelBus.emit("success");
      gretelEvent("answer:correct");
      playCorrectChord();
    } else {
      // Gentle retry only: no punitive buzzer/red-X path.
      gretelEvent("answer:wrong");
    }

    if (complete) gretelEvent("activity:complete");
    if (lessonId) {
      recordEvent({
        lessonId,
        kind: "exercise",
        score,
        total: gradable.length,
        meta: {
          exercise: `fill_in_blank_${region.id}`,
          completed: complete,
          attemptCorrect: correct,
          attempt: attempts + 1,
        },
      });
    }
  };

  const onDragStart = () => {
    feelBus.emit("drag-pick");
  };

  const onDragEnd = (event: DragEndEvent) => {
    feelBus.emit("drag-drop");
    const { active, over } = event;
    if (over && active.data.current && over.data.current) {
      const choiceItemIdx = active.data.current.itemIdx as number;
      const choiceIdx = active.data.current.choiceIdx as number;
      const dropItemIdx = over.data.current.itemIdx as number;
      if (choiceItemIdx === dropItemIdx) {
        pick(choiceItemIdx, choiceIdx);
      } else {
        // Wrong destination simply returns the piece for immediate retry.
        gretelEvent("answer:wrong");
      }
    }
  };

  // Praise only after a genuinely correct answer: a wrong pick must never
  // trigger "Bien" (its 900ms gentle reset clears the pick, which used to
  // fall through to the praise branch).
  const hasWrongPick = items.some(
    (item, i) => picked[i] !== undefined && !item.choices[picked[i]]?.correct,
  );
  const hasCorrectPick = items.some(
    (item, i) => item.choices[picked[i]]?.correct === true,
  );
  const statusMessage = solved
    ? "Completado"
    : hasWrongPick
      ? "Revisa la opción marcada e inténtalo otra vez."
      : hasCorrectPick
        ? "Bien. Sigue con la siguiente palabra."
        : null;

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div
        className={`fp-ix-fill${region.columns ? " fp-ix-fill--book-grid" : ""}`}
        style={{ ["--ix-accent" as string]: accent, ["--fill-columns" as string]: region.columns }}
      >
        {items.map((item, i) => {
          const flagged = !item.choices.some((c) => c.correct);
          const isItemCorrect = items[i]?.choices[picked[i]]?.correct === true;
          const displayText =
            picked[i] === undefined
              ? item.blank
              : item.blank.replace("___", item.choices[picked[i]]?.text ?? "___");

          return (
            <div
              key={i}
              className={`fp-ix-fill__item${flagged ? " fp-ix-fill__item--flagged" : ""}`}
            >
              {item.illustrationSrc && (
                <LivingIllustration
                  src={item.illustrationSrc}
                  alt={item.wordBox}
                  className="fp-ix-fill__img"
                  loading="lazy"
                />
              )}
              <span className="fp-ix-fill__wordbox">{item.wordBox}</span>
              <DroppableBlankSlot
                itemIdx={i}
                displayText={displayText}
                isCorrect={isItemCorrect}
              />
              <div className="fp-ix-fill__choices">
                {orderedChoices[i]!.map(({ choice, originalIdx }) => {
                  const isPicked = picked[i] === originalIdx;
                  const g = graded ? gradeOf(isPicked, choice.correct === true) : null;
                  return (
                    <DraggableFillChoice
                      key={originalIdx}
                      itemIdx={i}
                      choiceIdx={originalIdx}
                      text={choice.text}
                      isPicked={isPicked}
                      grade={g}
                      flagged={flagged}
                      disabled={flagged || isItemCorrect}
                      onClick={() => pick(i, originalIdx)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
        {graded && statusMessage && (
          <p role="status">{statusMessage}</p>
        )}
      </div>
    </DndContext>
  );
}
