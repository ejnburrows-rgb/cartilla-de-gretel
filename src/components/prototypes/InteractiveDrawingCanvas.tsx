import * as React from "react";
import { Eraser, PenTool, Type } from "lucide-react";
import { DRAWING_PALETTE } from "./pageViewsData";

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
  const drawingRef = React.useRef(false);
  const lastPointRef = React.useRef<{ x: number; y: number } | null>(null);

  const resizeCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(200, Math.floor(rect.width));
    if (canvas.width === width * dpr && canvas.height === height * dpr) return;

    // Preserve existing drawing on resize
    const snapshot = document.createElement("canvas");
    snapshot.width = canvas.width;
    snapshot.height = canvas.height;
    const snapCtx = snapshot.getContext("2d");
    if (snapCtx && canvas.width > 0 && canvas.height > 0) {
      snapCtx.drawImage(canvas, 0, 0);
    }

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (snapshot.width > 0 && snapshot.height > 0) {
      ctx.drawImage(snapshot, 0, 0, width, height);
    }
  }, [height]);

  React.useEffect(() => {
    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [resizeCanvas]);

  React.useEffect(() => {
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
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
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
    if (!drawingRef.current) return;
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

  const handlePointerUp = () => {
    drawingRef.current = false;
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

          {showVowelGuides && idx === 0 && (
            <div className="absolute inset-y-0 left-2 flex items-center gap-6 sm:left-4 sm:gap-10">
              {/* Uppercase O with green stroke arrow 1 */}
              <div className="relative flex h-full items-center">
                <svg viewBox="0 0 80 86" className="h-[74px] w-[70px] sm:h-[86px] sm:w-[78px]">
                  <ellipse
                    cx="40"
                    cy="44"
                    rx="24"
                    ry="29"
                    fill="none"
                    stroke="#a9bbb2"
                    strokeWidth="4"
                    strokeDasharray="6 4"
                  />
                  {/* Green stroke direction arrow 1 */}
                  <path
                    d="M 40 15 A 24 29 0 0 0 18 36"
                    fill="none"
                    stroke="#2a7d4f"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <polygon points="14,34 22,35 17,43" fill="#2a7d4f" />
                  <circle cx="40" cy="11" r="8" fill="#2a7d4f" />
                  <text
                    x="40"
                    y="15"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    1
                  </text>
                </svg>
              </div>
              {/* Lowercase o with green stroke arrow 1 */}
              <div className="relative flex h-full items-center">
                <svg viewBox="0 0 70 86" className="h-[74px] w-[62px] sm:h-[86px] sm:w-[70px]">
                  <ellipse
                    cx="35"
                    cy="57"
                    rx="16"
                    ry="17"
                    fill="none"
                    stroke="#a9bbb2"
                    strokeWidth="4"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M 35 40 A 16 17 0 0 0 20 55"
                    fill="none"
                    stroke="#2a7d4f"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  <polygon points="16,53 24,54 19,61" fill="#2a7d4f" />
                  <circle cx="35" cy="36" r="8" fill="#2a7d4f" />
                  <text
                    x="35"
                    y="40"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    1
                  </text>
                </svg>
              </div>
              <span className="hidden text-sm font-semibold text-[#5f7076] sm:inline">
                Traza O y o siguiendo el número 1
              </span>
            </div>
          )}

          {showVowelGuides && idx === 1 && (
            <div className="absolute inset-y-0 left-3 flex items-center gap-8 text-[44px] leading-none font-bold text-[#c7d3cd] sm:left-5 sm:gap-12 sm:text-[54px]">
              <span>O</span>
              <span className="pt-4 text-[32px] sm:text-[38px]">o</span>
              <span className="opacity-60">O</span>
              <span className="pt-4 text-[32px] opacity-60 sm:text-[38px]">o</span>
            </div>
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
  const [selectedColor, setSelectedColor] = React.useState<string>(DRAWING_PALETTE[0].hex);
  const [clearCount, setClearCount] = React.useState(0);
  const effectiveClear = clearCount + resetKey;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Colores de dibujo">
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
        height={240}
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
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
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
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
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

      {inputMode === "type" ? (
        <div className="space-y-3 rounded-xl border-2 border-[#d9d0bd] bg-white p-3 sm:p-5">
          {[
            { id: "p22-l1", label: "Oración 1", value: line1, set: onChangeLine1 },
            { id: "p22-l2", label: "Oración 2", value: line2, set: onChangeLine2 },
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
                  placeholder="Mi mamá me ama."
                  className="relative z-10 min-h-14 w-full border-y-2 border-[#7baab0] bg-transparent px-2 text-2xl font-normal text-[#1f3438] placeholder:text-[#b4c2c5] focus:border-[#01696f] focus:outline-none sm:text-3xl"
                  style={{ fontFamily: '"Andika", sans-serif' }}
                />
              </div>
            </label>
          ))}
        </div>
      ) : (
        <PointerCanvasPad
          height={230}
          strokeColor="#01696f"
          strokeWidth={4}
          clearSignal={clearCount + resetKey}
          background={<PrimaryLinesBackdrop rowCount={2} />}
          ariaLabel="Líneas primarias para trazar oraciones"
        />
      )}
    </div>
  );
}
