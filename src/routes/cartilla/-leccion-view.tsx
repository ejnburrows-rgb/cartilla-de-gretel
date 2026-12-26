import { DemoStudentBanner } from "@/components/cartilla/DemoStudentBanner";
import { DemoControlCenter } from "@/components/cartilla/DemoControlCenter";
import { getDemoStudentSession } from "@/lib/demo-student-session";
import { listSeedStudentAssignments } from "@/lib/seed-data";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@/lib/useServerFn";
import { ArrowLeft } from "lucide-react";
import { CATALOG, TOTAL_LESSONS, consonantPrintedLetter, type CatalogEntry } from "@/lib/lesson-catalog";
import { useLessonProgress, isDemoNavigationEnabled, isLessonCompleted, isLessonUnlocked, markLessonCompleted } from "@/lib/lesson-progress";
import { recordEvent, useStudentSession } from "@/lib/student-session";
import { pageCompletionState } from "@/lib/page-completion";
import { computeLessonStatus, type LessonProgressRow } from "@/lib/progress-calculation";
import { listMyAssignments } from "@/lib/assignments.functions";
import { getMyProgress, saveLastPage } from "@/lib/student.functions";
import { useLanguage } from "@/context/LanguageContext";
import { sCopy } from "@/content/student-copy";
import { learnerScope, useLearnerScope } from "@/lib/learner-storage";
import { readLearnerResume, saveLearnerResume } from "@/lib/learner-resume";
import { gretelEvent } from "@/lib/gretel-bus";

import { NativeLessonViewer } from "@/components/StudentBook/NativeLessonViewer";
import "@/styles/lesson-fit.css";
// Wave 1 (2026-10-19): page-scoped cutoff fixes for L11/L12/L16 only.
import "@/styles/lesson-cutoff-fixes.css";
import { exitLessonFullscreen, requestLessonFullscreen } from "@/lib/lesson-fullscreen";
import { buildPageArray } from "@/utils/buildPageArray";
import { PIANO_LESSONS, PianoLessonSection } from "@/components/cartilla/PianoLessonSection";
import { ActivityCarousel } from "@/components/cartilla/ActivityCarousel";
import { getPracticePictureWords } from "@/lib/vocabulary-sources";
import { usePianoListening } from "@/hooks/usePianoListening";
import { GretelCinematic } from "@/components/gretel/GretelCinematic";
import { getCompletionCinematic, type GretelCinematic as GretelCinematicSpec } from "@/content/gretel-cinematics";
import { GardenScene } from "@/components/cartilla/GardenScene";
import "@/styles/interactive-exercises.css";
import "@/styles/gretel.css";

function readInitialLessonTab(): "book" | "piano" | "review" {
  if (typeof window === "undefined") return "book";
  const modo = new URLSearchParams(window.location.search).get("modo");
  if (modo === "piano") return "piano";
  if (modo === "review" || modo === "repaso") return "review";
  return "book";
}

export function Leccion() {
  const { lang } = useLanguage();
  const t = sCopy;
  const { n: nParam } = useParams({ from: "/cartilla/leccion/$n" });
  const navigate = useNavigate();
  const n = Number(nParam);
  const [lessonTab, setLessonTab] = useState<"book" | "piano" | "review">(readInitialLessonTab);
  const [reviewStarted, setReviewStarted] = useState(false);
  const [completionCinematic, setCompletionCinematic] = useState<GretelCinematicSpec | null>(null);
  useLessonProgress();
  const session = useStudentSession();
  const demo = getDemoStudentSession();
  const scope = useLearnerScope();
  const entry = useMemo<CatalogEntry | undefined>(() => CATALOG.find((e) => e.n === n), [n]);

  // Build this lesson from the canonical structured workbook page data.
  // All instructional pages render through the native learning surface.
  // A hidden Piano must not leave an empty leaf after the last printed page.
  const { supported: pianoSupported, processing: pianoProcessing } = usePianoListening({ enabled: PIANO_LESSONS.has(n), lang: "es-MX", onFinal: () => {} });
  // A late Piano response must never shift a page the child already turned.
  const [turnedWhileChecking, setTurnedWhileChecking] = useState<string>();
  const readingKey = JSON.stringify([scope, n]);
  const includePiano = pianoSupported && turnedWhileChecking !== readingKey;
  const pages = useMemo(() => buildPageArray(n, includePiano), [n, includePiano]);
  const printedPages = pages.map((page) => page.pageNumber).filter((page): page is number => typeof page === "number");
  const pageRange = printedPages.length ? `${printedPages[0]}-${printedPages.at(-1)}` : entry?.pages;

  const fetchAssignments = useServerFn(listMyAssignments);
  const { data: assignments } = useQuery({
    queryKey: ["my-assignments", demo?.classId ?? session?.classId, demo?.studentId ?? session?.studentId],
    queryFn: () =>
      demo ? Promise.resolve(listSeedStudentAssignments(demo)) : session
        ? fetchAssignments({
            data: {
              classId: session.classId,
              studentId: session.studentId,
              studentCode: session.studentCode,
            },
          })
        : Promise.resolve([]),
    enabled: !!session || !!demo,
  });
  const assignment = useMemo(
    () => (assignments ?? []).find((a: { lesson_id: string }) => a.lesson_id === String(n)),
    [assignments, n],
  );

  const fetchProgress = useServerFn(getMyProgress);
  const {
    data: progressData,
    isFetched,
    isError,
  } = useQuery({
    queryKey: ["my-progress", session?.studentId],
    queryFn: () =>
      session
        ? fetchProgress({
            data: { studentId: session.studentId, studentCode: session.studentCode },
          })
        : Promise.resolve(null),
    enabled: !!session,
    // Never block the workbook forever when Supabase is down / session is stale.
    retry: 1,
  });
  // Without a session, render immediately. With a session, wait until the
  // query settles (success OR error) so a dead backend can't blank the page.
  const progressReady = !session || isFetched || isError;
  const initialPage = useMemo(() => {
    // Old lesson-24 bookmarks numbered the missing page 87 at index 0. New
    // bookmarks carry the printed page, so this fallback migration runs once.
    const resolveSavedIndex = (savedIndex: number, printedPage?: number, pageId?: string, isLocalBookmark = false) => {
      if (typeof printedPage === "number" && Number.isInteger(printedPage)) {
        const matching = pages.findIndex((page) => page.pageNumber === printedPage);
        if (matching >= 0) return matching;
      }
      const identified = pageId ? pages.findIndex((page) => page.id === pageId) : -1;
      if (identified >= 0) return identified;
      // Piano has no printed number. A legacy local bookmark uses a current
      // page index, but backend last_page remains a printed-page offset.
      if (isLocalBookmark && pages[savedIndex]?.id === "piano-lesson-" + n) return savedIndex;
      const migrated = n === 24 ? Math.max(0, savedIndex - 1) : savedIndex;
      return Math.min(Math.max(0, migrated), Math.max(0, pages.length - 1));
    };
    const local = readLearnerResume(n);
    if (local) return resolveSavedIndex(local.page, local.printedPage, local.pageId, true);
    if (!session) return 0;
    const lessonProgress =
      (
        progressData as {
          lessonProgress?: Array<{ lesson_id: string; last_page?: number | null }>;
        } | null
      )?.lessonProgress ?? [];
    const row = lessonProgress.find((p) => p.lesson_id === String(n));
    return resolveSavedIndex(row?.last_page ?? 0);
  // The local bookmark depends on learner scope, not just backend session.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, session, progressData, n, pages.length]);

  // A stored Piano bookmark must survive a reopen where Piano is currently
  // unavailable: the lesson still opens on the last printed page, but the
  // mount save below must not rewrite the bookmark to that fallback page,
  // or a later reopen with Piano available would never return to Piano.
  // Only explicit Piano identities (pageId) are preserved here; legacy
  // bookmarks without an identity keep the existing migration behavior.
  const storedPianoBookmarkUnavailable = useMemo(() => {
    const local = readLearnerResume(n);
    if (!local?.pageId || local.pageId !== `piano-lesson-${n}`) return false;
    return pages.every((page) => page.id !== local.pageId);
  }, [scope, n, pages]);

  useEffect(() => {
    setLessonTab(readInitialLessonTab());
    setReviewStarted(false);
  }, [n]);
  // Laptop full screen (owner decision 2026-10-12). Opening a lesson from the
  // lesson list already asks for it; if the lesson was opened another way,
  // the first tap on the page paper (not on an activity) asks once. Leaving
  // the lesson returns the browser to normal.
  useEffect(() => {
    const onFirstPaperTap = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.("button, a, input, textarea, select, canvas, svg, [role='button']")) return;
      document.removeEventListener("pointerdown", onFirstPaperTap);
      requestLessonFullscreen();
    };
    document.addEventListener("pointerdown", onFirstPaperTap);
    return () => {
      document.removeEventListener("pointerdown", onFirstPaperTap);
      // Leave full screen only when the child really leaves the lessons (not
      // when React re-mounts this view or opens the next lesson).
      window.setTimeout(() => {
        if (!window.location.pathname.startsWith("/cartilla/leccion/")) exitLessonFullscreen();
      }, 0);
    };
  }, []);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    const fail = () => setSaveFailed(true);
    window.addEventListener("cartilla:work-save-failed", fail);
    return () => window.removeEventListener("cartilla:work-save-failed", fail);
  }, []);

  const gardenRef = useRef<HTMLDivElement>(null);
  const saveLastPageFn = useServerFn(saveLastPage);
  useEffect(() => setTurnedWhileChecking(undefined), [readingKey]);
  const handlePageChange = (index: number) => {
    if (pianoProcessing === "checking") setTurnedWhileChecking(readingKey);
    // Slight page-movement parallax on the garden scene — set imperatively so
    // the workbook and its interactive flip never re-render. CSS caps + eases
    // it and disables it under prefers-reduced-motion (garden-scene.css).
    gardenRef.current?.style.setProperty("--garden-parallax", String(index));
    saveLearnerResume(n, index, pages[index]?.pageNumber, pages[index]?.id);
    if (!session) return;
    void saveLastPageFn({
      data: {
        studentId: session.studentId,
        studentCode: session.studentCode,
        lessonId: String(n),
        page: n === 24 ? index + 1 : index,
      },
    }).catch(() => {
      // Best-effort: last-page persistence is a resume convenience, never
      // blocks reading. getMyProgress remains the source of truth next load.
    });
  };

  // A signed-in student may have finished the previous or current lesson on another device.
  const accountCompletedPrevious = useMemo(() => {
    const data = progressData as {
      events?: Array<{ event_kind: string; lesson_id: string }>;
      lessonProgress?: LessonProgressRow[];
    } | null;
    if (!data || n <= 1) return false;
    const previous = String(n - 1);
    return (
      (data.events ?? []).some((e) => e.event_kind === "lesson_completed" && e.lesson_id === previous) ||
      (data.lessonProgress ?? []).some(
        (row) => row.lesson_id === previous && computeLessonStatus(row) === "completed",
      )
    );
  }, [progressData, n]);
  const accountCompletedCurrent = useMemo(() => {
    const data = progressData as {
      events?: Array<{ event_kind: string; lesson_id: string }>;
      lessonProgress?: LessonProgressRow[];
    } | null;
    if (!data) return false;
    const current = String(n);
    return (
      (data.events ?? []).some((e) => e.event_kind === "lesson_completed" && e.lesson_id === current) ||
      (data.lessonProgress ?? []).some(
        (row) => row.lesson_id === current && computeLessonStatus(row) === "completed",
      )
    );
  }, [progressData, n]);
  // Pages strictly before the cloud-saved resume page were already passed on
  // another device; pages at or after it stay gated locally.
  const cloudResumeIndex = useMemo(() => {
    if (!session || !progressData) return 0;
    const lessonProgress =
      (
        progressData as {
          lessonProgress?: Array<{ lesson_id: string; last_page?: number | null }>;
        } | null
      )?.lessonProgress ?? [];
    const row = lessonProgress.find((p) => p.lesson_id === String(n));
    if (!row || typeof row.last_page !== "number" || row.last_page <= 0) return 0;
    const migrated = n === 24 ? Math.max(0, row.last_page - 1) : row.last_page;
    return Math.min(Math.max(0, migrated), pages.length);
  }, [session, progressData, n, pages.length]);
  // Voice capability can delay bookmark migration, never the printed pages.
  const accessDecided = progressReady;
  const unlocked = typeof window === "undefined" || isLessonUnlocked(n) || accountCompletedPrevious;
  const demoNavigation = typeof window !== "undefined" && isDemoNavigationEnabled();
  const startedAt = useRef<number>(Date.now());

  // A rejected direct link must not replace the learner's Continue bookmark.
  useEffect(() => {
    if (entry && accessDecided && unlocked && turnedWhileChecking !== readingKey && pianoProcessing !== "checking" && !storedPianoBookmarkUnavailable) {
      saveLearnerResume(n, initialPage, pages[initialPage]?.pageNumber, pages[initialPage]?.id);
    }
  }, [scope, n, entry, accessDecided, unlocked, turnedWhileChecking, readingKey, pianoProcessing, initialPage, pages, storedPianoBookmarkUnavailable]);

  useEffect(() => {
    if (entry && accessDecided && !unlocked) navigate({ to: "/cartilla/lecciones" });
  }, [entry, navigate, unlocked, accessDecided]);


  useEffect(() => {
    const ownerScope = scope;
    const ownerLesson = String(n);
    const intervalStart = Date.now();
    startedAt.current = intervalStart;
    return () => {
      // Never attribute elapsed time from a previous demo/student scope to a newly restored learner.
      if (learnerScope() !== ownerScope) return;
      const secs = Math.round((Date.now() - intervalStart) / 1000);
      if (secs >= 5) recordEvent({ lessonId: ownerLesson, kind: "time", timeSeconds: secs });
    };
  }, [n, scope]);

  if (!entry || !unlocked) return null;

  const isLast = n >= TOTAL_LESSONS;
  const pct = Math.round((n / TOTAL_LESSONS) * 100);
  const reviewWords = getPracticePictureWords(n);
  const reviewSyllables = entry.kind === "intro"
    ? ["a", "e", "i", "o", "u"]
    : entry.kind === "vowel"
      ? [entry.vowel]
      : entry.data.syllables;
  const reviewLetter = entry.kind === "consonant" ? entry.letter : entry.kind === "vowel" ? entry.vowel : "";

  const advanceAfterCompletion = () => {
    const bookFinished = completionCinematic?.kind === "final";
    setCompletionCinematic(null);
    if (isLast || bookFinished) navigate({ to: "/cartilla/lecciones" });
    else navigate({ to: "/cartilla/leccion/$n", params: { n: String(n + 1) } });
  };

  const goNext = () => {
    if (!reviewStarted) {
      setReviewStarted(true);
      setLessonTab("review");
      return;
    }
    // Completed lessons can be revisited and finished without repeating cleared work
    // or awarding a duplicate completion event.
    if (isLessonCompleted(n) || accountCompletedCurrent) {
      advanceAfterCompletion();
      return;
    }
    // Recheck every required page at the award boundary for unfinished lessons.
    // Demo navigation may browse onward, but must never award unfinished work.
    // Pages strictly before a cloud-resumed page were already passed on another device.
    const allPagesComplete = pages.every(
      (page, index) =>
        typeof page.pageNumber !== "number" ||
        index < cloudResumeIndex ||
        pageCompletionState(page.pageNumber, n).complete,
    );
    if (!allPagesComplete) {
      if (demoNavigation) advanceAfterCompletion();
      else setLessonTab("book");
      return;
    }
    // Read the saved progress before this lesson joins it.
    const cinematic = getCompletionCinematic(n, isLessonCompleted);
    markLessonCompleted(n);
    recordEvent({ lessonId: String(n), kind: "lesson_completed" });
    gretelEvent("lesson:complete");
    if (cinematic) {
      setCompletionCinematic(cinematic);
      return;
    }
    if (isLast) {
      const doneCount = CATALOG.filter((item) => item.n === n || isLessonCompleted(item.n)).length;
      if (doneCount < TOTAL_LESSONS) {
        try {
          window.sessionStorage.setItem(
            "cartilla.lesson-ack.v1",
            JSON.stringify({ lesson: n, doneCount }),
          );
        } catch {
          /* ignore storage errors */
        }
      }
    }
    advanceAfterCompletion();
  };

  return (
    <div className={`lc-lesson-shell lc-lesson-shell--fit ${n === 16 ? "lc-lesson-16" : ""} min-h-screen flex flex-col`}>
      <DemoStudentBanner />
      <header className="lc-lesson-header flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/cartilla/lecciones"
          className="lc-lesson-header__back"
        >
          <ArrowLeft className="w-5 h-5" /> Mis lecciones
        </Link>
        {session && !demoNavigation && (
          <Link
            to="/cartilla/unirse"
            className="no-print rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            Cambiar alumno / Salir
          </Link>
        )}
        {demoNavigation && (
          <label className="no-print flex items-center gap-2 text-xs font-bold text-stone-700">
            <span>Ir a lección:</span>
            <select
              aria-label="Cambiar de lección"
              value={String(n)}
              onChange={(e) => {
                const targetN = e.target.value;
                if (targetN) {
                  navigate({ to: "/cartilla/leccion/$n", params: { n: targetN } });
                }
              }}
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-900 shadow-2xs"
            >
              {CATALOG.map((item) => (
                <option key={item.n} value={String(item.n)}>
                  Lección {item.n} — {item.title}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>
      <DemoControlCenter currentLesson={n} floating />
      {saveFailed && <p role="alert" className="mx-3 rounded-xl bg-amber-100 p-3 text-amber-950">No se pudo guardar tu trabajo. Mantén esta página abierta y libera espacio en este navegador antes de salir.</p>}
      <main className="lc-lesson-main flex-1 px-3 pb-6 max-w-7xl w-full mx-auto flex flex-col items-center">
        <div className="lc-lesson-main__intro w-full max-w-3xl text-left mb-4">
          <div className="text-xs font-bold uppercase tracking-wide text-foreground/50">
            {t.leccion[lang]} {n} · {t.paginas[lang].toLowerCase()} {pageRange}
          </div>
        </div>

        {assignment && (
          <p role="status" className="mb-4 w-full max-w-3xl rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
            <strong>{t.tareaAsignada[lang]}</strong> {assignment.title}
          </p>
        )}

        <nav className="mb-4 flex w-full max-w-3xl gap-2 flex-wrap" aria-label="Vista de la lección">
          <button
            type="button"
            aria-pressed={lessonTab === "book"}
            onClick={() => setLessonTab("book")}
            className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-bold transition ${lessonTab === "book" ? "border-amber-700 bg-amber-50 text-amber-950 shadow-xs" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"}`}
          >
            Páginas del Cuaderno
          </button>
          {PIANO_LESSONS.has(n) ? (
            <button
              type="button"
              aria-pressed={lessonTab === "piano"}
              onClick={() => setLessonTab("piano")}
              className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-bold transition ${lessonTab === "piano" ? "border-amber-700 bg-amber-50 text-amber-950 shadow-xs" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"}`}
            >
              Cancionero / Piano
            </button>
          ) : (
            <a
              href={`/cartilla/practica?modo=piano&lesson=${n}`}
              className="min-h-11 flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold text-stone-700 hover:bg-stone-50 text-center flex items-center justify-center"
            >
              Piano de la lección
            </a>
          )}
          <button
            type="button"
            aria-pressed={lessonTab === "review"}
            onClick={() => setLessonTab("review")}
            className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-bold transition ${lessonTab === "review" ? "border-amber-700 bg-amber-50 text-amber-950 shadow-xs" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"}`}
          >
            Práctica y Actividades
          </button>
        </nav>

        {/* Native workbook pages remain in the canonical lesson order. */}
        <div className="w-full">
          {progressReady && completionCinematic && (
            <GretelCinematic
              cinematic={completionCinematic}
              onComplete={advanceAfterCompletion}
            />
          )}
          <GardenScene ref={gardenRef}>
            {!progressReady && <p role="status" className="p-6 text-center">Preparando las páginas…</p>}
            {progressReady && lessonTab === "book" && (
              <NativeLessonViewer
                key={`${n}:${scope}:${pages[initialPage]?.id === "piano-lesson-" + n ? "piano" : "print"}`}
                pages={pages}
                chapterLabel={`${t.leccion[lang]} ${n} · ${entry.kind === "consonant" ? consonantPrintedLetter(entry.letter) : entry.title}`}
                initialPage={initialPage}
                onPageChange={handlePageChange}
                onFinish={goNext}
                lessonNumber={n}
                demoUnlocked={demoNavigation}
                autoTurn
                swipe
              />
            )}
            {progressReady && lessonTab === "piano" && (
              <div className="mx-auto w-full max-w-5xl rounded-3xl bg-[#FBF7EE] p-3 sm:p-6">
                <PianoLessonSection lessonNumber={n} showAvailabilityMessage />
              </div>
            )}
            {progressReady && lessonTab === "review" && (
              <section className="mx-auto w-full max-w-5xl space-y-4 rounded-3xl bg-[#FBF7EE] p-3 sm:p-6" aria-label="Repaso final de la lección">
                <div className="rounded-2xl bg-white p-4 sm:p-6">
                  <h2 className="text-xl font-black text-stone-900">Repaso final · {entry.title}</h2>
                  <p className="mt-1 text-sm text-stone-600" data-vocab-source={reviewWords.book}>{reviewWords.sourceLabel}</p>
                  <ActivityCarousel
                    lessonNumber={n}
                    syllables={reviewSyllables}
                    words={reviewWords.items}
                    letter={reviewLetter}
                    color={entry.color}
                    lessonId={String(n)}
                  />
                </div>
                <button type="button" onClick={goNext} className="min-h-12 w-full rounded-xl bg-amber-700 px-5 py-3 font-black text-white">
                  Terminar lección
                </button>
              </section>
            )}
          </GardenScene>

        </div>
      </main>
      {/* Completion controls never cover the learning page. */}
    </div>
  );
}
