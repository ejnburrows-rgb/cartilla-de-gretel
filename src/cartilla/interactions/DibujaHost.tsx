/**
 * DibujaHost — honest "Dibuja" dual mode:
 * - Touch / coarse pointer default: freehand draw canvas
 * - Fine pointer (mouse) default: pick-the-correct-picture
 * - Toggle always available both ways
 */
import { useCanvasContinuity } from "@/lib/use-canvas-continuity";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Images, RotateCcw, Pencil } from "lucide-react";
import {
  BOOK_DRAW_SWATCHES,
  clearCanvasSnapshot,
  loadCanvasSnapshot,
  saveCanvasSnapshot,
} from "@/lib/activity-canvas-store";
import { defaultDibujaMode, type InputModeDefault } from "@/lib/pointer-policy";
import { useActivityEvents, useActivityState } from "@/lib/activity-events";
import { playCorrectChord, playWrongBuzz } from "@/lib/piano-audio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { holdManualEraser } from "@/lib/pencil-contract";
import { LivingIllustration } from "@/components/living/LivingIllustration";
import "@/styles/activity-mechanics.css";

export type DibujaPickOption = {
  id: string;
  caption: string;
  illustrationSrc?: string;
  correct: boolean;
};

export interface DibujaHostProps {
  pageKey: string;
  /** Hint from the printed page (e.g. "Haz un dibujo que represente..."). */
  hint?: string;
  lessonId?: string;
  /** 3–4 lesson-relevant pick options (in-repo art only). */
  pickOptions?: DibujaPickOption[];
  /** Force initial mode (tests). When omitted, uses pointer policy. */
  initialMode?: InputModeDefault;
  onComplete?: () => void;
  className?: string;
  verb?: "Dibuja" | "Escribe";
  /** Optional printed model alongside the writing paper. */
  writingModel?: ReactNode;
}

const MIN_STROKE_POINTS = 12;

export function DibujaHost({
  pageKey,
  hint,
  lessonId,
  pickOptions = [],
  initialMode,
  onComplete,
  className,
  verb = "Dibuja",
  writingModel,
}: DibujaHostProps) {
  const { emit: gretelEvent, record: recordEvent } = useActivityEvents();
  const [mode, setMode] = useActivityState<InputModeDefault>("drawingMode", initialMode ?? defaultDibujaMode());
  const reducedMotion = useReducedMotion();

  // ── Draw mode state ──────────────────────────────────────────────
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const pointsRef = useRef(0);
  const undoStackRef = useRef<{ image: ImageData; points: number }[]>([]);
  const [color, setColor] = useActivityState<string>("drawColor", BOOK_DRAW_SWATCHES[0]);
  // Not saved: a page must always reopen ready to draw, never with the eraser on.
  const [erasing, setErasing] = useState(false);
  const [strokePoints, setStrokePoints] = useActivityState("drawPoints", 0);
  useCanvasContinuity(canvasRef, drawingRef, `dibuja:${pageKey}`, () => setStrokePoints(pointsRef.current));
  const [drawDone, setDrawDone] = useActivityState("drawDone", false);
  const hasStroke = strokePoints >= 3;
  // Decision #5 (Dec 23, 2026): free writing ("Escribe") requires >= 1 stroke; blank = not done.
  const minFinishPoints = verb === "Escribe" ? 1 : MIN_STROKE_POINTS;
  const canFinishDraw = strokePoints >= minFinishPoints;

  // ── Pick mode state ──────────────────────────────────────────────
  const [pickedId, setPickedId] = useActivityState<string>("pickedId", "");
  const [pickGrade, setPickGrade] = useState<"correct" | "wrong" | null>(null);
  const [pickDone, setPickDone] = useActivityState("pickDone", false);
  const wrongTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(wrongTimer.current), []);
  const [shakeId, setShakeId] = useState<string | null>(null);

  const usablePicks = useMemo(() => {
    const withArt = pickOptions.filter((o) => o.illustrationSrc || o.caption);
    if (withArt.length >= 2) return withArt.slice(0, 4);
    return withArt;
  }, [pickOptions]);

  useEffect(() => { if (drawDone || pickDone) gretelEvent("activity:complete", { restored: true }); }, [drawDone, pickDone, gretelEvent]);

  useEffect(() => {
    if (mode !== "draw" || !erasing || drawDone) return;
    return holdManualEraser();
  }, [mode, erasing, drawDone]);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = { width: parent.clientWidth, height: parent.clientHeight };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width === width && canvas.height === height) return;
    const prev = document.createElement("canvas");
    prev.width = canvas.width;
    prev.height = canvas.height;
    prev.getContext("2d")?.drawImage(canvas, 0, 0);
    canvas.width = width;
    canvas.height = height;
    // Keep the bitmap sharp at the current rendered size, but leave CSS sizing
    // responsive so a desktop measurement never freezes the canvas wider than
    // its container on mobile.
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.imageSmoothingEnabled = true;
    if (prev.width && prev.height) ctx.drawImage(prev, 0, 0, rect.width, rect.height);
  }, []);

  useEffect(() => {
    if (mode !== "draw") return;
    resize();
    window.addEventListener("resize", resize);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    if (canvasRef.current?.parentElement) observer?.observe(canvasRef.current.parentElement);
    return () => { observer?.disconnect(); window.removeEventListener("resize", resize); };
  }, [mode, resize]);

  useEffect(() => {
    if (mode !== "draw") return;
    const snap = loadCanvasSnapshot(`dibuja:${pageKey}`);
    if (!snap?.dataUrl) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const img = new Image();
    let disposed = false;
    img.onload = () => {
      if (disposed) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      ctx.drawImage(img, 0, 0, canvas.width / dpr, canvas.height / dpr);
      pointsRef.current = strokePoints;
    };
    img.src = snap.dataUrl;
    return () => { disposed = true; img.onload = null; };
  }, [pageKey, mode]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const logicalW = canvas.width / dpr;
    const logicalH = canvas.height / dpr;
    const scaleX = rect.width > 0 && logicalW > 0 ? logicalW / rect.width : 1;
    const scaleY = rect.height > 0 && logicalH > 0 ? logicalH / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const pushUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    try {
      undoStackRef.current.push({ image: ctx.getImageData(0, 0, canvas.width, canvas.height), points: pointsRef.current });
      if (undoStackRef.current.length > 12) undoStackRef.current.shift();
    } catch {
      /* ignore */
    }
  };

  const persistDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      saveCanvasSnapshot(`dibuja:${pageKey}`, canvas.toDataURL("image/png"));
    } catch {
      /* ignore */
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawDone) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      /* jsdom */
    }
    drawingRef.current = true;
    pushUndo();
    lastRef.current = getPoint(e);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || drawDone) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const last = lastRef.current;
    const next = getPoint(e);
    if (!ctx || !last) return;
    ctx.globalCompositeOperation = erasing ? "destination-out" : "source-over";
    ctx.strokeStyle = erasing ? "rgba(0,0,0,1)" : color;
    ctx.lineWidth = erasing ? 16 : 5.5;
    // Slight crayon texture via multi-pass soft stroke
    ctx.globalAlpha = erasing ? 1 : 0.88;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    if (!erasing) {
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    lastRef.current = next;
    if (!erasing) pointsRef.current += 1;
    // Throttle React updates so we re-enable Listo without thrashing every move
    if (
      pointsRef.current === minFinishPoints ||
      pointsRef.current === 3 ||
      pointsRef.current === MIN_STROKE_POINTS ||
      pointsRef.current % 8 === 0
    ) {
      setStrokePoints(pointsRef.current);
    }
  };

  const onPointerUp = () => {
    if (drawingRef.current) {
      // Erasing must not leave an invisible drawing eligible for completion.
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (erasing && canvas && ctx) {
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        if (!pixels.some((alpha, index) => index % 4 === 3 && alpha > 0)) {
          pointsRef.current = 0;
          setDrawDone(false);
          gretelEvent("activity:retry", { reason: "work-cleared" });
        }
      }
      setStrokePoints(pointsRef.current);
      persistDraw();
    }
    drawingRef.current = false;
    lastRef.current = null;
  };

  const clearDraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    pushUndo();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    clearCanvasSnapshot(`dibuja:${pageKey}`);
    setDrawDone(false);
    gretelEvent("activity:retry", { reason: "work-cleared" });
    pointsRef.current = 0;
    setStrokePoints(0);
    // A clean sheet starts with the pencil, so the next stroke draws.
    setErasing(false);
  };

  const undoDraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const snap = undoStackRef.current.pop();
    if (!canvas || !ctx || !snap) return;
    ctx.putImageData(snap.image, 0, 0);
    pointsRef.current = snap.points;
    setStrokePoints(snap.points);
    if (snap.points < minFinishPoints) {
      setDrawDone(false);
      gretelEvent("activity:retry", { reason: "work-cleared" });
    }
    persistDraw();
  };

  const finishDraw = () => {
    if (!canFinishDraw || drawDone) return;
    setDrawDone(true);
    persistDraw();
    playCorrectChord();
    gretelEvent("activity:complete");
    if (lessonId) {
      recordEvent({
        lessonId,
        kind: "exercise",
        score: 0,
        total: 0,
        meta: { exercise: `dibuja_draw_${pageKey}`, completed: true, grading: "ungraded", mode: "draw" },
      });
    }
    onComplete?.();
  };

  const handlePickKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;

    const listbox = e.currentTarget;
    const options = Array.from(
      listbox.querySelectorAll<HTMLButtonElement>('button[role="option"]:not([disabled])'),
    );
    if (options.length === 0) return;

    const currentIndex = options.findIndex((opt) => opt === document.activeElement);
    let nextIndex = 0;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % options.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = currentIndex < 0 ? options.length - 1 : (currentIndex - 1 + options.length) % options.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = options.length - 1;
    }

    e.preventDefault();
    e.stopPropagation();
    options[nextIndex]?.focus();
  };

  const handleDrawSwatchesKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;

    const listbox = e.currentTarget;
    const swatches = Array.from(
      listbox.querySelectorAll<HTMLButtonElement>('button[role="option"]:not([disabled])'),
    );
    if (swatches.length === 0) return;

    const currentIndex = swatches.findIndex((opt) => opt === document.activeElement);
    let nextIndex = 0;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % swatches.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = currentIndex < 0 ? swatches.length - 1 : (currentIndex - 1 + swatches.length) % swatches.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = swatches.length - 1;
    }

    e.preventDefault();
    e.stopPropagation();
    const target = swatches[nextIndex];
    if (target) {
      target.focus();
      const swatchColor = BOOK_DRAW_SWATCHES[nextIndex];
      if (swatchColor) {
        setColor(swatchColor);
        setErasing(false);
      }
    }
  };

  const onPick = (opt: DibujaPickOption) => {
    if (pickDone) return;
    window.clearTimeout(wrongTimer.current);
    setShakeId(null);
    setPickedId(opt.id);
    if (opt.correct) {
      setPickGrade("correct");
      setPickDone(true);
      playCorrectChord();
      gretelEvent("answer:correct");
      gretelEvent("activity:complete");
      if (lessonId) {
        recordEvent({
          lessonId,
          kind: "exercise",
          score: 1,
          total: 1,
          meta: {
            exercise: `dibuja_pick_${pageKey}`,
            completed: true,
            mode: "pick",
            choice: opt.id,
          },
        });
      }
      onComplete?.();
    } else {
      setPickGrade("wrong");
      setShakeId(opt.id);
      playWrongBuzz();
      gretelEvent("answer:wrong");
      wrongTimer.current = window.setTimeout(
        () => {
          setShakeId(null);
          setPickGrade(null);
          setPickedId("");
        },
        reducedMotion ? 200 : 480,
      );
    }
  };

  const done = mode === "draw" ? drawDone : pickDone;
  const paper = (
    <div className="am-dibuja__paper">
      <canvas
        data-gretel-target="primary"
        ref={canvasRef}
        className="am-dibuja__canvas"
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        aria-label={verb === "Escribe" ? "Área para escribir" : "Área para dibujar"}
      />
    </div>
  );

  return (
    <div
      className={`am-dibuja${className ? ` ${className}` : ""}${done ? " is-done" : ""}`}
      data-mode={mode}
      data-verb={verb}
    >
      <div className="am-dibuja__header">
        <span className="am-dibuja__verb">{verb}</span>
        {hint ? <span className="am-dibuja__hint">{hint}</span> : null}
      </div>

      {usablePicks.length >= 2 && <div className="am-dibuja__toggle" role="group" aria-label="Modo de dibujo">
        <button
          type="button"
          className={mode === "draw" ? "is-active" : ""}
          onClick={() => setMode("draw")}
          aria-pressed={mode === "draw"}
        >
          <Pencil className="w-4 h-4" /> Dibujar
        </button>
        <button
          type="button"
          className={mode === "pick" ? "is-active" : ""}
          onClick={() => setMode("pick")}
          aria-pressed={mode === "pick"}
          disabled={usablePicks.length < 2}
          title={
            usablePicks.length < 2 ? "Aún no hay dibujos para elegir en esta página" : undefined
          }
        >
          <Images className="w-4 h-4" /> Elegir el dibujo
        </button>
      </div>}

      {mode === "draw" ? (
        <div className="am-dibuja__draw">
          {writingModel ? <div className="am-dibuja__paper-row">{writingModel}{paper}</div> : paper}
          {!drawDone && (
            <div className="am-dibuja__toolbar">
              <div
                className="am-dibuja__swatches"
                role="listbox"
                aria-label="Colores"
                onKeyDown={handleDrawSwatchesKeyDown}
              >
                {BOOK_DRAW_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="option"
                    aria-selected={color === c && !erasing}
                    className={`am-dibuja__swatch${color === c && !erasing ? " is-active" : ""}`}
                    style={{ background: c }}
                    onClick={() => {
                      setColor(c);
                      setErasing(false);
                    }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
              <button
                type="button"
                className={`am-dibuja__tool am-dibuja__tool--eraser${erasing ? " is-active" : ""}`}
                onClick={() => setErasing((e) => !e)}
                aria-label="Borrador de goma"
                aria-pressed={erasing}
                title="Borrador de goma"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 inline-block" aria-hidden="true">
                  <path d="M4 15 L14 5 L20 11 L10 21 L4 21 Z" fill="#f498a9" stroke="#d9768c" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M10 9 L16 15" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
                  <path d="M7 18 L10 21 L21 21" fill="none" stroke="#6c737b" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                className="am-dibuja__tool"
                onClick={undoDraw}
                aria-label="Deshacer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="am-dibuja__tool"
                onClick={clearDraw}
                aria-label="Limpiar"
              >
                Limpiar
              </button>
              <button
                type="button"
                className={`am-dibuja__done${drawDone ? " am-dibuja__done--completed" : ""}`}
                onClick={finishDraw}
                disabled={!canFinishDraw}
              >
                <Check className="w-4 h-4" /> Listo
              </button>
            </div>
          )}
          {drawDone && (
            <div className="am-dibuja__completed-banner">
              <span className="am-dibuja__success" role="status">
                {verb === "Escribe" ? "¡Terminaste de escribir!" : "¡Qué lindo dibujo!"}
              </span>
              <button
                type="button"
                className="am-dibuja__edit-btn"
                onClick={() => setDrawDone(false)}
              >
                {verb === "Escribe" ? "Seguir escribiendo" : "Seguir dibujando"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          className="am-dibuja__pick"
          role="listbox"
          aria-label="Elige el dibujo correcto"
          onKeyDown={handlePickKeyDown}
        >
          {usablePicks.length < 2 ? (
            <p className="am-dibuja__pick-empty">Usa el modo Dibujar para esta página.</p>
          ) : (
            usablePicks.map((opt) => {
              const selected = pickedId === opt.id;
              const classes = [
                "am-dibuja__card",
                selected && (pickGrade === "correct" || pickDone) ? "is-correct" : "",
                shakeId === opt.id ? "is-shake" : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={classes}
                  disabled={pickDone}
                  onClick={() => onPick(opt)}
                >
                  {opt.illustrationSrc ? (
                    <LivingIllustration
                      src={opt.illustrationSrc}
                      alt={opt.caption}
                      loading="lazy"
                    />
                  ) : (
                    <span className="am-dibuja__card-word">{opt.caption}</span>
                  )}
                  <span className="am-dibuja__card-caption">{opt.caption}</span>
                </button>
              );
            })
          )}
          {pickGrade === "wrong" && (
            <p className="am-dibuja__retry" role="status">
              Inténtalo de nuevo
            </p>
          )}
          {pickDone && (
            <p className="am-dibuja__success" role="status">
              ¡Buen trabajo!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
