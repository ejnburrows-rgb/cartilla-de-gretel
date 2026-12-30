/**
 * @vitest-environment jsdom
 */
import type React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

import { routeTree } from "@/routeTree.gen";

// Mocks
const getStudentSessionMock = vi.fn();
const setStudentSessionMock = vi.fn();

vi.mock("@/lib/student-session", () => ({
  getStudentSession: () => getStudentSessionMock(),
  setStudentSession: (s: unknown) => setStudentSessionMock(s),
  useStudentSession: () => getStudentSessionMock(),
}));

const signOutMock = vi.fn();
const getSessionMock = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  isSupabaseConfigured: false,
  supabase: {
    auth: {
      signOut: (...args: unknown[]) => signOutMock(...args),
      getSession: () => getSessionMock(),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    rpc: async () => ({ data: false, error: null }),
  },
}));

vi.mock("@/lib/seed-data", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/seed-data")>();
  return {
    ...actual,
    isSeedSessionActive: () => false,
  };
});

vi.mock("@/lib/auth-role", () => ({
  hasTeacherOrAdminRole: async () => false,
}));

vi.mock("@/lib/useServerFn", () => ({
  useServerFn: () =>
    vi.fn().mockResolvedValue({
      studentId: "s1",
      studentName: "Student 1",
      studentCode: "A2B3C",
      classId: "c1",
      className: "Clase 1",
    }),
}));

vi.mock("@/context/LanguageContext", () => ({
  useLanguage: () => ({ t: (k: string) => k, lang: "es", language: "es" }),
  LanguageProvider: ({ children }: { children?: React.ReactNode }) => (
    <>{children}</>
  ),
}));

vi.mock("@tanstack/react-query", () => ({
  QueryClientProvider: ({ children }: { children?: React.ReactNode }) => (
    <>{children}</>
  ),
  QueryClient: vi.fn().mockImplementation(() => ({
    mount: vi.fn(),
    unmount: vi.fn(),
  })),
  useQueryClient: () => ({}),
  useQuery: () => ({ data: [], isLoading: false }),
  useMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));

import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
  createRootRouteWithContext,
  createRoute,
  Outlet,
} from "@tanstack/react-router";
import { Route as LoginRoute } from "../login.lazy";
import { Route as UnirseRoute } from "../cartilla/unirse";
import { Route as PresentarRoute } from "../cartilla/presentar.$n";
// @ts-expect-error The router plugin supplies this virtual module at transform time.
import { component as ProgressPage } from "../cartilla/mi-progreso?tsr-split=component";

function renderWithRouter(initialEntries: string[]) {
  const history = createMemoryHistory({ initialEntries });

  const rootRoute = createRootRouteWithContext<{ queryClient: unknown }>()({
    component: Outlet,
  });
  const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/login",
    component: LoginRoute.options.component,
  });
  const unirseRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/cartilla/unirse",
    component: UnirseRoute.options.component,
  });

  const routeTree = rootRoute.addChildren([loginRoute, unirseRoute]);
  const router = createRouter({
    routeTree,
    history,
    context: { queryClient: {} },
  });
  render(<RouterProvider router={router} />);
  return { router, history };
}

describe("Student-Teacher Routing Isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("VITE_CRM_REVIEW", "false");
    getStudentSessionMock.mockReturnValue(null);
    getSessionMock.mockResolvedValue({ data: { session: null } });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("(a) student login lands on /cartilla/lecciones", async () => {
    const { history } = renderWithRouter(["/cartilla/unirse"]);
    await waitFor(() =>
      expect(history.location.pathname).toBe("/cartilla/unirse"),
    );
    const joinCodeInput = (await screen.findByLabelText(
      /código de la clase/i,
      {},
      { timeout: 10_000 },
    )) as HTMLInputElement;
    const studentCodeInput = (await screen.findByLabelText(
      /código personal/i,
      {},
      { timeout: 10_000 },
    )) as HTMLInputElement;
    fireEvent.change(joinCodeInput, { target: { value: "ABC123" } });
    fireEvent.change(studentCodeInput, { target: { value: "A2B3C" } });

    const submitBtn = await screen.findByRole("button", { name: /entrar/i });
    await fireEvent.submit(submitBtn.closest("form")!);

    await waitFor(() => {
      expect(history.location.pathname).toBe("/cartilla/lecciones");
    });
    expect(setStudentSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({ studentId: "s1", studentCode: "A2B3C" }),
    );
  });

  describe("presentar.$n.tsx route guard", () => {
    it("opens a valid presentation without a student or teacher login in open mode", async () => {
      vi.stubEnv("VITE_CRM_REVIEW", "true");
      getStudentSessionMock.mockReturnValue({ studentId: "s1" });
      await PresentarRoute.options.beforeLoad!({ params: { n: "1" } } as never);
      expect(getSessionMock).not.toHaveBeenCalled();
    });

    it("still rejects an invalid presentation number in open mode", async () => {
      vi.stubEnv("VITE_CRM_REVIEW", "true");
      let caught: unknown;
      try {
        await PresentarRoute.options.beforeLoad!({
          params: { n: "999" },
        } as never);
      } catch (error) {
        caught = error;
      }
      expect(caught).toBeDefined();
    });

    it("(b) blocks student session from teacher presentation route", async () => {
      getStudentSessionMock.mockReturnValue({ studentId: "s1" });
      const mod = await import("../cartilla/presentar.$n");
      const Route = mod.Route;

      let caught: { options?: { to?: string }; to?: string } | undefined;
      try {
        await Route.options.beforeLoad!({
          params: { n: "1" },
          location: { href: "" },
        } as never);
      } catch (e) {
        caught = e as typeof caught;
      }

      expect(caught).toBeDefined();
      expect(caught?.options?.to).toBe("/cartilla/lecciones");
    });

    it("(b2) blocks unauthenticated visitors from teacher presentation route", async () => {
      getStudentSessionMock.mockReturnValue(null);
      getSessionMock.mockResolvedValue({ data: { session: null } });
      // Force a fresh module evaluation so beforeLoad uses current mocks.
      vi.resetModules();
      const mod = await import("../cartilla/presentar.$n");
      const Route = mod.Route;

      let caught: { options?: { to?: string }; to?: string } | undefined;
      try {
        await Route.options.beforeLoad!({
          params: { n: "1" },
          location: { href: "" },
        } as never);
      } catch (e) {
        caught = e as typeof caught;
      }

      expect(caught).toBeDefined();
      expect(caught?.options?.to ?? caught?.to).toBe("/login");
    });
  });

  it("skips both credential pages in open mode", async () => {
    vi.stubEnv("VITE_CRM_REVIEW", "true");
    const { Route: LoginNonLazy } = await import("../login");
    for (const [route, target] of [
      [LoginNonLazy, "/cartilla/teacher/crm"],
      [UnirseRoute, "/cartilla/lecciones"],
    ] as const) {
      let caught: { options?: { to?: string } } | undefined;
      try {
        route.options.beforeLoad!({} as never);
      } catch (error) {
        caught = error as typeof caught;
      }
      expect(caught?.options?.to).toBe(target);
    }
    expect(getSessionMock).not.toHaveBeenCalled();
  });

  it("allows /cartilla/unirse in open mode when a real student session exists so shared browsers can sign out", async () => {
    vi.stubEnv("VITE_CRM_REVIEW", "true");
    getStudentSessionMock.mockReturnValue({
      studentId: "s1",
      studentName: "Ana Ruiz",
      studentCode: "ANARU",
      classId: "c1",
      className: "Clase",
    });
    expect(() => UnirseRoute.options.beforeLoad!({} as never)).not.toThrow();
  });

  it("opens both print views without authenticating and keeps lesson validation", async () => {
    vi.stubEnv("VITE_CRM_REVIEW", "true");
    const { Route: PrintLesson } = await import("../cartilla/imprimir.$n");
    const { Route: PrintAll } = await import("../cartilla/imprimir.all");
    await PrintLesson.options.beforeLoad!({ params: { n: "1" } } as never);
    await PrintAll.options.beforeLoad!({} as never);
    expect(getSessionMock).not.toHaveBeenCalled();
    await expect(PrintLesson.options.beforeLoad!({ params: { n: "999" } } as never)).rejects.toBeDefined();
  });

  it("shows anonymous progress without a login or a permanent loading screen", async () => {
    vi.stubEnv("VITE_CRM_REVIEW", "true");
    const { Route: ProgressRoute } = await import("../cartilla/mi-progreso");
    await ProgressRoute.options.beforeLoad!({} as never);
    const root = createRootRouteWithContext<{ queryClient: unknown }>()({ component: Outlet });
    const progress = createRoute({ getParentRoute: () => root, path: "/cartilla/mi-progreso", component: ProgressPage });
    const history = createMemoryHistory({ initialEntries: ["/cartilla/mi-progreso"] });
    const router = createRouter({ routeTree: root.addChildren([progress]), history, context: { queryClient: {} } });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { name: "Mi progreso" }, { timeout: 10_000 })).toBeTruthy();
    expect(screen.getByText("Progreso guardado en este navegador.")).toBeTruthy();
    expect(getSessionMock).not.toHaveBeenCalled();
  });

  describe("Session reset on cross-login", () => {
    it("(c) teacher login clears student session", async () => {
      const { history } = renderWithRouter(["/login"]);
      await waitFor(() => expect(history.location.pathname).toBe("/login"));

      const submitBtn = await screen.findByRole("button", { name: /entrar/i });
      const form = submitBtn.closest("form");
      await fireEvent.submit(form!);

      await waitFor(() => {
        expect(setStudentSessionMock).toHaveBeenCalledWith(null);
      });
    });

    it("(c) student login clears teacher session", async () => {
      const { history } = renderWithRouter(["/cartilla/unirse"]);
      await waitFor(() =>
        expect(history.location.pathname).toBe("/cartilla/unirse"),
      );

      const joinCodeInput = (await screen.findByLabelText(
        /código de la clase/i,
      )) as HTMLInputElement;
      const studentCodeInput = (await screen.findByLabelText(
        /código personal/i,
      )) as HTMLInputElement;
      fireEvent.change(joinCodeInput, { target: { value: "ABC123" } });
      fireEvent.change(studentCodeInput, { target: { value: "A2B3C" } });

      const submitBtn = await screen.findByRole("button", { name: /entrar/i });
      await fireEvent.submit(submitBtn.closest("form")!);

      await waitFor(() => {
        expect(signOutMock).toHaveBeenCalled();
      });
    });
  });
});
