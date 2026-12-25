import * as React from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  PAGE_1_ROWS,
  PAGE_20_GROUPS,
  PAGE_22_CARDS,
  PAGE_2_ROWS,
  PAGE_3_ITEMS,
  PAGE_4_ITEMS,
  PAGE_5_GRID,
  PAGE_META,
  WORKBOOK_PAGE_ORDER,
  type PrototypeMode,
  type WorkbookPageNumber,
} from "./pageViewsData";
import { WorkbookPageFrame } from "./WorkbookChrome";
import { useRecordedAudio } from "./useRecordedAudio";
import {
  INITIAL_PAGE_STATE,
  Page1Exercise,
  Page20Exercise,
  Page21Exercise,
  Page22Exercise,
  Page2Exercise,
  Page3Exercise,
  Page4Exercise,
  Page5Exercise,
  Page6Exercise,
  type PageState,
} from "./PageExercises";

function readInitialMode(): PrototypeMode {
  if (typeof window === "undefined") return "faithful";
  const m = new URLSearchParams(window.location.search).get("mode");
  return m === "focus" ? "focus" : "faithful";
}

function readInitialPage(): WorkbookPageNumber {
  if (typeof window === "undefined") return 1;
  const p = Number(new URLSearchParams(window.location.search).get("page"));
  return (WORKBOOK_PAGE_ORDER.includes(p as WorkbookPageNumber)
    ? p
    : 1) as WorkbookPageNumber;
}

function computeScore(
  page: WorkbookPageNumber,
  state: PageState,
): { earned: number; total: number } | null {
  switch (page) {
    case 1: {
      const opts = PAGE_1_ROWS.flatMap((r) => r.options);
      const total = opts.filter((o) => o.correct).length;
      const earned = opts.filter(
        (o) => o.correct && state.p1Selected[o.id],
      ).length;
      return { earned, total };
    }
    case 2: {
      const opts = PAGE_2_ROWS.flatMap((r) => r.options);
      const total = opts.filter((o) => o.correct).length;
      const earned = opts.filter(
        (o) => o.correct && state.p2Selected[o.id],
      ).length;
      return { earned, total };
    }
    case 3: {
      const total = PAGE_3_ITEMS.length;
      const earned = PAGE_3_ITEMS.filter(
        (i) => state.p3Connections[i.id] === i.vowel,
      ).length;
      return { earned, total };
    }
    case 4: {
      const total = PAGE_4_ITEMS.filter((i) => i.correct).length;
      const earned = PAGE_4_ITEMS.filter(
        (i) => i.correct && state.p4Marked[i.id],
      ).length;
      return { earned, total };
    }
    case 5: {
      const targets = PAGE_5_GRID.filter(
        (c): c is Exclude<typeof c, { isHub: true }> =>
          !("isHub" in c) && Boolean(c.correct) && !c.isExample,
      );
      const total = targets.length;
      const earned = targets.filter((t) => state.p5Connected[t.id]).length;
      return { earned, total };
    }
    case 20: {
      let total = 0;
      let earned = 0;
      for (const g of PAGE_20_GROUPS) {
        for (const w of g.words) {
          for (const idx of w.correctIndices) {
            total += 1;
            if (state.p20Circled[`${w.id}:${idx}`]) earned += 1;
          }
        }
      }
      return { earned, total };
    }
    case 22: {
      const total = PAGE_22_CARDS.length;
      const earned = PAGE_22_CARDS.filter(
        (c) => state.p22Choices[c.id] === c.correct,
      ).length;
      return { earned, total };
    }
    default:
      return null;
  }
}

export function PageViewsPrototypeShell() {
  const [mode, setMode] = React.useState<PrototypeMode>(readInitialMode);
  const [page, setPage] = React.useState<WorkbookPageNumber>(readInitialPage);
  const [state, setState] = React.useState<PageState>(INITIAL_PAGE_STATE);
  const [checkedPages, setCheckedPages] = React.useState<Record<number, boolean>>({});
  const [recsOpen, setRecsOpen] = React.useState(false);
  const [resetKey, setResetKey] = React.useState(0);
  const { play, stop, activeId } = useRecordedAudio();

  const pageIdx = WORKBOOK_PAGE_ORDER.indexOf(page);
  const meta = PAGE_META[page];
  const isChecked = Boolean(checkedPages[page]);
  const score = isChecked ? computeScore(page, state) : null;

  // Sync URL query params for easy sharing and review
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("page", String(page));
    window.history.replaceState({}, "", url.toString());
  }, [mode, page]);

  const goToPage = (next: WorkbookPageNumber) => {
    stop();
    setPage(next);
  };

  const handleResetPage = () => {
    stop();
    setResetKey((k) => k + 1);
    setCheckedPages((prev) => ({ ...prev, [page]: false }));
    setState((prev) => {
      switch (page) {
        case 1:
          return { ...prev, p1Selected: {} };
        case 2:
          return { ...prev, p2Selected: {} };
        case 3:
          return { ...prev, p3Connections: {} };
        case 4:
          return { ...prev, p4Marked: {} };
        case 5:
          return { ...prev, p5Connected: { "p5-ola": true } };
        case 20:
          return { ...prev, p20Circled: {} };
        case 22:
          return { ...prev, p22Choices: {}, p22Line1: "", p22Line2: "" };
        default:
          return prev;
      }
    });
  };

  const handleCheck = () => {
    setCheckedPages((prev) => ({ ...prev, [page]: true }));
  };

  const sharedProps = {
    mode,
    state,
    setState,
    checked: isChecked,
    resetKey,
    activeAudioId: activeId,
    playAudio: play,
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden pb-12"
      style={{
        backgroundColor: "#f3efe4",
        fontFamily: '"Andika", ui-rounded, system-ui, sans-serif',
      }}
    >
      {/* Top Control Bar */}
      <header className="sticky top-0 z-30 border-b border-[#d7cebc] bg-[#fffdf7]/95 backdrop-blur">
        <div className="mx-auto max-w-[1040px] space-y-2.5 px-3 py-3 sm:px-6">
          {/* Row 1: Brand + Prototype 1 vs Prototype 2 Switcher */}
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#01696f] text-lg font-bold text-white">
                G
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-[#01696f] sm:text-lg">
                  La Cartilla de Gretel — Prototipos
                </h1>
                <p className="text-xs text-[#526369]">
                  Páginas 1–6 y 20–22 · Voz grabada solamente (sin voz robótica)
                </p>
              </div>
            </div>

            <div
              className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#c6d6d2] bg-[#eaf3f1] p-1"
              role="tablist"
              aria-label="Cambiar entre Prototipo 1 y Prototipo 2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "faithful"}
                onClick={() => setMode("faithful")}
                className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  mode === "faithful"
                    ? "bg-[#01696f] text-white shadow-sm"
                    : "text-[#01696f] hover:bg-white/70"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Prototipo 1 · Página Completa</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "focus"}
                onClick={() => setMode("focus")}
                className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  mode === "focus"
                    ? "bg-[#01696f] text-white shadow-sm"
                    : "text-[#01696f] hover:bg-white/70"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span>Prototipo 2 · Enfoque Digital</span>
              </button>
            </div>
          </div>

          {/* Row 2: Page Switcher Pills + Prev/Next */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {WORKBOOK_PAGE_ORDER.map((num) => {
                const active = num === page;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => goToPage(num)}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition ${
                      active
                        ? "border-[#01696f] bg-[#01696f] text-white shadow-sm"
                        : "border-[#cfc6b4] bg-white text-[#223035] hover:border-[#138a72]"
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => goToPage(WORKBOOK_PAGE_ORDER[pageIdx - 1])}
                className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#cfc6b4] bg-white px-3 text-xs font-bold text-[#01696f] transition hover:bg-[#eef6f4] disabled:opacity-40 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                disabled={pageIdx === WORKBOOK_PAGE_ORDER.length - 1}
                onClick={() => goToPage(WORKBOOK_PAGE_ORDER[pageIdx + 1])}
                className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#cfc6b4] bg-white px-3 text-xs font-bold text-[#01696f] transition hover:bg-[#eef6f4] disabled:opacity-40 sm:text-sm"
              >
                <span>Siguiente</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-[1040px] space-y-4 px-2.5 pt-4 sm:px-6 sm:pt-6">
        {/* Action Bar: Check Answers, Reset, Score, Collapsible Page Recommendations */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dcd3c0] bg-[#fffdf7] px-3 py-2.5 sm:px-4">
          <div className="flex flex-wrap items-center gap-2">
            {page !== 6 && page !== 21 && (
              <button
                type="button"
                onClick={handleCheck}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#2a7d4f] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#236942]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Revisar respuestas
              </button>
            )}
            <button
              type="button"
              onClick={handleResetPage}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#d4541a]/40 bg-[#fff3ec] px-4 text-sm font-bold text-[#d4541a] transition hover:bg-[#ffe5d6]"
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar
            </button>
            {score && (
              <span
                className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-bold ${
                  score.earned === score.total
                    ? "bg-[#e6f4ee] text-[#2a7d4f]"
                    : "bg-[#fef3d6] text-[#9a6300]"
                }`}
              >
                {score.earned} / {score.total} correctas
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setRecsOpen((v) => !v)}
            aria-expanded={recsOpen}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-[#01696f]/30 bg-[#eef6f4] px-3.5 text-sm font-bold text-[#01696f] transition hover:bg-[#dff0ec]"
          >
            <span>Page Recommendations</span>
            {recsOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {recsOpen && (
          <section className="rounded-2xl border border-[#b9d4ce] bg-[#eef6f4] p-4 text-sm text-[#223035]">
            <h2 className="mb-2 font-bold text-[#01696f]">
              Recomendaciones — Página {page} (Lección {meta.lesson})
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              {meta.recommendations.map((rec, idx) => (
                <li key={idx}>{rec}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Active Workbook Page */}
        <WorkbookPageFrame
          pageNumber={page}
          lesson={meta.lesson}
          borderSide={meta.borderSide}
          mode={mode}
          instruction={meta.instruction}
        >
          {page === 1 && <Page1Exercise {...sharedProps} />}
          {page === 2 && <Page2Exercise {...sharedProps} />}
          {page === 3 && <Page3Exercise {...sharedProps} />}
          {page === 4 && <Page4Exercise {...sharedProps} />}
          {page === 5 && <Page5Exercise {...sharedProps} />}
          {page === 6 && <Page6Exercise {...sharedProps} />}
          {page === 20 && <Page20Exercise {...sharedProps} />}
          {page === 21 && <Page21Exercise {...sharedProps} />}
          {page === 22 && <Page22Exercise {...sharedProps} />}
        </WorkbookPageFrame>
      </main>
    </div>
  );
}
