import { GRETEL_APPROVED_MASTER_SRC } from "@/lib/gretel-master";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Check, Music, Play, Sparkles } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { CATALOG, TOTAL_LESSONS, type CatalogEntry } from "@/lib/lesson-catalog";
import { useLessonProgress } from "@/lib/lesson-progress";
import { readLearnerResume } from "@/lib/learner-resume";
import { playUiTick } from "@/lib/piano-audio";
import { requestLessonFullscreen } from "@/lib/lesson-fullscreen";
import { audioEngine } from "@/lib/audio-engine";

export const Route = createFileRoute("/cartilla/lecciones")({
  component: Lecciones,
  head: () => ({ meta: [{ title: "Mis lecciones — La Cartilla de Gretel" }] }),
});

function lessonLetter(entry: CatalogEntry): string {
  if (entry.kind === "consonant") return entry.letter === "rr" ? "rr" : entry.letter.toUpperCase();
  if (entry.kind === "vowel") return entry.vowel.toUpperCase();
  return "AEIOU";
}

function lessonSyllables(entry: CatalogEntry): string {
  if (entry.kind === "consonant") return entry.data.syllables.join(" · ");
  if (entry.kind === "vowel") return `${entry.vowel.toUpperCase()} ${entry.vowel}`;
  return "a · e · i · o · u";
}

function lessonPicture(entry: CatalogEntry): string | undefined {
  if (entry.kind === "consonant") {
    return (
      entry.data.vocab.find((v) => v.illustrationSrc && !v.illustrationSrc.endsWith(".svg"))?.illustrationSrc ??
      entry.data.vocab.find((v) => v.illustrationSrc)?.illustrationSrc
    );
  }
  if (entry.kind === "vowel") {
    return (
      entry.lesson.vocab.find((v) => v.illustrationSrc && !v.illustrationSrc.endsWith(".svg"))?.illustrationSrc ??
      entry.lesson.vocab.find((v) => v.illustrationSrc)?.illustrationSrc
    );
  }
  return "/cartilla/images/cover.png";
}

type LessonFilter = "all" | "vowels" | "consonants";

function Lecciones() {
  const { isCompleted, completed } = useLessonProgress();
  const [filter, setFilter] = useState<LessonFilter>("all");
  const [lessonAck] = useState<{ lesson: number; doneCount: number } | null>(() => {
    try {
      const raw = window.sessionStorage.getItem("cartilla.lesson-ack.v1");
      if (!raw) return null;
      window.sessionStorage.removeItem("cartilla.lesson-ack.v1");
      const parsed = JSON.parse(raw) as { lesson?: unknown; doneCount?: unknown };
      if (typeof parsed.lesson === "number" && typeof parsed.doneCount === "number") {
        return { lesson: parsed.lesson, doneCount: parsed.doneCount };
      }
      return null;
    } catch {
      return null;
    }
  });
  const resume = readLearnerResume();
  const doneCount = [...completed].filter((n) => n >= 1 && n <= TOTAL_LESSONS).length;
  const firstUnfinished = CATALOG.find((entry) => !isCompleted(entry.n))?.n ?? null;
  const currentLesson = firstUnfinished ?? TOTAL_LESSONS;
  const continueLesson =
    resume && !isCompleted(resume.lesson)
      ? resume.lesson
      : firstUnfinished !== null && (resume || doneCount > 0)
        ? firstUnfinished
        : null;
  const progressPercent = Math.round((doneCount / TOTAL_LESSONS) * 100);

  const handleTileClick = () => {
    playUiTick();
    audioEngine.playPageTurn(true);
    requestLessonFullscreen();
  };

  const filteredCatalog = CATALOG.filter((entry) => {
    if (filter === "vowels") return entry.kind === "intro" || entry.kind === "vowel";
    if (filter === "consonants") return entry.kind === "consonant";
    return true;
  });

  return (
    <main className="lc-lessons">
      <header className="lc-lessons__header">
        <Link to="/cartilla" className="lc-lessons__back">
          <ArrowLeft size={20} /> Cartilla
        </Link>
        {lessonAck && lessonAck.doneCount < TOTAL_LESSONS && (
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mb-3 flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-4 py-3 text-emerald-950 shadow-xs"
            data-testid="lesson-ack-banner"
          >
            <p className="m-0 text-sm font-bold sm:text-base">
              ¡Terminaste la lección {lessonAck.lesson}! Llevas {doneCount} de {TOTAL_LESSONS} lecciones.{" "}
              {firstUnfinished !== null
                ? `Te faltan ${TOTAL_LESSONS - doneCount}; sigue con las lecciones pendientes.`
                : ""}
            </p>
            {firstUnfinished !== null && (
              <Link
                to="/cartilla/leccion/$n"
                params={{ n: String(firstUnfinished) }}
                onClick={handleTileClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-extrabold text-white shadow-2xs transition hover:bg-emerald-800"
              >
                <Play size={16} fill="currentColor" /> Ir a la lección {firstUnfinished}
              </Link>
            )}
          </div>
        )}
        <section className="lc-lessons__companion-card" aria-label="Progreso y lecciones">
          <div className="lc-lessons__companion-content">
            <div className="lc-lessons__bubble">
              <span className="lc-lessons__bubble-tag">Gretel dice:</span>
              <p className="lc-lessons__bubble-text">
                ¡Hola! Elige cualquier lección para abrir tu cuaderno de trabajo.
              </p>
            </div>
            <h1 className="lc-lessons__title">Mis lecciones</h1>
            <div className="lc-lessons__progress-row">
              <div className="lc-lessons__progress-bar-wrap" aria-hidden="true">
                <div
                  className="lc-lessons__progress-bar-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="lc-progress-pill">
                Llevas {doneCount} de {TOTAL_LESSONS}
              </span>
            </div>
            {continueLesson !== null && (
              <Link
                to="/cartilla/leccion/$n"
                params={{ n: String(continueLesson) }}
                onClick={handleTileClick}
                className="lc-lessons__continue-btn"
              >
                <Play size={18} fill="currentColor" /> Continuar lección {continueLesson}
              </Link>
            )}
          </div>
          <div className="lc-lessons__companion-figure">
            <div className="lc-lessons__gretel-grounded">
              <img
                src={GRETEL_APPROVED_MASTER_SRC}
                alt="Gretel"
                draggable={false}
                className="lc-lessons__gretel-img"
              />
              <div className="lc-lessons__gretel-shadow" />
            </div>
          </div>
        </section>
      </header>

      <div className="mx-auto mb-4 flex max-w-[1280px] flex-wrap items-center gap-3">
        <Link
          to="/cartilla/cuaderno"
          className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-stone-800 shadow-2xs transition hover:bg-amber-50"
        >
          <BookOpen className="h-4 w-4 text-amber-700" /> Cuaderno Completo
        </Link>
        <a
          href="/cartilla/practica?modo=piano"
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-stone-800 shadow-2xs transition hover:bg-emerald-50"
        >
          <Music className="h-4 w-4 text-emerald-700" /> El Piano Hablador
        </a>
        <Link
          to="/cartilla/practica"
          className="inline-flex items-center gap-2 rounded-2xl border border-sky-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-stone-800 shadow-2xs transition hover:bg-sky-50"
        >
          <Sparkles className="h-4 w-4 text-sky-700" /> Minijuegos y Práctica
        </Link>
      </div>

      <div className="mx-auto mb-5 flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
        <p className="lc-lessons__persistence-note m-0">
          Tu escritura y tus dibujos se conservan en este navegador. Todas las 24 lecciones están abiertas.
        </p>
        <div className="inline-flex rounded-xl border border-stone-300 bg-white p-1 shadow-2xs" role="group" aria-label="Filtrar lecciones">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
              filter === "all" ? "bg-amber-900 text-white" : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            Todas (1–24)
          </button>
          <button
            type="button"
            onClick={() => setFilter("vowels")}
            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
              filter === "vowels" ? "bg-amber-900 text-white" : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            Vocales (1–6)
          </button>
          <button
            type="button"
            onClick={() => setFilter("consonants")}
            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
              filter === "consonants" ? "bg-amber-900 text-white" : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            Consonantes (7–24)
          </button>
        </div>
      </div>

      <section className="lc-lesson-grid" aria-label="24 lecciones">
        {filteredCatalog.map((entry) => {
          const done = isCompleted(entry.n);
          const current = !done && entry.n === currentLesson;
          const picture = lessonPicture(entry);
          return (
            <Link
              key={entry.n}
              to="/cartilla/leccion/$n"
              params={{ n: String(entry.n) }}
              onClick={handleTileClick}
              className={`lc-lesson-tile${current ? " is-current" : ""}${done ? " is-done" : ""}`}
              style={{ "--lesson-color": entry.color } as CSSProperties}
              aria-label={`Lección ${entry.n}: ${entry.title}`}
            >
              <span className="lc-lesson-tile__number">{entry.n}</span>
              {picture ? (
                <img
                  src={picture}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="lc-lesson-tile__art"
                />
              ) : null}
              <strong className="lc-lesson-tile__letter">{lessonLetter(entry)}</strong>
              <span className="lc-lesson-tile__syllables">{lessonSyllables(entry)}</span>
              {done ? (
                <span className="lc-lesson-tile__done" aria-label="Completada">
                  <Check size={20} />
                </span>
              ) : null}
            </Link>
          );
        })}
      </section>
    </main>
  );
}
