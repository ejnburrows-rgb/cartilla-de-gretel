import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lazy, Suspense, useState } from "react";
import "@testing-library/jest-dom";
import { learnerStorageKey } from "@/lib/learner-storage";
import { markLessonCompleted } from "@/lib/lesson-progress";
import { recordEvent } from "@/lib/student-session";
import { readLearnerResume, saveLearnerResume } from "@/lib/learner-resume";

const navigateMock = vi.hoisted(() => vi.fn());
const identity = vi.hoisted(() => ({
  demo: null as null | { classId: string; studentId: string },
  lesson: 3,
  unlocked: true,
  completed: false,
  demoNavigation: false,
  pagesComplete: false,
  completePages: new Set<number>(),
  pianoSupported: false,
  pianoProcessing: "unavailable",
  session: null as null | { studentId: string; studentCode: string; classId: string },
  progress: null as null | {
    events?: Array<{ event_kind: string; lesson_id: string }>;
    lessonProgress?: Array<{ lesson_id: string; last_page?: number | null; status?: string | null; completed_at?: string | null }>;
  },
}));
vi.mock("@/lib/demo-student-session", () => ({ getDemoStudentSession: () => identity.demo }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  lazyRouteComponent: (load: () => Promise<Record<string, React.ComponentType>>, name: string) =>
    lazy(async () => ({ default: (await load())[name] })),
  useParams: () => ({ n: String(identity.lesson) }),
  useNavigate: () => navigateMock,
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey }: { queryKey?: string[] }) => queryKey?.[0] === "my-progress"
    ? ({ data: identity.progress, isFetched: true, isError: false })
    : ({ data: null, isFetched: true, isError: false }),
}));
vi.mock("@/lib/useServerFn", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@/lib/assignments.functions", () => ({ listMyAssignments: vi.fn() }));
vi.mock("@/lib/student.functions", () => ({ getMyProgress: vi.fn(), saveLastPage: vi.fn() }));
vi.mock("@/lib/student-session", () => ({ useStudentSession: () => identity.session, recordEvent: vi.fn() }));
vi.mock("@/lib/lesson-progress", () => ({
  useLessonProgress: vi.fn(),
  isLessonCompleted: () => identity.completed,
  isLessonUnlocked: () => identity.unlocked,
  isDemoNavigationEnabled: () => identity.demoNavigation,
  markLessonCompleted: vi.fn(),
}));
vi.mock("@/lib/page-completion", () => ({
  pageCompletionState: (pageNumber: number) => ({
    required: [],
    remaining: [],
    complete: identity.pagesComplete || identity.completePages.has(pageNumber),
  }),
}));
vi.mock("@/lib/seed-data", () => ({ listSeedStudentAssignments: () => [] }));
vi.mock("@/context/LanguageContext", () => ({ useLanguage: () => ({ lang: "es" }) }));
vi.mock("@/hooks/usePianoListening", () => ({
  usePianoListening: () => ({ supported: identity.pianoSupported, processing: identity.pianoProcessing }),
}));
vi.mock("@/utils/buildPageArray", () => ({
  buildPageArray: (lesson: number, includePiano = true) => lesson === 24
    ? [...[88, 89, 90].map((pageNumber) => ({ id: String(pageNumber), pageNumber })), ...(includePiano ? [{ id: "piano-lesson-24" }] : [])]
    : [1, 2, 3].map((pageNumber) => ({ id: String(pageNumber), pageNumber })),
}));
vi.mock("@/components/cartilla/DemoStudentBanner", () => ({ DemoStudentBanner: () => null }));
vi.mock("@/components/cartilla/GardenScene", () => ({
  GardenScene: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/gretel/GretelCinematic", () => ({ GretelCinematic: () => null }));
vi.mock("@/components/gretel/GretelPresence", () => ({ GretelPresence: () => null }));
vi.mock("@/components/cartilla/ReconstructedWorkbookPage", () => ({
  ReconstructedWorkbookPage: () => null,
}));
vi.mock("@/components/cartilla/FaithfulPageRenderer", () => ({ FaithfulPageRenderer: () => null }));
function Viewer({
  initialPage = 0,
  onPageChange,
  onFinish,
  pages,
}: {
  initialPage?: number;
  onPageChange?: (n: number) => void;
  onFinish?: () => void;
  pages: { pageNumber?: number; id: string }[];
}) {
  const [index, setIndex] = useState(initialPage);
  return (
    <>
      <output>{pages[index]?.pageNumber ?? pages[index]?.id}</output>
      <button
        onClick={() => {
          setIndex(index + 1);
          onPageChange?.(index + 1);
        }}
      >
        Next
      </button>
      <button onClick={onFinish}>Finish lesson</button>
    </>
  );
}
vi.mock("@/components/StudentBook/NativeLessonViewer", () => ({
  NativeLessonViewer: (props: Parameters<typeof Viewer>[0]) => <Viewer {...props} />,
}));
vi.mock("@/components/StudentBook/CurlPageViewer", () => ({
  CurlPageViewer: (props: Parameters<typeof Viewer>[0]) => <Viewer {...props} />,
}));
import { Leccion } from "../-leccion-view";
// @ts-expect-error The router plugin supplies this virtual module at transform time.
import { component as Workbook } from "../cuaderno?tsr-split=component";
async function show(element: React.ReactNode) {
  render(<Suspense fallback={<p>Loading</p>}>{element}</Suspense>);
  await screen.findByRole("status");
}
function select(id: string | null) {
  act(() => {
    identity.demo = id ? { classId: "class", studentId: id } : null;
    window.dispatchEvent(new Event("cartilla:student-session"));
  });
}
beforeEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
  identity.unlocked = true;
  identity.completed = false;
  identity.demoNavigation = false;
  identity.pagesComplete = false;
  identity.completePages = new Set<number>();
  identity.demo = null;
  identity.lesson = 3;
  identity.pianoSupported = false;
  identity.pianoProcessing = "unavailable";
  identity.session = null;
  identity.progress = null;
});
afterEach(cleanup);
describe("lesson learner resume", () => {
  it("opens the source-backed end-of-lesson review without retired game tabs", async () => {
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    expect(screen.getByRole("region", { name: "Repaso final de la lección" })).toBeInTheDocument();
    expect(screen.getByText(/Dibujos del/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Juegos/ })).toBeNull();
    expect(screen.queryByRole("region", { name: "Tren de sílabas" })).toBeNull();
    expect(screen.getByRole("button", { name: "Terminar lección" })).toBeInTheDocument();
  });
  it("normalizes a backend Lesson 24 offset to the printed page before resolving Piano", async () => {
    identity.lesson = 24;
    identity.pianoSupported = true;
    identity.pianoProcessing = "on-device";
    identity.session = { studentId: "student", studentCode: "123", classId: "class" };
    identity.progress = { lessonProgress: [{ lesson_id: "24", last_page: 3 }] };
    render(<Leccion />);
    expect((await screen.findByRole("status")).textContent).toBe("90");
    expect(readLearnerResume(24)).toMatchObject({ page: 2, printedPage: 90, pageId: "90" });
  });

  it("preserves the Piano bookmark during delayed capability detection and reopening", async () => {
    identity.lesson = 24;
    identity.pianoProcessing = "checking";
    saveLearnerResume(24, 3);
    let view = render(<Leccion />);
    expect(readLearnerResume(24)?.page).toBe(3);
    expect(screen.getByRole("status").textContent).toBe("90");
    identity.pianoSupported = true;
    identity.pianoProcessing = "on-device";
    view.rerender(<Leccion />);
    expect((await screen.findByRole("status")).textContent).toBe("piano-lesson-24");
    expect(readLearnerResume(24)).toMatchObject({ page: 3, pageId: "piano-lesson-24" });
    cleanup();
    identity.pianoSupported = false;
    identity.pianoProcessing = "checking";
    view = render(<Leccion />);
    expect(readLearnerResume(24)).toMatchObject({ page: 3, pageId: "piano-lesson-24" });
    identity.pianoSupported = true;
    identity.pianoProcessing = "on-device";
    view.rerender(<Leccion />);
    expect((await screen.findByRole("status")).textContent).toBe("piano-lesson-24");
  });

  it("keeps a stored Piano bookmark when Piano is unavailable after detection settles", async () => {
    identity.lesson = 24;
    identity.pianoProcessing = "checking";
    saveLearnerResume(24, 3, undefined, "piano-lesson-24");
    const view = render(<Leccion />);
    expect(readLearnerResume(24)).toMatchObject({ page: 3, pageId: "piano-lesson-24" });
    identity.pianoProcessing = "unavailable";
    identity.pianoSupported = false;
    view.rerender(<Leccion />);
    // Display falls back to the last printed page, storage does not.
    expect((await screen.findByRole("status")).textContent).toBe("90");
    expect(readLearnerResume(24)).toMatchObject({ page: 3, pageId: "piano-lesson-24" });
    cleanup();
    identity.pianoSupported = true;
    identity.pianoProcessing = "on-device";
    render(<Leccion />);
    expect((await screen.findByRole("status")).textContent).toBe("piano-lesson-24");
    expect(readLearnerResume(24)).toMatchObject({ page: 3, pageId: "piano-lesson-24" });
  });

  it("omits an unavailable Piano leaf only after detection settles", async () => {
    identity.lesson = 24;
    identity.pianoProcessing = "checking";
    saveLearnerResume(24, 3);
    const view = render(<Leccion />);
    expect(readLearnerResume(24)?.page).toBe(3);
    identity.pianoProcessing = "unavailable";
    view.rerender(<Leccion />);
    expect((await screen.findByRole("status")).textContent).toBe("90");
    expect(readLearnerResume(24)).toMatchObject({ page: 2, printedPage: 90 });
  });
  it("A page 2 → B page 1 → A page 2, without overwriting B's bookmark", async () => {
    select("A");
    saveLearnerResume(3, 1);
    await show(<Leccion />);
    expect(screen.getByRole("status").textContent).toBe("2");
    select("B");
    expect(screen.getByRole("status").textContent).toBe("1");
    expect(readLearnerResume(3)?.page).toBe(0);
    select("A");
    expect(screen.getByRole("status").textContent).toBe("2");
    expect(readLearnerResume(3)?.page).toBe(1);
  });
  it("preserves navigation after remount and isolates anonymous/demo learners", async () => {
    saveLearnerResume(3, 2);
    select("A");
    await show(<Leccion />);
    expect(screen.getByRole("status").textContent).toBe("1");
    fireEvent.click(screen.getByText("Next"));
    cleanup();
    await show(<Leccion />);
    expect(screen.getByRole("status").textContent).toBe("2");
    select(null);
    expect(screen.getByRole("status").textContent).toBe("3");
    select("A");
    expect(screen.getByRole("status").textContent).toBe("2");
  });
});
describe("complete Workbook bookmark", () => {
  it("saves and restores independently on remount, A→B→A and anonymous return", async () => {
    select("A");
    await show(<Workbook />);
    fireEvent.click(screen.getByText("Next"));
    select("B");
    expect(screen.getByRole("status").textContent).toBe("1");
    select("A");
    expect(screen.getByRole("status").textContent).toBe("2");
    cleanup();
    await show(<Workbook />);
    expect(screen.getByRole("status").textContent).toBe("2");
    select(null);
    expect(screen.getByRole("status").textContent).toBe("1");
    fireEvent.click(screen.getByText("Next"));
    fireEvent.click(screen.getByText("Next"));
    select("A");
    expect(screen.getByRole("status").textContent).toBe("2");
    select(null);
    expect(screen.getByRole("status").textContent).toBe("3");
  });
  it("keeps reader progress independent from lesson resume", async () => {
    select("A");
    saveLearnerResume(3, 2);
    await show(<Workbook />);
    fireEvent.click(screen.getByText("Next"));
    expect(readLearnerResume(3)).toEqual({ lesson: 3, page: 2 });
  });
  it("restores printed page 88 by identity, preserving the 85→88 gap", async () => {
    localStorage.setItem(learnerStorageKey("cartilla.workbook-reader-page.v1"), "85");
    await show(<Workbook />);
    expect(screen.getByRole("status").textContent).toBe("85");
    fireEvent.click(screen.getByText("Next"));
    expect(screen.getByRole("status").textContent).toBe("88");
    cleanup();
    await show(<Workbook />);
    expect(screen.getByRole("status").textContent).toBe("88");
  });
  it.each(["86", "87", "-1", "garbage", "999"])(
    "ignores an invalid or unavailable printed page %s",
    async (value) => {
      localStorage.setItem(learnerStorageKey("cartilla.workbook-reader-page.v1"), value);
      await show(<Workbook />);
      expect(screen.getByRole("status").textContent).toBe("1");
    },
  );
});


describe("lesson completion and locked-lesson resume guards", () => {
  it("does not award a normal student completion with unfinished required page work", async () => {
    identity.session = { studentId: "student", studentCode: "123", classId: "class" };
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).not.toHaveBeenCalled();
    expect(recordEvent).not.toHaveBeenCalledWith(expect.objectContaining({ kind: "lesson_completed" }));
  });
  it("awards completion only after all required page work is complete", async () => {
    identity.pagesComplete = true;
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).toHaveBeenCalledWith(3);
  });
  it("allows unfinished Demo browsing without awarding completion", async () => {
    identity.demoNavigation = true;
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).not.toHaveBeenCalled();
  });
  it("does not replace Continue when a locked lesson is opened directly", async () => {
    saveLearnerResume(2, 1, 2, "2");
    identity.unlocked = false;
    render(<Suspense fallback={<p>Loading</p>}><Leccion /></Suspense>);
    await act(async () => {});
    expect(readLearnerResume(3)).toBeNull();
    expect(readLearnerResume()?.lesson).toBe(2);
    expect(readLearnerResume(2)?.page).toBe(1);
  });

  it("completes a cloud-resumed lesson when earlier pages lack local flags but remaining page is finished", async () => {
    identity.lesson = 3;
    identity.session = { studentId: "student", studentCode: "123", classId: "class" };
    identity.progress = { lessonProgress: [{ lesson_id: "3", last_page: 2 }] };
    identity.completePages = new Set([3]);
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).toHaveBeenCalledWith(3);
    expect(recordEvent).toHaveBeenCalledWith({ lessonId: "3", kind: "lesson_completed" });
  });

  it("still gates a cloud-resumed lesson when the current resumed page is unfinished", async () => {
    identity.lesson = 3;
    identity.session = { studentId: "student", studentCode: "123", classId: "class" };
    identity.progress = { lessonProgress: [{ lesson_id: "3", last_page: 2 }] };
    identity.completePages = new Set([1, 2]);
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).not.toHaveBeenCalled();
  });

  it("bypasses page gate on an already-completed lesson without awarding duplicate completion", async () => {
    identity.lesson = 3;
    identity.completed = true;
    identity.pagesComplete = false;
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).not.toHaveBeenCalled();
    expect(recordEvent).not.toHaveBeenCalledWith(expect.objectContaining({ kind: "lesson_completed" }));
    expect(navigateMock).toHaveBeenCalledWith({ to: "/cartilla/leccion/$n", params: { n: "4" } });
  });

  it("bypasses page gate when current lesson is already completed in cloud progress", async () => {
    identity.lesson = 3;
    identity.session = { studentId: "student", studentCode: "123", classId: "class" };
    identity.progress = { events: [{ event_kind: "lesson_completed", lesson_id: "3" }], lessonProgress: [] };
    identity.pagesComplete = false;
    await show(<Leccion />);
    fireEvent.click(screen.getByText("Finish lesson"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar lección" }));
    expect(markLessonCompleted).not.toHaveBeenCalled();
    expect(recordEvent).not.toHaveBeenCalledWith(expect.objectContaining({ kind: "lesson_completed" }));
    expect(navigateMock).toHaveBeenCalledWith({ to: "/cartilla/leccion/$n", params: { n: "4" } });
  });

  it("does not attribute demo reading time to a restored real student when exiting demo", async () => {
    let now = 100_000;
    const nowSpy = vi.spyOn(Date, "now").mockImplementation(() => now);
    try {
      localStorage.setItem(
        "cartilla.student-session.v1",
        JSON.stringify({
          studentId: "real-s",
          studentName: "Ana Ruiz",
          studentCode: "ANARU",
          classId: "real-c",
          className: "Clase",
        }),
      );
      select("demo-a");
      const view = render(<Leccion />);
      await screen.findByRole("status");

      now = 112_000;
      select(null);
      expect(recordEvent).not.toHaveBeenCalledWith(
        expect.objectContaining({ kind: "time" }),
      );

      now = 122_000;
      view.unmount();
      expect(recordEvent).toHaveBeenCalledWith({
        lessonId: "3",
        kind: "time",
        timeSeconds: 10,
      });
    } finally {
      nowSpy.mockRestore();
    }
  });
});
