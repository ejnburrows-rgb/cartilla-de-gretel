import {
  createLazyFileRoute,
  Link,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, ArrowLeft, Loader2 } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { setStudentSession } from "@/lib/student-session";
import { isTeacherSignupEnabled } from "@/lib/pilot-gate";
import { signInSeedTeacher, startTeacherReview } from "@/lib/seed-data";
import {
  checkNewPassword,
  MIN_NEW_PASSWORD_LENGTH,
} from "@/lib/password-strength";
import "@/styles/teacher-chrome.css";

export const Route = createLazyFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      sessionStorage.getItem("cartilla.auth.unauthorized")
    ) {
      sessionStorage.removeItem("cartilla.auth.unauthorized");
      setUnauthorized(true);
      supabase.auth.signOut();
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/cartilla/teacher" });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setStudentSession(null);

      if (
        mode === "login" &&
        !import.meta.env.PROD &&
        import.meta.env.VITE_ALLOW_DEMO_MODE === "true"
      ) {
        try {
          signInSeedTeacher(email, password);
          navigate({ to: "/cartilla/teacher" });
          return;
        } catch {
          if (!isSupabaseConfigured) {
            throw new Error("Credenciales inválidas (modo demo).");
          }
        }
      }

      if (mode === "signup") {
        if (!isTeacherSignupEnabled()) {
          throw new Error(
            "El registro de maestros está desactivado en el modo piloto.",
          );
        }
        const strength = checkNewPassword(password, { email, fullName });
        if (!strength.ok) throw new Error(strength.message);

        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/cartilla/teacher`,
            data: { full_name: fullName },
          },
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
      }
      navigate({ to: "/cartilla/teacher" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="teacher-chrome min-h-screen px-4 py-8">
      <div className="max-w-md mx-auto">
        <Link
          to="/cartilla"
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--tc-ink-soft)] hover:text-[var(--tc-ink)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Cartilla
        </Link>
        <header className="mt-8 text-center">
          <div className="teacher-chrome__brand-mark mx-auto w-14 h-14 rounded-2xl text-white flex items-center justify-center">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="mt-4 text-3xl font-black text-[var(--tc-ink)]">
            {mode === "login"
              ? "Acceso del maestro"
              : "Crear cuenta de maestro"}
          </h1>
          <p className="text-sm font-bold text-[var(--tc-ink-soft)] mt-1">
            {mode === "login"
              ? "Entra para gestionar tus clases y alumnos."
              : "Crea tu cuenta para empezar a organizar clases."}
          </p>
        </header>

        {import.meta.env.VITE_CRM_REVIEW === "true" && (
          <div className="mt-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
            <p className="mb-3 text-sm font-bold">
              Revisión del CRM con datos de prueba guardados en este navegador.
            </p>
            <button
              type="button"
              className="w-full rounded-xl bg-amber-600 px-4 py-3 font-bold text-white"
              onClick={() => {
                startTeacherReview();
                setStudentSession(null);
                navigate({ to: "/cartilla/teacher/crm" });
              }}
            >
              Entrar sin contraseña
            </button>
          </div>
        )}

        {unauthorized && (
          <div className="mt-6 text-sm text-destructive font-bold bg-destructive/10 border-2 border-destructive/20 rounded-2xl px-4 py-3">
            Tu cuenta no tiene permiso de maestro o administrador. Contacta al
            administrador de la escuela.
          </div>
        )}

        <form onSubmit={submit} className="mt-8 space-y-3">
          {mode === "signup" && (
            <div>
              <label htmlFor="full-name" className="sr-only">
                Nombre completo
              </label>
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nombre completo"
                className="w-full px-5 py-4 rounded-2xl border-2 border-[var(--tc-border)] bg-white text-[var(--tc-ink)] text-sm font-bold shadow-inner focus:border-[var(--tc-accent)] outline-none"
                required
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="sr-only">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@escuela.com"
              className="w-full px-5 py-4 rounded-2xl border-2 border-[var(--tc-border)] bg-white text-[var(--tc-ink)] text-sm font-bold shadow-inner focus:border-[var(--tc-accent)] outline-none"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="sr-only">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              minLength={mode === "signup" ? MIN_NEW_PASSWORD_LENGTH : 6}
              className="w-full px-5 py-4 rounded-2xl border-2 border-[var(--tc-border)] bg-white text-[var(--tc-ink)] text-sm font-bold shadow-inner focus:border-[var(--tc-accent)] outline-none"
              required
            />
            {mode === "signup" && (
              <p className="mt-2 ml-1 text-xs font-bold text-[var(--tc-ink-faint)]">
                Al menos {MIN_NEW_PASSWORD_LENGTH} caracteres. Evita contraseñas
                comunes: tres palabras que solo tú recuerdes funcionan muy bien.
              </p>
            )}
          </div>
          {error && (
            <div className="text-sm text-destructive font-bold">{error}</div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-4 rounded-2xl text-white font-black text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition disabled:opacity-50 disabled:translate-y-0 inline-flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #5fa777, #3d7a5c)" }}
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "login" ? "Entrar" : "Crear cuenta"}
          </button>
        </form>

        {isTeacherSignupEnabled() && (
          <button
            onClick={() => {
              setError(null);
              setMode((m) => (m === "login" ? "signup" : "login"));
            }}
            className="mt-4 w-full text-sm font-bold text-[var(--tc-ink-soft)] hover:text-[var(--tc-ink)] transition-colors"
          >
            {mode === "login"
              ? "¿No tienes cuenta? Crear una"
              : "¿Ya tienes cuenta? Entrar"}
          </button>
        )}

        <p className="mt-8 text-center text-xs font-bold text-[var(--tc-ink-faint)]">
          ¿Eres estudiante?{" "}
          <Link
            to="/cartilla/unirse"
            className="underline font-bold text-[var(--tc-ink-soft)]"
          >
            Únete a una clase
          </Link>
        </p>
      </div>
    </main>
  );
}
