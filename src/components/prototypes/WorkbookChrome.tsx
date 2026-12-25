import * as React from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { PrototypeMode, WorkbookPageNumber } from "./pageViewsData";

interface WorkbookPageFrameProps {
  pageNumber: WorkbookPageNumber;
  lesson: number;
  borderSide: "left" | "right";
  mode: PrototypeMode;
  instruction: string;
  children: React.ReactNode;
}

function WavySideBorder({ side }: { side: "left" | "right" }) {
  const isRight = side === "right";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 z-10 w-3.5 sm:w-5 ${
        isRight ? "right-0" : "left-0"
      }`}
    >
      <svg
        viewBox="0 0 24 800"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{ transform: isRight ? undefined : "scaleX(-1)" }}
      >
        <defs>
          <linearGradient id={`wave-grad-${side}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#01696f" />
            <stop offset="50%" stopColor="#138a72" />
            <stop offset="100%" stopColor="#01696f" />
          </linearGradient>
        </defs>
        <path
          d="M24,0 L24,800 L10,800 Q2,780 10,760 Q18,740 10,720 Q2,700 10,680 Q18,660 10,640 Q2,620 10,600 Q18,580 10,560 Q2,540 10,520 Q18,500 10,480 Q2,460 10,440 Q18,420 10,400 Q2,380 10,360 Q18,340 10,320 Q2,300 10,280 Q18,260 10,240 Q2,220 10,200 Q18,180 10,160 Q2,140 10,120 Q18,100 10,80 Q2,60 10,40 Q18,20 10,0 Z"
          fill={`url(#wave-grad-${side})`}
        />
        <path
          d="M8,0 Q16,20 8,40 Q0,60 8,80 Q16,100 8,120 Q0,140 8,160 Q16,180 8,200 Q0,220 8,240 Q16,260 8,280 Q0,300 8,320 Q16,340 8,360 Q0,380 8,400 Q16,420 8,440 Q0,460 8,480 Q16,500 8,520 Q0,540 8,560 Q16,580 8,600 Q0,620 8,640 Q16,660 8,680 Q0,700 8,720 Q16,740 8,760 Q0,780 8,800"
          fill="none"
          stroke="#e8a820"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export function WorkbookPageFrame({
  pageNumber,
  lesson,
  borderSide,
  mode,
  instruction,
  children,
}: WorkbookPageFrameProps) {
  const isFocus = mode === "focus";
  const padSideClass =
    borderSide === "right" ? "pl-3.5 pr-6 sm:pl-8 sm:pr-10" : "pl-6 pr-3.5 sm:pl-10 sm:pr-8";

  return (
    <article
      className="relative mx-auto w-full max-w-[920px] overflow-hidden rounded-2xl border border-[#e3dac5] shadow-[0_12px_36px_-18px_rgba(1,105,111,0.28)]"
      style={{
        backgroundColor: "#fffdf7",
        fontFamily: '"Andika", ui-rounded, system-ui, sans-serif',
        color: "#223035",
      }}
      data-page={pageNumber}
      data-mode={mode}
    >
      <WavySideBorder side={borderSide} />

      <div className={`relative flex min-h-[560px] flex-col py-5 sm:py-7 ${padSideClass}`}>
        {/* Header with Page Badge & Mode Tag */}
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#01696f] bg-[#e8f4f4] text-xl font-bold text-[#01696f] shadow-sm"
              aria-label={`Página ${pageNumber}`}
            >
              {pageNumber}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e6f4ee] px-2.5 py-0.5 text-xs font-bold tracking-wide text-[#2a7d4f] uppercase">
                  Lección {lesson}
                </span>
                {isFocus && (
                  <span className="rounded-full bg-[#fdf1d6] px-2.5 py-0.5 text-xs font-bold text-[#9a6300]">
                    Vista Enfoque Digital
                  </span>
                )}
              </div>
              <p
                className={`mt-1.5 leading-snug font-bold text-[#1f3438] ${
                  isFocus ? "text-lg sm:text-2xl" : "text-base sm:text-xl"
                }`}
              >
                {instruction}
              </p>
            </div>
          </div>
        </header>

        {/* Main Page Canvas */}
        <div className="flex-1">{children}</div>

        {/* Footer matching printed workbook */}
        <footer className="mt-6 flex items-center justify-between border-t border-[#e8dfd0] pt-3 text-sm font-bold text-[#01696f]">
          <span>
            {borderSide === "left" ? `Página ${pageNumber}` : `Lección ${lesson}`}
          </span>
          <span className="text-xs font-normal text-[#5f7076]">
            La Cartilla de Gretel
          </span>
          <span>
            {borderSide === "left" ? `Lección ${lesson}` : `Página ${pageNumber}`}
          </span>
        </footer>
      </div>
    </article>
  );
}

export function AudioSlotChip({
  hasAudio,
  isPlaying,
  label,
  onClick,
  compact = false,
}: {
  hasAudio: boolean;
  isPlaying: boolean;
  label: string;
  onClick: (e: React.MouseEvent) => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        hasAudio
          ? `Escuchar ${label}`
          : `${label} (grabación pendiente, silencio)`
      }
      title={
        hasAudio
          ? "Escuchar voz grabada"
          : "Grabación pendiente (sin voz robótica)"
      }
      className={`inline-flex shrink-0 items-center justify-center rounded-full border transition ${
        compact ? "h-8 w-8 min-h-8 min-w-8" : "h-10 w-10 min-h-10 min-w-10"
      } ${
        isPlaying
          ? "animate-pulse border-[#d4541a] bg-[#fff0e8] text-[#d4541a] ring-4 ring-[#d4541a]/25"
          : hasAudio
            ? "border-[#138a72]/40 bg-[#e6f4ee] text-[#01696f] hover:bg-[#d3ece2]"
            : "border-[#c9c0ad] bg-[#f7f2e7] text-[#7a7365] hover:bg-[#efe7d6]"
      }`}
    >
      {hasAudio ? (
        <Volume2 className={compact ? "h-4 w-4" : "h-5 w-5"} />
      ) : (
        <VolumeX className={compact ? "h-4 w-4" : "h-5 w-5"} />
      )}
    </button>
  );
}
