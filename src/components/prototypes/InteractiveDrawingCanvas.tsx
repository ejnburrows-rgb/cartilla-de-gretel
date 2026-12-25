import * as React from "react";
import { Eraser, PenTool, Type } from "lucide-react";
import { DRAWING_PALETTE } from "./pageViewsData";

// Hold ink only for this open workbook. No child drawings leave the page.
export const InkContext = React.createContext<Map<string, HTMLCanvasElement> | null>(null);

interface CanvasPadProps {
  height: number;
  strokeColor: string;
  strokeWidth?: number;
  clearSignal: number;
  background?: React.ReactNode;
  ariaLabel: string;
}

function PointerCanvasPad({
  height,
  strokeColor,
  strokeWidth = 4,
  clearSignal,
  background,
  ariaLabel,
}: CanvasPadProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const ink = React.useContext(InkContext);
  const lastClear = React.useRef(clearSignal);
  const drawingRef = React.useRef<number | null>(null);
  const lastPointRef = React.useRef<{ x: number; y: number } | null>(null);

  const resizeCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = container.clientWidth;
    if (canvas.width === Math.round(width * dpr) && canvas.height === Math.round(height * dpr)) {
      canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      return;
    }

    // Preserve existing drawing on resize
    const snapshot = document.createElement("canvas");
    snapshot.width = canvas.width;
    snapshot.height = canvas.height;
    const snapCtx = snapshot.getContext("2d");
    if (snapCtx && canvas.width > 0 && canvas.height > 0) {
      snapCtx.drawImage(canvas, 0, 0);
    }

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (snapshot.width > 0 && snapshot.height > 0) {
      ctx.drawImage(snapshot, 0, 0, width, height);
    }
  }, [height]);

  React.useLayoutEffect(() => {
    const pad = canvasRef.current;
    const saved = ink?.get(ariaLabel);
    if (pad && saved && saved !== pad) {
      pad.width = saved.width;
      pad.height = saved.height;
      pad.getContext("2d")?.drawImage(saved, 0, 0);
    }
    if (pad) ink?.set(ariaLabel, pad);
    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [resizeCanvas, ink, ariaLabel]);

  React.useEffect(() => {
    if (lastClear.current === clearSignal) return;
    lastClear.current = clearSignal;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }, [clearSignal]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * e.currentTarget.clientWidth / rect.width,
      y: (e.clientY - rect.top) * height / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawingRef.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = e.pointerId;
    const pt = getPoint(e);
    lastPointRef.current = pt;

    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) {
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, strokeWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawingRef.current !== e.pointerId) return;
    const pt = getPoint(e);
    const prev = lastPointRef.current;
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx && prev) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPointRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawingRef.current !== e.pointerId) return;
    drawingRef.current = null;
    lastPointRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border-2 border-[#d9d0bd] bg-white"
      style={{ height }}
    >
      {background}
      <canvas
        ref={canvasRef}
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        className="relative z-10 h-full w-full cursor-crosshair touch-none"
      />
    </div>
  );
}

/** Primary ruled line row (solid top, dashed midline, solid bottom) with optional green stroke guide */
function PrimaryLinesBackdrop({
  showVowelGuides = false,
  rowCount = 2,
}: {
  showVowelGuides?: boolean;
  rowCount?: number;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-evenly px-3 sm:px-5">
      {Array.from({ length: rowCount }).map((_, idx) => (
        <div key={idx} className="relative h-20 w-full sm:h-24">
          {/* Top solid line */}
          <div className="absolute inset-x-0 top-2 border-t-2 border-[#7baab0]" />
          {/* Middle dashed line */}
          <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#c98b73]" />
          {/* Bottom solid baseline */}
          <div className="absolute inset-x-0 bottom-2 border-t-2 border-[#7baab0]" />

          {showVowelGuides && (
            <svg
              className="absolute left-0 top-0 h-full w-24"
              viewBox="0 0 96 100"
            >
              <g
                transform={idx === 1 ? "translate(0 45) scale(.5)" : ""}
                fill="none"
                stroke="#2a7d4f"
              >
                <ellipse cx="46" cy="50" rx="35" ry="39" strokeWidth="6" />
                <path d="M75 18 Q44 -12 13 18" strokeWidth="2.5" />
                <path d="M9 23 L14 9 L23 18 Z" fill="#2a7d4f" />
                <text x="79" y="22" fill="#2a7d4f" fontSize={idx ? 28 : 16}>
                  1
                </text>
              </g>
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

export function Page6TracingPad({ resetKey }: { resetKey: number }) {
  const [clearCount, setClearCount] = React.useState(0);
  const effectiveClear = clearCount + resetKey;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#01696f]">
          Traza con tu dedo, lápiz o ratón en las dos líneas:
        </p>
        <button
          type="button"
          onClick={() => setClearCount((c) => c + 1)}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#d4541a]/40 bg-[#fff3ec] px-4 text-sm font-bold text-[#d4541a] transition hover:bg-[#ffe5d6]"
        >
          <Eraser className="h-4 w-4" />
          Borrar trazo
        </button>
      </div>
      <PointerCanvasPad
        height={230}
        strokeColor="#01696f"
        strokeWidth={5}
        clearSignal={effectiveClear}
        background={<PrimaryLinesBackdrop showVowelGuides rowCount={2} />}
        ariaLabel="Área para trazar la vocal O mayúscula y o minúscula"
      />
    </div>
  );
}

export function Page6DrawingPad({ resetKey }: { resetKey: number }) {
  const [selectedColor, setSelectedColor] = React.useState<string>(
    DRAWING_PALETTE[0].hex,
  );
  const [clearCount, setClearCount] = React.useState(0);
  const effectiveClear = clearCount + resetKey;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Colores de dibujo"
        >
          {DRAWING_PALETTE.map((swatch) => {
            const active = selectedColor === swatch.hex;
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => setSelectedColor(swatch.hex)}
                aria-label={`Color ${swatch.label}`}
                aria-pressed={active}
                className={`h-12 w-12 min-h-12 min-w-12 rounded-full border-2 transition ${
                  active
                    ? "scale-105 border-[#223035] ring-4 ring-[#e8a820]/50"
                    : "border-white shadow-sm hover:scale-105"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setClearCount((c) => c + 1)}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#d4541a]/40 bg-[#fff3ec] px-4 text-sm font-bold text-[#d4541a] transition hover:bg-[#ffe5d6]"
        >
          <Eraser className="h-4 w-4" />
          Borrar dibujo
        </button>
      </div>
      <PointerCanvasPad
        height={284}
        strokeColor={selectedColor}
        strokeWidth={6}
        clearSignal={effectiveClear}
        ariaLabel="Lienzo de dibujo a color para una palabra que comienza con o"
      />
    </div>
  );
}

export function Page22SentenceWriter({
  resetKey,
  line1,
  line2,
  onChangeLine1,
  onChangeLine2,
}: {
  resetKey: number;
  line1: string;
  line2: string;
  onChangeLine1: (v: string) => void;
  onChangeLine2: (v: string) => void;
}) {
  const [inputMode, setInputMode] = React.useState<"draw" | "type">("type");
  const [clearCount, setClearCount] = React.useState(0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-xl border border-[#c8d8d6] bg-[#eef5f4] p-1"
          role="tablist"
          aria-label="Modo de escritura"
        >
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === "type"}
            onClick={() => setInputMode("type")}
            className={`inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
              inputMode === "type"
                ? "bg-[#01696f] text-white shadow-sm"
                : "text-[#01696f] hover:bg-white/70"
            }`}
          >
            <Type className="h-4 w-4" />
            Escribir
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === "draw"}
            onClick={() => setInputMode("draw")}
            className={`inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
              inputMode === "draw"
                ? "bg-[#01696f] text-white shadow-sm"
                : "text-[#01696f] hover:bg-white/70"
            }`}
          >
            <PenTool className="h-4 w-4" />
            Trazar
          </button>
        </div>

        {inputMode === "draw" && (
          <button
            type="button"
            onClick={() => setClearCount((c) => c + 1)}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#d4541a]/40 bg-[#fff3ec] px-4 text-sm font-bold text-[#d4541a] transition hover:bg-[#ffe5d6]"
          >
            <Eraser className="h-4 w-4" />
            Borrar
          </button>
        )}
      </div>

      <div hidden={inputMode !== "type"}>
        <div className="space-y-3 rounded-xl border-2 border-[#d9d0bd] bg-white p-3 sm:p-5">
          {[
            {
              id: "p22-l1",
              label: "Oración 1",
              value: line1,
              set: onChangeLine1,
            },
            {
              id: "p22-l2",
              label: "Oración 2",
              value: line2,
              set: onChangeLine2,
            },
          ].map((row) => (
            <label key={row.id} className="block">
              <span className="mb-1 block text-xs font-bold tracking-wide text-[#526369] uppercase">
                {row.label}
              </span>
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#d9a693]"
                />
                <input
                  type="text"
                  value={row.value}
                  onChange={(e) => row.set(e.target.value)}
                  autoComplete="off"
                  className="relative z-10 min-h-14 w-full border-y-2 border-[#7baab0] bg-transparent px-2 text-2xl font-normal text-[#1f3438] placeholder:text-[#b4c2c5] focus:border-[#01696f] focus:outline-none sm:text-3xl"
                  style={{ fontFamily: '"Andika", sans-serif' }}
                />
              </div>
            </label>
          ))}
        </div>
      </div>
      <div hidden={inputMode !== "draw"}>
        <PointerCanvasPad
          height={230}
          strokeColor="#01696f"
          strokeWidth={4}
          clearSignal={clearCount + resetKey}
          background={<PrimaryLinesBackdrop rowCount={2} />}
          ariaLabel="Líneas primarias para trazar oraciones"
        />
      </div>
    </div>
  );
}
