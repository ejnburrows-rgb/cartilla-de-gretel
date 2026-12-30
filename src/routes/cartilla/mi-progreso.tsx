import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Award, BookOpen, Clock, Download, Sparkles, Target } from "lucide-react";
import { getMyProgress } from "@/lib/student.functions";
import { useLessonProgress } from "@/lib/lesson-progress";
import { getStudentSession } from "@/lib/student-session";
import { CATALOG, TOTAL_LESSONS } from "@/lib/lesson-catalog";
import { SimpleBarChart } from "@/components/cartilla/SimpleBarChart";
import { useRewards } from "@/lib/rewards";
import { motion } from "framer-motion";
import { downloadCSV, toCSV } from "@/lib/csv";
import { useLanguage } from "@/context/LanguageContext";
import { sCopy } from "@/content/student-copy";
import { GardenBackdrop } from "@/components/cartilla/GardenBackdrop";
import { KidButton } from "@/components/ui/KidButton";
import { Skeleton } from "@/components/ui/skeleton";
import { Shimmer } from "@/components/feel/Shimmer";
import { computeLessonStatus, type LessonProgressRow } from "@/lib/progress-calculation";

export const Route = createFileRoute("/cartilla/mi-progreso")({
  component: ProgressPage,
  head: () => ({ meta: [{ title: "Mi progreso — La Cartilla de Gretel" }] }),
  beforeLoad: () => {
    if (import.meta.env.VITE_CRM_REVIEW === "true") return;
    if (typeof window !== "undefined" && !getStudentSession()) {
      throw redirect({ to: "/cartilla/unirse" });
    }
  },
});

function ProgressPage() {
  return import.meta.env.VITE_CRM_REVIEW === "true" && !getStudentSession()
    ? <LocalProgress />
    : <MyProgress />;
}

function LocalProgress() {
  const { isCompleted } = useLessonProgress();
  const completedCount = CATALOG.filter((entry) => isCompleted(entry.n)).length;
  const exportLocal = () => {
    downloadCSV("mi-progreso-local.csv", toCSV(CATALOG.map((entry) => ({
      leccion: entry.n,
      titulo: entry.title,
      completada: isCompleted(entry.n) ? "sí" : "no",
    }))));
  };
  return (
    <main className="min-h-screen relative px-4 py-6 max-w-4xl mx-auto">
      <GardenBackdrop variant="soft" />
      <div className="relative z-10">
        <Link to="/cartilla/lecciones" className="inline-flex items-center gap-2 font-bold">
          <ArrowLeft className="w-4 h-4" /> Lecciones
        </Link>
        <h1 className="mt-6 text-3xl font-bold">Mi progreso</h1>
        <div className="mt-5 rounded-2xl border-2 border-[var(--book-teal)]/30 bg-[#fffaf0] p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3 text-sm font-bold">
            <span>Lecciones completadas</span>
            <span>{completedCount}/{TOTAL_LESSONS}</span>
          </div>
          <div
            className="mt-3 h-3 overflow-hidden rounded-full bg-stone-200"
            role="progressbar"
            aria-label="Lecciones completadas"
            aria-valuenow={completedCount}
            aria-valuemin={0}
            aria-valuemax={TOTAL_LESSONS}
          >
            <div
              className="h-full rounded-full bg-[var(--book-teal)] transition-[width]"
              style={{ width: `${Math.round((completedCount / TOTAL_LESSONS) * 100)}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-foreground">Progreso guardado en este navegador.</p>
        </div>
        <KidButton onClick={exportLocal} variant="outline" className="mt-4">
          <Download className="w-4 h-4" /> CSV
        </KidButton>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CATALOG.map((entry) => (
            <Link
              key={entry.n}
              to="/cartilla/leccion/$n"
              params={{ n: String(entry.n) }}
              className="kid-card p-4 border-l-4"
              style={{ borderLeftColor: entry.color }}
            >
              <span className="font-bold">{entry.n}. {entry.title}</span>
              <span className="block mt-1 text-sm font-semibold" style={{ color: isCompleted(entry.n) ? entry.color : undefined }}>
                {isCompleted(entry.n) ? "✓ Completada" : "Pendiente"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

type Event = {
  id: string;
  lesson_id: string;
  event_kind: string;
  score: number | null;
  total: number | null;
  time_seconds: number | null;
  meta: Record<string, unknown> | null;
  created_at: string;
};

function MyProgress() {
  const { lang } = useLanguage();
  const t = sCopy;
  const [data, setData] = useState<{
    student: { display_name: string; student_code: string };
    class: { name: string } | null;
    events: Event[];
    lessonProgress?: LessonProgressRow[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let currentToken = 0;

    const load = () => {
      // Invalidate any in-flight request FIRST, even when there is no
      // session: otherwise a pending request from a cleared session would
      // still pass the token check below and render stale student data.
      const token = ++currentToken;
      const s = getStudentSession();
      if (!s) {
        setData(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      
      getMyProgress({ data: { studentId: s.studentId, studentCode: s.studentCode } })
        .then((r) => {
          if (token === currentToken) {
            setData(r as never);
            setLoading(false);
          }
        })
        .catch((e) => {
          if (token === currentToken) {
            setError(e instanceof Error ? e.message : "Error desconocido");
            setLoading(false);
          }
        });
    };

    load();

    const handler = () => {
      load();
    };

    window.addEventListener("cartilla:student-session", handler);
    return () => {
      currentToken++;
      window.removeEventListener("cartilla:student-session", handler);
    };
  }, []);

  const summary = useMemo(() => {
    if (!data) return null;
    const completed = new Set<string>();
    const exByLesson: Record<string, { score: number; total: number; runs: number }> = {};
    const latestExerciseKeys = new Set<string>();
    let timeTotal = 0;
    const badges: string[] = [];
    let level: string | null = null;
    for (const e of data.events) {
      if (e.event_kind === "lesson_completed" && /^\d+$/.test(e.lesson_id)) completed.add(e.lesson_id);
      if (
        e.event_kind === "exercise" &&
        typeof e.score === "number" &&
        typeof e.total === "number"
      ) {
        const meta = (e.meta ?? {}) as Record<string, unknown>;
        const exercise = typeof meta.exercise === "string" ? meta.exercise : "exercise";
        const key = `${e.lesson_id}:${exercise}`;
        if (!latestExerciseKeys.has(key)) {
          latestExerciseKeys.add(key);
          const stat = (exByLesson[e.lesson_id] ??= { score: 0, total: 0, runs: 0 });
          stat.score += e.score;
          stat.total += e.total;
          stat.runs += 1;
        }
      }
      if (e.event_kind === "time") timeTotal += e.time_seconds ?? 0;
      if (e.event_kind === "badge") badges.push(String((e.meta ?? {}).name ?? "Insignia"));
      if (e.event_kind === "level" && !level) level = String((e.meta ?? {}).level ?? "—");
    }
    const statusByLesson = new Map<string, ReturnType<typeof computeLessonStatus>>();
    for (const row of data.lessonProgress ?? []) {
      const status = computeLessonStatus(row);
      statusByLesson.set(row.lesson_id, status);
      if (status === "completed" && /^\d+$/.test(row.lesson_id)) completed.add(row.lesson_id);
    }
    const weak = Object.entries(exByLesson)
      .filter(([, s]) => s.total >= 3 && s.score / s.total < 0.7)
      .map(([lesson]) => lesson);
    return { completed, statusByLesson, exByLesson, timeTotal, badges, level, weak };
  }, [data]);

  const rewards = useRewards(
    summary ? Array.from(summary.completed).map(Number) : [],
    summary?.exByLesson,
  );

  const exportCSV = () => {
    if (!data || !summary) return;
    const rows = CATALOG.map((entry) => {
      const ex = summary.exByLesson[String(entry.n)];
      const lessonId = String(entry.n);
      const isDone = summary.completed.has(lessonId);
      const status = summary.statusByLesson.get(lessonId);
      return {
        leccion: entry.n,
        titulo: entry.title,
        estado: isDone ? "completada" : status === "in_progress" ? "en progreso" : "pendiente",
        completada: isDone ? "sí" : "no",
        ejercicios: ex?.runs ?? 0,
        aciertos: ex?.score ?? 0,
        intentos: ex?.total ?? 0,
        porcentaje: ex && ex.total > 0 ? Math.round((ex.score / ex.total) * 100) + "%" : "",
      };
    });
    downloadCSV(`mi-progreso-${data.student.student_code}.csv`, toCSV(rows));
  };

  if (loading)
    return (
      <main className="min-h-screen relative px-4 py-6 max-w-4xl mx-auto">
        <GardenBackdrop variant="soft" />
        <div className="relative z-10 flex flex-col gap-6 max-w-2xl mx-auto mt-10">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-32 w-full rounded-2xl relative overflow-hidden">
            <Shimmer />
          </Skeleton>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        </div>
      </main>
    );
  if (error)
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 text-destructive p-6 text-center">
        <p>{error}</p>
        <Link
          to="/cartilla/unirse"
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-50"
        >
          Cambiar alumno / Salir
        </Link>
      </main>
    );
  if (!data || !summary) return null;

  const fmtMin = (s: number) => `${Math.floor(s / 60)} ${t.min[lang]} ${s % 60} s`;
  const chartBars = CATALOG.slice(0, 12).map((entry) => {
    const ex = summary.exByLesson[String(entry.n)];
    return {
      label: `L${entry.n}`,
      value: ex && ex.total > 0 ? Math.round((ex.score / ex.total) * 100) : 0,
      color: entry.color,
      sub: summary.completed.has(String(entry.n)) ? "✔" : "",
    };
  });

  return (
    <main className="min-h-screen relative px-4 py-6 max-w-4xl mx-auto">
      <GardenBackdrop variant="soft" />
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link
            to="/cartilla"
            className="inline-flex items-center gap-2 text-sm font-bold text-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" /> {t.cartilla[lang]}
          </Link>
          <Link
            to="/cartilla/unirse"
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 hover:bg-stone-50"
          >
            Cambiar alumno / Salir
          </Link>
        </div>

        <header className="mt-6 flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">
              {t.holaName[lang].replace("{name}", data.student.display_name)}
            </h1>
            <p className="text-sm text-foreground mt-1">
              {t.clase[lang]} <strong>{data.class?.name ?? "—"}</strong> · {t.tuCodigo[lang]}{" "}
              <span className="font-mono font-bold">{data.student.student_code}</span>
            </p>
          </div>
          <KidButton
            variant="outline"
            accent="var(--book-teal)"
            onClick={exportCSV}
            className="!px-3 !py-2 !text-sm"
          >
            <Download className="w-4 h-4" /> CSV
          </KidButton>
        </header>

        <section className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat
            icon={BookOpen}
            label={t.lecciones[lang]}
            value={`${summary.completed.size}/${TOTAL_LESSONS}`}
          />
          <Stat
            icon={Target}
            label={t.ejercicios[lang]}
            value={String(Object.values(summary.exByLesson).reduce((a, s) => a + s.runs, 0))}
          />
          <Stat icon={Clock} label={t.tiempo[lang]} value={fmtMin(summary.timeTotal)} />
          <Stat icon={Award} label={t.insignias[lang]} value={String(summary.badges.length)} />
        </section>

        {summary.weak.length > 0 && (
          <section className="mt-6 rounded-2xl border-2 border-warning/30 bg-warning/5 p-4">
            <h2 className="font-bold inline-flex items-center gap-2 text-[#855a00]">
              <Sparkles className="w-4 h-4" /> {t.teConvieneRepasar[lang]}
            </h2>
            <p className="text-sm text-foreground mt-1">{t.tuvisteErrores[lang]}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {summary.weak.map((n) => {
                const entry = CATALOG.find((e) => String(e.n) === n);
                if (!entry) return null;
                return (
                  <Link
                    key={n}
                    to="/cartilla/leccion/$n"
                    params={{ n }}
                    className="px-3 py-1.5 rounded-full text-xs font-bold border-2"
                    style={{ borderColor: entry.color, color: entry.color }}
                  >
                    L{entry.n} — {entry.title}
                  </Link>
                );
              })}
            </div>
            <Link
              to="/cartilla/repaso"
              className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
            >
              {t.irRepaso[lang]}
            </Link>
          </section>
        )}

        {/* Trophy Case & Sticker Book */}
        <section className="mt-6">
          <h2 className="font-bold mb-3 text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" /> Colección de Logros
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="kid-card p-4">
              <h3 className="font-bold text-foreground mb-3 text-sm uppercase tracking-wider">
                Tus Stickers
              </h3>
              <div className="flex flex-wrap gap-2">
                {rewards.allStickers.map((s) => {
                  const earned = rewards.stickers.includes(s.lessonId);
                  return (
                    <div
                      key={s.id}
                      className={`w-12 h-12 flex items-center justify-center rounded-xl text-2xl transition-all duration-300 ${earned ? "bg-secondary scale-100 opacity-100" : "bg-foreground/5 scale-95 opacity-40 grayscale"}`}
                      title={s.name}
                    >
                      {s.emoji}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="kid-card p-4">
              <h3 className="font-bold text-foreground mb-3 text-sm uppercase tracking-wider">
                Tus Trofeos
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {rewards.allBadges.map((b) => {
                  const earned = rewards.badges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`flex items-center gap-3 p-2 rounded-xl transition-all ${earned ? "bg-amber-100/50" : "opacity-50 grayscale"}`}
                    >
                      <div className="text-3xl">{b.emoji}</div>
                      <div>
                        <div
                          className="font-bold text-sm text-foreground"
                        >
                          {b.name}
                        </div>
                        <div className="text-xs text-foreground">{b.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 kid-card p-4">
          <h2 className="font-bold mb-3">{t.aciertosPorLeccion[lang]}</h2>
          <div className="simple-bar-chart-container"><style>{` .simple-bar-chart-container .text-foreground\\/60, .simple-bar-chart-container .text-foreground\\/40 { color: hsl(var(--foreground)) !important; } `}</style><SimpleBarChart bars={chartBars} max={100} formatValue={(v) => `${v}%`} /></div>
        </section>

        <section className="mt-6">
          <h2 className="font-bold mb-3 text-lg">{t.tus24Lecciones[lang]}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CATALOG.map((entry) => {
              const lessonId = String(entry.n);
              const isDone = summary.completed.has(lessonId);
              const isInProgress =
                !isDone && summary.statusByLesson.get(lessonId) === "in_progress";
              const ex = summary.exByLesson[lessonId];
              const pct = ex && ex.total > 0 ? Math.round((ex.score / ex.total) * 100) : null;
              return (
                <Link
                  to="/cartilla/leccion/$n"
                  params={{ n: String(entry.n) }}
                  key={entry.n}
                  className="kid-card p-3 flex items-center gap-3 hover:-translate-y-0.5 transition"
                  style={{ borderLeftWidth: 4, borderLeftColor: entry.color }}
                >
                  <div className="text-xs font-bold w-8 text-foreground">{entry.n}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{entry.title}</div>
                    <div className="text-xs text-foreground mt-0.5">
                      {isDone ? (
                        <span className="text-success font-bold">✔ {t.completada[lang]}</span>
                      ) : isInProgress ? (
                        <span className="font-bold text-[#8a681d]">{t.enProgreso[lang]}</span>
                      ) : (
                        <span>{t.pendiente[lang]}</span>
                      )}
                      {pct !== null && (
                        <span className="ml-2">
                          · {pct}% {t.acierto[lang]}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BookOpen;
  label: string;
  value: string;
}) {
  return (
    <div className="kid-card p-3 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-foreground">{label}</div>
        <div className="font-bold truncate">{value}</div>
      </div>
    </div>
  );
}

