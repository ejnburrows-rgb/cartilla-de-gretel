import * as React from "react";
import { Check, ChevronLeft, ChevronRight, Eye, Image as ImageIcon } from "lucide-react";
import {
  MATCH_LINE_COLORS,
  PAGE_1_ROWS,
  PAGE_20_GROUPS,
  PAGE_21_DATA,
  PAGE_22_CARDS,
  PAGE_2_ROWS,
  PAGE_3_ITEMS,
  PAGE_3_VOWELS,
  PAGE_4_ITEMS,
  PAGE_5_GRID,
  type PrototypeMode,
} from "./pageViewsData";
import { AudioSlotChip } from "./WorkbookChrome";
import {
  Page22SentenceWriter,
  Page6DrawingPad,
  Page6TracingPad,
} from "./InteractiveDrawingCanvas";

export interface PageState {
  p1Selected: Record<string, boolean>;
  p2Selected: Record<string, boolean>;
  p3Connections: Record<string, string>; // itemId -> vowel
  p4Marked: Record<string, boolean>;
  p5Connected: Record<string, boolean>; // itemId -> true
  p20Circled: Record<string, boolean>; // `${wordId}:${idx}` -> true
  p22Choices: Record<string, string>; // cardId -> syllable
  p22Line1: string;
  p22Line2: string;
}

export const INITIAL_PAGE_STATE: PageState = {
  p1Selected: {},
  p2Selected: {},
  p3Connections: {},
  p4Marked: {},
  p5Connected: { "p5-ola": true },
  p20Circled: {},
  p22Choices: {},
  p22Line1: "",
  p22Line2: "",
};

interface SharedExerciseProps {
  mode: PrototypeMode;
  state: PageState;
  setState: React.Dispatch<React.SetStateAction<PageState>>;
  checked: boolean;
  resetKey: number;
  activeAudioId: string | null;
  playAudio: (slotId: string, url?: string) => void;
}

function StatusBadge({ correct }: { correct: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute -top-2 -right-2 z-20 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow ${
        correct ? "bg-[#2a7d4f] text-white" : "bg-[#d4541a] text-white"
      }`}
      aria-label={correct ? "Correcto" : "Revisar"}
    >
      {correct ? <Check className="h-4 w-4 stroke-[3]" /> : "!"}
    </span>
  );
}

/** PAGE 1 — 5×4 Beginning Sound Match */
export function Page1Exercise({
  mode,
  state,
  setState,
  checked,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";
  const [spotlightOn, setSpotlightOn] = React.useState(true);
  const [focusRow, setFocusRow] = React.useState(0);

  const toggleOption = (id: string, audioUrl?: string) => {
    playAudio(id, audioUrl);
    setState((prev) => ({
      ...prev,
      p1Selected: { ...prev.p1Selected, [id]: !prev.p1Selected[id] },
    }));
  };

  return (
    <div className="space-y-4">
      {isFocus && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#cde0db] bg-[#eef6f4] px-3 py-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#01696f]">
            <span>Fila {focusRow + 1} de 5</span>
            <div className="flex gap-1">
              {PAGE_1_ROWS.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setFocusRow(i)}
                  className={`h-3 w-7 rounded-full transition ${
                    i === focusRow ? "bg-[#01696f]" : "bg-[#bfd7d2]"
                  }`}
                  aria-label={`Ir a fila ${i + 1}`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpotlightOn((v) => !v)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition ${
                spotlightOn
                  ? "border-[#01696f] bg-[#01696f] text-white"
                  : "border-[#01696f]/40 bg-white text-[#01696f]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {spotlightOn ? "Enfoque activo" : "Ver todas"}
            </button>
            <button
              type="button"
              disabled={focusRow === 0}
              onClick={() => setFocusRow((r) => Math.max(0, r - 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#01696f]/30 bg-white text-[#01696f] disabled:opacity-40"
              aria-label="Fila anterior"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={focusRow === PAGE_1_ROWS.length - 1}
              onClick={() => setFocusRow((r) => Math.min(PAGE_1_ROWS.length - 1, r + 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#01696f]/30 bg-white text-[#01696f] disabled:opacity-40"
              aria-label="Fila siguiente"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {PAGE_1_ROWS.map((row, rowIndex) => {
          const dimmed = isFocus && spotlightOn && rowIndex !== focusRow;
          return (
            <div
              key={row.id}
              onClick={() => isFocus && spotlightOn && setFocusRow(rowIndex)}
              className={`grid grid-cols-4 gap-2 rounded-2xl border p-2 transition sm:gap-3 sm:p-3 ${
                dimmed
                  ? "cursor-pointer border-[#e6decb] bg-[#faf6eb] opacity-40"
                  : isFocus && spotlightOn
                    ? "border-[#01696f] bg-[#f4fbf9] shadow-sm ring-2 ring-[#01696f]/15"
                    : "border-[#dfd6c3] bg-white/80"
              }`}
            >
              {/* Col 1: Non-selectable light-green model anchor */}
              <div className="relative flex flex-col items-center justify-center rounded-xl border-2 border-[#a8d4bc] bg-[#e6f4ee] p-1.5 sm:p-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playAudio(row.anchor.id, row.anchor.audio);
                  }}
                  aria-label={`Escuchar modelo: ${row.anchor.label}`}
                  className={`flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-lg transition ${
                    activeAudioId === row.anchor.id
                      ? "ring-4 ring-[#2a7d4f]/40"
                      : ""
                  }`}
                >
                  <img
                    src={row.anchor.image}
                    alt={row.anchor.label}
                    className="h-14 w-14 object-contain sm:h-20 sm:w-20"
                  />
                  <span className="text-[11px] font-bold text-[#2a7d4f] sm:text-sm">
                    {row.anchor.label}
                  </span>
                </button>
                <div className="mt-1">
                  <AudioSlotChip
                    compact
                    hasAudio={Boolean(row.anchor.audio)}
                    isPlaying={activeAudioId === row.anchor.id}
                    label={row.anchor.label}
                    onClick={(e) => {
                      e.stopPropagation();
                      playAudio(row.anchor.id, row.anchor.audio);
                    }}
                  />
                </div>
              </div>

              {/* Cols 2–4: Tappable options */}
              {row.options.map((opt) => {
                const selected = Boolean(state.p1Selected[opt.id]);
                const isRight = checked && selected && Boolean(opt.correct);
                const isWrong = checked && selected && !opt.correct;
                const isMissed = checked && !selected && Boolean(opt.correct);

                return (
                  <div key={opt.id} className="relative flex">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOption(opt.id, opt.audio);
                      }}
                      aria-pressed={selected}
                      aria-label={`${opt.label}${selected ? ", circulado" : ""}`}
                      className={`relative flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 p-1.5 transition sm:p-2 ${
                        isRight
                          ? "border-[#2a7d4f] bg-[#e6f4ee] ring-4 ring-[#2a7d4f]/30"
                          : isWrong
                            ? "border-[#d4541a] bg-[#fff0e8] ring-4 ring-[#d4541a]/25"
                            : isMissed
                              ? "border-dashed border-[#e8a820] bg-[#fef9eb]"
                              : selected
                                ? "border-[#01696f] bg-[#eaf5f5] ring-4 ring-[#01696f]/25"
                                : "border-[#e5dcc9] bg-white hover:border-[#138a72]"
                      } ${activeAudioId === opt.id ? "scale-[1.02]" : ""}`}
                    >
                      {/* Visual circle overlay when selected */}
                      {selected && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-1 rounded-full border-[3.5px] sm:inset-1.5 sm:border-4 ${
                            isWrong
                              ? "border-[#d4541a]"
                              : isRight
                                ? "border-[#2a7d4f]"
                                : "border-[#d4541a]"
                          }`}
                        />
                      )}
                      <img
                        src={opt.image}
                        alt={opt.label}
                        className="relative z-10 h-14 w-14 object-contain sm:h-20 sm:w-20"
                      />
                      <span className="relative z-10 text-[11px] font-semibold text-[#223035] sm:text-sm">
                        {opt.label}
                      </span>
                    </button>
                    {checked && selected && <StatusBadge correct={Boolean(opt.correct)} />}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** PAGE 2 — 5×4 Vowel Box + Picture Choice */
export function Page2Exercise({
  mode,
  state,
  setState,
  checked,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";
  const [anchorDisplay, setAnchorDisplay] = React.useState<"vowel" | "pair" | "image">("vowel");

  const toggleOption = (id: string, audioUrl?: string) => {
    playAudio(id, audioUrl);
    setState((prev) => ({
      ...prev,
      p2Selected: { ...prev.p2Selected, [id]: !prev.p2Selected[id] },
    }));
  };

  return (
    <div className="space-y-4">
      {isFocus && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#cde0db] bg-[#eef6f4] px-3 py-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#01696f]">
            <ImageIcon className="h-4 w-4" />
            Columna guía de vocales:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "vowel", label: "Solo vocal" },
                { id: "pair", label: "Vocal + dibujo" },
                { id: "image", label: "Solo dibujo" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAnchorDisplay(opt.id)}
                className={`min-h-10 rounded-lg border px-3 text-xs font-bold transition ${
                  anchorDisplay === opt.id
                    ? "border-[#01696f] bg-[#01696f] text-white"
                    : "border-[#01696f]/30 bg-white text-[#01696f]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {PAGE_2_ROWS.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-4 gap-2 rounded-2xl border border-[#dfd6c3] bg-white/80 p-2 sm:gap-3 sm:p-3"
          >
            {/* Col 1: Green lowercase vowel box (or paired/image in Prototype 2) */}
            <button
              type="button"
              onClick={() => playAudio(row.id, row.anchorAudio)}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-[#7ac19b] bg-[#e6f4ee] p-2 transition hover:bg-[#d7eee3] ${
                activeAudioId === row.id ? "ring-4 ring-[#2a7d4f]/35" : ""
              }`}
              aria-label={`Vocal ${row.vowel}`}
            >
              {(!isFocus || anchorDisplay !== "image") && (
                <span
                  className={`leading-none font-bold text-[#2a7d4f] ${
                    isFocus && anchorDisplay === "vowel"
                      ? "text-5xl sm:text-6xl"
                      : isFocus && anchorDisplay === "pair"
                        ? "text-3xl sm:text-4xl"
                        : "text-4xl sm:text-5xl"
                  }`}
                >
                  {row.vowel}
                </span>
              )}
              {isFocus && anchorDisplay !== "vowel" && (
                <img
                  src={row.anchorImage}
                  alt={row.anchorLabel}
                  className="h-11 w-11 object-contain sm:h-14 sm:w-14"
                />
              )}
            </button>

            {row.options.map((opt) => {
              const selected = Boolean(state.p2Selected[opt.id]);
              const isRight = checked && selected && Boolean(opt.correct);
              const isWrong = checked && selected && !opt.correct;
              const isMissed = checked && !selected && Boolean(opt.correct);

              return (
                <div key={opt.id} className="relative flex">
                  <button
                    type="button"
                    onClick={() => toggleOption(opt.id, opt.audio)}
                    aria-pressed={selected}
                    aria-label={`${opt.label}${selected ? ", circulado" : ""}`}
                    className={`relative flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 p-1.5 transition sm:p-2 ${
                      isRight
                        ? "border-[#2a7d4f] bg-[#e6f4ee] ring-4 ring-[#2a7d4f]/30"
                        : isWrong
                          ? "border-[#d4541a] bg-[#fff0e8] ring-4 ring-[#d4541a]/25"
                          : isMissed
                            ? "border-dashed border-[#e8a820] bg-[#fef9eb]"
                            : selected
                              ? "border-[#01696f] bg-[#eaf5f5] ring-4 ring-[#01696f]/25"
                              : "border-[#e5dcc9] bg-white hover:border-[#138a72]"
                    }`}
                  >
                    {selected && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-1 rounded-full border-[3.5px] sm:inset-1.5 sm:border-4 ${
                          isRight ? "border-[#2a7d4f]" : "border-[#d4541a]"
                        }`}
                      />
                    )}
                    <img
                      src={opt.image}
                      alt={opt.label}
                      className="relative z-10 h-14 w-14 object-contain sm:h-20 sm:w-20"
                    />
                    <span className="relative z-10 text-[11px] font-semibold text-[#223035] sm:text-sm">
                      {opt.label}
                    </span>
                  </button>
                  {checked && selected && <StatusBadge correct={Boolean(opt.correct)} />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** PAGE 3 — Center Vertical Vowel Bar Tap-to-Connect */
export function Page3Exercise({
  mode,
  state,
  setState,
  checked,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const dotRefs = React.useRef<Record<string, HTMLElement | null>>({});
  const [selectedVowel, setSelectedVowel] = React.useState<string | null>(null);
  const [selectedItem, setSelectedItem] = React.useState<string | null>(null);
  const [lines, setLines] = React.useState<
    { id: string; x1: number; y1: number; x2: number; y2: number; color: string }[]
  >([]);

  const leftItems = PAGE_3_ITEMS.filter((i) => i.side === "left");
  const rightItems = PAGE_3_ITEMS.filter((i) => i.side === "right");

  const recomputeLines = React.useCallback(() => {
    const root = containerRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    const next: typeof lines = [];

    for (const [itemId, vowel] of Object.entries(state.p3Connections)) {
      const item = PAGE_3_ITEMS.find((i) => i.id === itemId);
      if (!item) continue;
      const vKey = `v-${vowel}-${item.side}`;
      const vEl = dotRefs.current[vKey];
      const iEl = dotRefs.current[`i-${itemId}`];
      if (!vEl || !iEl) continue;
      const vr = vEl.getBoundingClientRect();
      const ir = iEl.getBoundingClientRect();
      next.push({
        id: itemId,
        x1: vr.left + vr.width / 2 - rootRect.left,
        y1: vr.top + vr.height / 2 - rootRect.top,
        x2: ir.left + ir.width / 2 - rootRect.left,
        y2: ir.top + ir.height / 2 - rootRect.top,
        color: MATCH_LINE_COLORS[vowel] || "#01696f",
      });
    }
    setLines(next);
  }, [state.p3Connections]);

  React.useLayoutEffect(() => {
    recomputeLines();
    const obs = new ResizeObserver(recomputeLines);
    if (containerRef.current) obs.observe(containerRef.current);
    window.addEventListener("resize", recomputeLines);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", recomputeLines);
    };
  }, [recomputeLines]);

  const connect = (itemId: string, vowel: string) => {
    setState((prev) => {
      const updated = { ...prev.p3Connections };
      // If already connected to same vowel, disconnect
      if (updated[itemId] === vowel) {
        delete updated[itemId];
      } else {
        // Ensure vowel isn't used by another item
        for (const [k, v] of Object.entries(updated)) {
          if (v === vowel) delete updated[k];
        }
        updated[itemId] = vowel;
      }
      return { ...prev, p3Connections: updated };
    });
    setSelectedVowel(null);
    setSelectedItem(null);
  };

  const handleVowelTap = (v: string) => {
    if (selectedItem) {
      connect(selectedItem, v);
    } else {
      setSelectedVowel((curr) => (curr === v ? null : v));
    }
  };

  const handleItemTap = (itemId: string, audioUrl?: string) => {
    playAudio(itemId, audioUrl);
    if (selectedVowel) {
      connect(itemId, selectedVowel);
    } else if (state.p3Connections[itemId]) {
      // Tap connected item to remove line
      setState((prev) => {
        const updated = { ...prev.p3Connections };
        delete updated[itemId];
        return { ...prev, p3Connections: updated };
      });
    } else {
      setSelectedItem((curr) => (curr === itemId ? null : itemId));
    }
  };

  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-[#eef6f4] px-3 py-2 text-center text-sm font-semibold text-[#01696f]">
        Toca una vocal del centro y luego toca el dibujo que le corresponde.
      </p>

      <div
        ref={containerRef}
        className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-[#dfd6c3] bg-white/80 px-2 py-5 sm:gap-6 sm:px-6 sm:py-7"
      >
        {/* Straight SVG matching lines */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {lines.map((line) => (
            <line
              key={line.id}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={line.color}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* Left images */}
        <div className="relative z-20 flex flex-col justify-around gap-10">
          {leftItems.map((item) => {
            const connectedVowel = state.p3Connections[item.id];
            const isRight = checked && connectedVowel === item.vowel;
            const isWrong = checked && Boolean(connectedVowel) && connectedVowel !== item.vowel;
            const dotColor = connectedVowel ? MATCH_LINE_COLORS[connectedVowel] : undefined;

            return (
              <div key={item.id} className="relative flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleItemTap(item.id, item.audio)}
                  className={`relative flex min-h-20 w-full max-w-[160px] flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white p-2 transition sm:p-3 ${
                    selectedItem === item.id
                      ? "border-[#01696f] ring-4 ring-[#01696f]/25"
                      : isRight
                        ? "border-[#2a7d4f] bg-[#e6f4ee]"
                        : isWrong
                          ? "border-[#d4541a] bg-[#fff0e8]"
                          : connectedVowel
                            ? "border-[#138a72]"
                            : "border-[#dfd6c3] hover:border-[#01696f]"
                  } ${activeAudioId === item.id ? "scale-[1.03]" : ""}`}
                >
                  <img
                    src={item.image}
                    alt={item.label}
                    className="h-14 w-14 object-contain sm:h-20 sm:w-20"
                  />
                  <span className="text-xs font-bold text-[#223035] sm:text-sm">
                    {item.label}
                  </span>
                  {checked && connectedVowel && <StatusBadge correct={isRight} />}
                </button>
                <span
                  ref={(el) => {
                    dotRefs.current[`i-${item.id}`] = el;
                  }}
                  className="h-4 w-4 shrink-0 rounded-full border-2 border-[#01696f] bg-white"
                  style={dotColor ? { backgroundColor: dotColor, borderColor: dotColor } : undefined}
                />
              </div>
            );
          })}
        </div>

        {/* Center vertical vowel bar */}
        <div className="relative z-20 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-[#138a72]/40 bg-[#e6f4ee] px-2.5 py-4 sm:gap-4 sm:px-5 sm:py-5">
          {PAGE_3_VOWELS.map((v) => {
            const color = MATCH_LINE_COLORS[v];
            const isSelected = selectedVowel === v;
            const isUsed = Object.values(state.p3Connections).includes(v);

            return (
              <div key={v} className="flex items-center gap-1.5 sm:gap-3">
                <span
                  ref={(el) => {
                    dotRefs.current[`v-${v}-left`] = el;
                  }}
                  className="h-3.5 w-3.5 rounded-full border-2 bg-white"
                  style={{
                    borderColor: color,
                    backgroundColor: isUsed ? color : "#ffffff",
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleVowelTap(v)}
                  aria-pressed={isSelected}
                  aria-label={`Vocal ${v}`}
                  className={`flex items-center justify-center rounded-xl border-2 font-bold transition ${
                    isFocus
                      ? "h-14 w-14 text-4xl sm:h-16 sm:w-16 sm:text-5xl"
                      : "h-12 w-12 text-3xl sm:h-14 sm:w-14 sm:text-4xl"
                  } ${
                    isSelected
                      ? "scale-105 bg-white ring-4 ring-[#01696f]/30"
                      : "bg-white/90 hover:bg-white"
                  }`}
                  style={{ borderColor: color, color }}
                >
                  {v}
                </button>
                <span
                  ref={(el) => {
                    dotRefs.current[`v-${v}-right`] = el;
                  }}
                  className="h-3.5 w-3.5 rounded-full border-2 bg-white"
                  style={{
                    borderColor: color,
                    backgroundColor: isUsed ? color : "#ffffff",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Right images */}
        <div className="relative z-20 flex flex-col justify-around gap-5">
          {rightItems.map((item) => {
            const connectedVowel = state.p3Connections[item.id];
            const isRight = checked && connectedVowel === item.vowel;
            const isWrong = checked && Boolean(connectedVowel) && connectedVowel !== item.vowel;
            const dotColor = connectedVowel ? MATCH_LINE_COLORS[connectedVowel] : undefined;

            return (
              <div key={item.id} className="relative flex items-center justify-start gap-2">
                <span
                  ref={(el) => {
                    dotRefs.current[`i-${item.id}`] = el;
                  }}
                  className="h-4 w-4 shrink-0 rounded-full border-2 border-[#01696f] bg-white"
                  style={dotColor ? { backgroundColor: dotColor, borderColor: dotColor } : undefined}
                />
                <button
                  type="button"
                  onClick={() => handleItemTap(item.id, item.audio)}
                  className={`relative flex min-h-20 w-full max-w-[160px] flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white p-2 transition sm:p-3 ${
                    selectedItem === item.id
                      ? "border-[#01696f] ring-4 ring-[#01696f]/25"
                      : isRight
                        ? "border-[#2a7d4f] bg-[#e6f4ee]"
                        : isWrong
                          ? "border-[#d4541a] bg-[#fff0e8]"
                          : connectedVowel
                            ? "border-[#138a72]"
                            : "border-[#dfd6c3] hover:border-[#01696f]"
                  } ${activeAudioId === item.id ? "scale-[1.03]" : ""}`}
                >
                  <img
                    src={item.image}
                    alt={item.label}
                    className="h-14 w-14 object-contain sm:h-20 sm:w-20"
                  />
                  <span className="text-xs font-bold text-[#223035] sm:text-sm">
                    {item.label}
                  </span>
                  {checked && connectedVowel && <StatusBadge correct={isRight} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** PAGE 4 — 4×4 Mark X for O o (fixed upright 1, approved single-eye ojo) */
export function Page4Exercise({
  mode,
  state,
  setState,
  checked,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";

  const toggleX = (id: string, audioUrl?: string) => {
    playAudio(id, audioUrl);
    setState((prev) => ({
      ...prev,
      p4Marked: { ...prev.p4Marked, [id]: !prev.p4Marked[id] },
    }));
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
      {PAGE_4_ITEMS.map((item) => {
        const marked = Boolean(state.p4Marked[item.id]);
        const isRight = checked && marked && Boolean(item.correct);
        const isWrong = checked && marked && !item.correct;
        const isMissed = checked && !marked && Boolean(item.correct);

        return (
          <div key={item.id} className="relative flex">
            <button
              type="button"
              onClick={() => toggleX(item.id, item.audio)}
              aria-pressed={marked}
              aria-label={`${item.label}${marked ? ", marcado con X" : ""}`}
              className={`relative flex min-h-28 w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-2.5 transition sm:min-h-32 sm:p-3 ${
                isRight
                  ? "border-[#2a7d4f] bg-[#e6f4ee]"
                  : isWrong
                    ? "border-[#d4541a] bg-[#fff0e8]"
                    : isMissed
                      ? "border-dashed border-[#e8a820] bg-[#fef9eb]"
                      : marked
                        ? "border-[#d4541a] bg-[#fff6f0] ring-2 ring-[#d4541a]/25"
                        : "border-[#dfd6c3] bg-white hover:border-[#01696f]"
              } ${activeAudioId === item.id ? "scale-[1.02]" : ""}`}
            >
              {item.isNumberOne ? (
                /* Fixed upright classic number 1 (replaces reversed workbook digit) */
                <span
                  aria-label="número uno"
                  className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#eef6f4] text-5xl font-bold text-[#01696f] sm:h-20 sm:w-20 sm:text-6xl"
                >
                  1
                </span>
              ) : (
                <img
                  src={item.image}
                  alt={item.label}
                  className="h-16 w-16 object-contain sm:h-20 sm:w-20"
                />
              )}
              <span
                className={`font-semibold text-[#223035] ${
                  isFocus ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                }`}
              >
                {item.label}
              </span>

              {/* Colored SVG X overlay */}
              {marked && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute inset-2 z-10 h-[calc(100%-16px)] w-[calc(100%-16px)] opacity-85"
                >
                  <line
                    x1="16"
                    y1="16"
                    x2="84"
                    y2="84"
                    stroke={isRight ? "#2a7d4f" : "#d4541a"}
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <line
                    x1="84"
                    y1="16"
                    x2="16"
                    y2="84"
                    stroke={isRight ? "#2a7d4f" : "#d4541a"}
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
            {checked && marked && <StatusBadge correct={Boolean(item.correct)} />}
          </div>
        );
      })}
    </div>
  );
}

/** PAGE 5 — 3×3 Radial Oo Hub with Pre-drawn Example Line to ola */
export function Page5Exercise({
  mode,
  state,
  setState,
  checked,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const hubRef = React.useRef<HTMLButtonElement | null>(null);
  const itemRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const [hubActive, setHubActive] = React.useState(false);
  const [lines, setLines] = React.useState<
    { id: string; x1: number; y1: number; x2: number; y2: number; isExample?: boolean; color: string }[]
  >([]);

  const recompute = React.useCallback(() => {
    const root = containerRef.current;
    const hub = hubRef.current;
    if (!root || !hub) return;
    const rr = root.getBoundingClientRect();
    const hr = hub.getBoundingClientRect();
    const cx = hr.left + hr.width / 2 - rr.left;
    const cy = hr.top + hr.height / 2 - rr.top;

    const next: typeof lines = [];
    for (const cell of PAGE_5_GRID) {
      if ("isHub" in cell) continue;
      if (!state.p5Connected[cell.id]) continue;
      const el = itemRefs.current[cell.id];
      if (!el) continue;
      const er = el.getBoundingClientRect();
      next.push({
        id: cell.id,
        x1: cx,
        y1: cy,
        x2: er.left + er.width / 2 - rr.left,
        y2: er.top + er.height / 2 - rr.top,
        isExample: cell.isExample,
        color: cell.isExample
          ? "#2a7d4f"
          : checked
            ? cell.correct
              ? "#2a7d4f"
              : "#d4541a"
            : "#01696f",
      });
    }
    setLines(next);
  }, [state.p5Connected, checked]);

  React.useLayoutEffect(() => {
    recompute();
    const obs = new ResizeObserver(recompute);
    if (containerRef.current) obs.observe(containerRef.current);
    window.addEventListener("resize", recompute);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", recompute);
    };
  }, [recompute]);

  const toggleItem = (id: string, isExample?: boolean, audioUrl?: string) => {
    playAudio(id, audioUrl);
    if (isExample) return; // keep pre-drawn example connected
    setState((prev) => ({
      ...prev,
      p5Connected: { ...prev.p5Connected, [id]: !prev.p5Connected[id] },
    }));
    setHubActive(false);
  };

  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-[#eef6f4] px-3 py-2 text-center text-sm font-semibold text-[#01696f]">
        La línea hacia <strong className="text-[#2a7d4f]">ola</strong> es el ejemplo. Toca cada dibujo que comienza con <strong>Oo</strong> para unirlo al centro.
      </p>

      <div
        ref={containerRef}
        className="relative grid grid-cols-3 gap-3 rounded-2xl border border-[#dfd6c3] bg-white/80 p-3 sm:gap-8 sm:p-6"
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {lines.map((line) => (
            <line
              key={line.id}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={line.color}
              strokeWidth={line.isExample ? "5" : "4.5"}
              strokeDasharray={line.isExample ? "8 6" : undefined}
              strokeLinecap="round"
            />
          ))}
        </svg>

        {PAGE_5_GRID.map((cell) => {
          if ("isHub" in cell) {
            return (
              <div key="hub" className="relative z-20 flex items-center justify-center">
                <button
                  ref={hubRef}
                  type="button"
                  onClick={() => setHubActive((v) => !v)}
                  className={`flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#01696f] bg-[#e6f4ee] font-bold text-[#01696f] shadow-md transition sm:h-32 sm:w-32 ${
                    isFocus ? "text-5xl sm:text-6xl" : "text-4xl sm:text-5xl"
                  } ${hubActive ? "scale-105 ring-4 ring-[#e8a820]/50" : "hover:scale-105"}`}
                  aria-label="Centro vocal Oo"
                >
                  Oo
                </button>
              </div>
            );
          }

          const connected = Boolean(state.p5Connected[cell.id]);
          const isRight = checked && connected && Boolean(cell.correct);
          const isWrong = checked && connected && !cell.correct;

          return (
            <div key={cell.id} className="relative z-20 flex items-center justify-center">
              <button
                ref={(el) => {
                  itemRefs.current[cell.id] = el;
                }}
                type="button"
                onClick={() => toggleItem(cell.id, cell.isExample, cell.audio)}
                aria-pressed={connected}
                className={`relative flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white p-2 transition sm:min-h-28 sm:p-3 ${
                  cell.isExample
                    ? "border-[#2a7d4f] bg-[#e6f4ee]"
                    : isRight
                      ? "border-[#2a7d4f] bg-[#e6f4ee]"
                      : isWrong
                        ? "border-[#d4541a] bg-[#fff0e8]"
                        : connected
                          ? "border-[#01696f] bg-[#eaf5f5] ring-2 ring-[#01696f]/25"
                          : "border-[#dfd6c3] hover:border-[#01696f]"
                } ${activeAudioId === cell.id ? "scale-[1.03]" : ""}`}
              >
                {cell.isExample && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[#2a7d4f] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                    ejemplo
                  </span>
                )}
                <img
                  src={cell.image}
                  alt={cell.label}
                  className="h-14 w-14 object-contain sm:h-20 sm:w-20"
                />
                <span className="text-xs font-bold text-[#223035] sm:text-sm">
                  {cell.label}
                </span>
                {checked && connected && !cell.isExample && (
                  <StatusBadge correct={Boolean(cell.correct)} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** PAGE 6 — Handwriting Rows + Full-Color Drawing Canvas */
export function Page6Exercise({ mode, resetKey }: SharedExerciseProps) {
  const isFocus = mode === "focus";
  const [activeTab, setActiveTab] = React.useState<"trace" | "draw">("trace");

  if (isFocus) {
    return (
      <div className="space-y-4">
        <div
          className="grid grid-cols-2 gap-2 rounded-2xl border border-[#c8d8d6] bg-[#eef5f4] p-1.5"
          role="tablist"
          aria-label="Pasos de la página 6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "trace"}
            onClick={() => setActiveTab("trace")}
            className={`min-h-12 rounded-xl px-3 text-sm font-bold transition sm:text-base ${
              activeTab === "trace"
                ? "bg-[#01696f] text-white shadow-sm"
                : "text-[#01696f] hover:bg-white/70"
            }`}
          >
            1. Trazar O y o
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "draw"}
            onClick={() => setActiveTab("draw")}
            className={`min-h-12 rounded-xl px-3 text-sm font-bold transition sm:text-base ${
              activeTab === "draw"
                ? "bg-[#01696f] text-white shadow-sm"
                : "text-[#01696f] hover:bg-white/70"
            }`}
          >
            2. Dibujar
          </button>
        </div>

        {activeTab === "trace" ? (
          <div className="rounded-2xl border border-[#dfd6c3] bg-white/80 p-3 sm:p-5">
            <Page6TracingPad resetKey={resetKey} />
          </div>
        ) : (
          <div className="space-y-2 rounded-2xl border border-[#dfd6c3] bg-white/80 p-3 sm:p-5">
            <p className="text-lg font-bold text-[#1f3438] sm:text-xl">
              Haz un dibujo que represente una palabra que comienza con o.
            </p>
            <Page6DrawingPad resetKey={resetKey} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#dfd6c3] bg-white/80 p-3 sm:p-5">
        <Page6TracingPad resetKey={resetKey} />
      </section>
      <section className="space-y-2 rounded-2xl border border-[#dfd6c3] bg-white/80 p-3 sm:p-5">
        <p className="text-base font-bold text-[#1f3438] sm:text-lg">
          Haz un dibujo que represente una palabra que comienza con o.
        </p>
        <Page6DrawingPad resetKey={resetKey} />
      </section>
    </div>
  );
}

/** PAGE 20 — 5 Syllable Anchors with Branches to 2×3 Words */
export function Page20Exercise({
  mode,
  state,
  setState,
  checked,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";

  const toggleSyllable = (key: string, audioUrl?: string) => {
    playAudio(key, audioUrl);
    setState((prev) => ({
      ...prev,
      p20Circled: { ...prev.p20Circled, [key]: !prev.p20Circled[key] },
    }));
  };

  return (
    <div className="space-y-4">
      {PAGE_20_GROUPS.map((group) => (
        <div
          key={group.id}
          className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-[#dfd6c3] bg-white/85 p-3 sm:grid-cols-[auto_1fr] sm:gap-5 sm:p-4"
        >
          {/* Syllable Anchor with visual branch */}
          <div className="flex items-center gap-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#2a7d4f] bg-[#e6f4ee] text-2xl font-bold text-[#2a7d4f] shadow-sm sm:h-20 sm:w-20 sm:text-3xl">
              {group.target}
            </div>
            <div
              aria-hidden="true"
              className="hidden h-20 w-6 border-y-2 border-l-2 border-[#138a72]/50 sm:block"
              style={{ borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}
            />
          </div>

          {/* 2×3 words with individually tappable syllables */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {group.words.map((w) => (
              <div
                key={w.id}
                className="flex min-h-14 flex-wrap items-center justify-center gap-1 rounded-xl border border-[#e3dac5] bg-[#fffdf7] px-2 py-2.5"
              >
                {w.syllables.map((syl, idx) => {
                  const key = `${w.id}:${idx}`;
                  const circled = Boolean(state.p20Circled[key]);
                  const isCorrectTarget = w.correctIndices.includes(idx);
                  const isRight = checked && circled && isCorrectTarget;
                  const isWrong = checked && circled && !isCorrectTarget;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleSyllable(key, w.audio)}
                      aria-pressed={circled}
                      aria-label={`Sílaba ${syl} de ${w.word}${circled ? ", circulada" : ""}`}
                      className={`min-h-11 min-w-10 rounded-full px-2 font-bold transition ${
                        isFocus ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                      } ${
                        isRight
                          ? "border-2 border-[#2a7d4f] bg-[#e6f4ee] text-[#2a7d4f]"
                          : isWrong
                            ? "border-2 border-[#d4541a] bg-[#fff0e8] text-[#d4541a]"
                            : circled
                              ? "border-[3px] border-[#d4541a] bg-[#fff3ec] text-[#d4541a]"
                              : "border-2 border-transparent text-[#223035] hover:bg-[#e6f4ee]"
                      } ${activeAudioId === key ? "ring-4 ring-[#e8a820]/40" : ""}`}
                    >
                      {syl}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** PAGE 21 — Mm Reading Page (Bars, 3×5 Grid, Sight Word y, 6 Sentences) */
export function Page21Exercise({
  mode,
  activeAudioId,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";
  const [selectedSlot, setSelectedSlot] = React.useState<string | null>(null);
  const [sentenceIdx, setSentenceIdx] = React.useState(0);

  const tapSlot = (id: string, audioUrl?: string) => {
    setSelectedSlot(id);
    playAudio(id, audioUrl);
  };

  return (
    <div className="space-y-5">
      {/* Top row: Glowing green circle Mm + syllable pill bars */}
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#dfd6c3] bg-white/85 p-4 sm:flex-row sm:items-center sm:gap-6">
        <button
          type="button"
          onClick={() => tapSlot("p21-mm")}
          className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-[#2a7d4f] bg-[#e6f4ee] text-4xl font-bold text-[#2a7d4f] shadow-[0_0_24px_rgba(42,125,79,0.28)] transition hover:scale-105 sm:h-28 sm:w-28 sm:text-5xl"
          aria-label="Letra Mm"
        >
          Mm
        </button>

        <div className="flex w-full flex-1 flex-col gap-3">
          {[PAGE_21_DATA.syllableBar1, PAGE_21_DATA.syllableBar2].map(
            (bar, barIdx) => (
              <div
                key={barIdx}
                className="flex flex-wrap items-center justify-center gap-2 rounded-full border-2 border-[#138a72]/40 bg-[#eef6f4] px-3 py-2 sm:justify-around"
              >
                {bar.map((syl, sIdx) => {
                  const id = `p21-b${barIdx}-${sIdx}`;
                  const active = selectedSlot === id || activeAudioId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => tapSlot(id)}
                      className={`min-h-12 min-w-12 rounded-full px-3 font-bold transition ${
                        isFocus ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
                      } ${
                        active
                          ? "bg-[#e8a820] text-white shadow-sm"
                          : "text-[#01696f] hover:bg-white"
                      }`}
                    >
                      {syl}
                    </button>
                  );
                })}
              </div>
            ),
          )}
        </div>
      </div>

      {/* 3×5 Word Grid */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#dfd6c3] bg-white/85 p-3 sm:gap-3 sm:p-4">
        {PAGE_21_DATA.wordGrid.flat().map((word, idx) => {
          const id = `p21-w-${idx}`;
          const active = selectedSlot === id || activeAudioId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => tapSlot(id, word.audio)}
              className={`min-h-12 rounded-xl border px-2 py-2.5 text-center font-bold transition ${
                isFocus ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
              } ${
                active
                  ? "border-[#e8a820] bg-[#fef3d6] text-[#9a6300] ring-2 ring-[#e8a820]/40"
                  : "border-[#e9e1d0] bg-[#fffdf7] text-[#223035] hover:border-[#138a72]"
              }`}
            >
              {word.label}
            </button>
          );
        })}
      </div>

      {/* Center sight-word y */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => tapSlot("p21-sight-y")}
          className={`flex h-16 w-16 items-center justify-center rounded-full border-2 text-3xl font-bold transition ${
            selectedSlot === "p21-sight-y"
              ? "border-[#d4541a] bg-[#fff0e8] text-[#d4541a] ring-4 ring-[#d4541a]/25"
              : "border-[#e8a820] bg-[#fef3d6] text-[#9a6300] hover:scale-105"
          }`}
          aria-label="Palabra de enlace y"
        >
          {PAGE_21_DATA.sightWord}
        </button>
      </div>

      {/* 6 Verbatim Sentences */}
      <div className="space-y-2.5 rounded-2xl border border-[#dfd6c3] bg-white/85 p-3 sm:p-5">
        {isFocus && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#eef6f4] px-3 py-2">
            <span className="text-sm font-bold text-[#01696f]">
              Oración {sentenceIdx + 1} de {PAGE_21_DATA.sentences.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={sentenceIdx === 0}
                onClick={() => setSentenceIdx((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#01696f]/30 bg-white px-3 text-xs font-bold text-[#01696f] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>
              <button
                type="button"
                disabled={sentenceIdx === PAGE_21_DATA.sentences.length - 1}
                onClick={() =>
                  setSentenceIdx((i) =>
                    Math.min(PAGE_21_DATA.sentences.length - 1, i + 1),
                  )
                }
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#01696f]/30 bg-white px-3 text-xs font-bold text-[#01696f] disabled:opacity-40"
              >
                Siguiente
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {PAGE_21_DATA.sentences.map((s, idx) => {
          const isSpotlight = isFocus && idx === sentenceIdx;
          const isDimmed = isFocus && idx !== sentenceIdx;
          const active = selectedSlot === s.id || isSpotlight;

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSentenceIdx(idx);
                tapSlot(s.id);
              }}
              className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-3 py-3 text-left transition sm:px-4 ${
                isDimmed
                  ? "border-transparent bg-transparent opacity-45 hover:opacity-80"
                  : active
                    ? "border-[#e8a820] bg-[#fef6df] text-[#1f3438] shadow-sm"
                    : "border-[#ebe3d3] bg-[#fffdf7] text-[#223035] hover:border-[#138a72]"
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f4ee] text-sm font-bold text-[#2a7d4f]">
                {s.num}
              </span>
              <span
                className={`leading-relaxed ${
                  isFocus && isSpotlight
                    ? "text-2xl sm:text-3xl"
                    : "text-lg sm:text-2xl"
                }`}
              >
                {s.parts.map((p, pIdx) =>
                  p.bold ? (
                    <strong key={pIdx} className="font-bold text-[#d4541a]">
                      {p.text}
                    </strong>
                  ) : (
                    <span key={pIdx}>{p.text}</span>
                  ),
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** PAGE 22 — 2×3 Syllable Completion Cards + 2 Handwriting Rows (Type vs Draw) */
export function Page22Exercise({
  mode,
  state,
  setState,
  checked,
  resetKey,
  playAudio,
}: SharedExerciseProps) {
  const isFocus = mode === "focus";

  const choose = (cardId: string, syl: string, audioUrl?: string) => {
    playAudio(`${cardId}-${syl}`, audioUrl);
    setState((prev) => ({
      ...prev,
      p22Choices: { ...prev.p22Choices, [cardId]: syl },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 sm:gap-4">
        {PAGE_22_CARDS.map((card) => {
          const choice = state.p22Choices[card.id];
          const isRight = checked && choice === card.correct;
          const isWrong = checked && Boolean(choice) && choice !== card.correct;

          return (
            <div
              key={card.id}
              className={`relative flex flex-col items-center justify-between gap-3 rounded-2xl border-2 p-4 transition ${
                isRight
                  ? "border-[#2a7d4f] bg-[#e6f4ee]"
                  : isWrong
                    ? "border-[#d4541a] bg-[#fff0e8]"
                    : "border-[#dfd6c3] bg-white/90"
              }`}
            >
              {checked && choice && <StatusBadge correct={isRight} />}

              <div className="text-xs font-bold tracking-wide text-[#526369] uppercase">
                {card.word}
              </div>

              <div
                className={`flex items-baseline justify-center gap-1 font-bold text-[#1f3438] ${
                  isFocus ? "text-4xl" : "text-3xl"
                }`}
              >
                {card.prefix && <span>{card.prefix}</span>}
                <span
                  className={`inline-flex min-w-[3rem] justify-center border-b-4 px-1 ${
                    choice
                      ? "border-[#01696f] text-[#01696f]"
                      : "border-[#d4541a] text-transparent"
                  }`}
                >
                  {choice || "___"}
                </span>
                {card.suffix && <span>{card.suffix}</span>}
              </div>

              <div className="flex w-full gap-2">
                {card.options.map((opt) => {
                  const active = choice === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => choose(card.id, opt, card.audio)}
                      aria-pressed={active}
                      className={`min-h-12 flex-1 rounded-xl border-2 text-xl font-bold transition ${
                        active
                          ? "border-[#01696f] bg-[#01696f] text-white shadow-sm"
                          : "border-[#138a72]/40 bg-[#eef6f4] text-[#01696f] hover:bg-[#d8eee8]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <section className="space-y-3 rounded-2xl border border-[#dfd6c3] bg-white/85 p-3 sm:p-5">
        <p className="text-base font-bold text-[#1f3438] sm:text-xl">
          Escribe oraciones. Usa las sílabas que aprendiste.
        </p>
        <Page22SentenceWriter
          resetKey={resetKey}
          line1={state.p22Line1}
          line2={state.p22Line2}
          onChangeLine1={(v) => setState((p) => ({ ...p, p22Line1: v }))}
          onChangeLine2={(v) => setState((p) => ({ ...p, p22Line2: v }))}
        />
      </section>
    </div>
  );
}
