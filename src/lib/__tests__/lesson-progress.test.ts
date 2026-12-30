/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  isLessonCompleted,
  isLessonUnlocked,
  isDemoNavigationEnabled,
  hydrateLessonProgress,
  markLessonCompleted,
  resetProgress,
  markPageActivityCompleted,
  unmarkPageActivityCompleted,
  getCompletedPageActivities,
} from "../lesson-progress";
import { learnerStorageKey } from "../learner-storage";

beforeEach(() => {
  localStorage.clear();
});

describe("lesson-progress", () => {
  it("marks a lesson completed and reads it back", () => {
    expect(isLessonCompleted(3)).toBe(false);
    markLessonCompleted(3);
    expect(isLessonCompleted(3)).toBe(true);
  });

  describe("isLessonUnlocked — sequential unlock", () => {
    it("always unlocks lesson 1", () => {
      expect(isLessonUnlocked(1)).toBe(true);
    });

    it("locks lesson N until N-1 is completed", () => {
      expect(isLessonUnlocked(2)).toBe(false);
      markLessonCompleted(1);
      expect(isLessonUnlocked(2)).toBe(true);
    });

    it("does not unlock N from a non-adjacent completion", () => {
      markLessonCompleted(1); // unlocks 2, not 5
      expect(isLessonUnlocked(5)).toBe(false);
      markLessonCompleted(4);
      expect(isLessonUnlocked(5)).toBe(true);
    });
  });

  describe("hydrateLessonProgress", () => {
    it("replaces local progress with the given completed lessons, filtering invalid entries", () => {
      markLessonCompleted(9); // pre-existing, should be replaced
      hydrateLessonProgress([1, 2, 3, 0, -4, Number.NaN]);
      expect(isLessonCompleted(1)).toBe(true);
      expect(isLessonCompleted(3)).toBe(true);
      expect(isLessonCompleted(9)).toBe(false); // replaced
      expect(isLessonCompleted(0)).toBe(false); // filtered (n > 0)
    });
  });

  it("requires the revised E activities without erasing the previous record or other pages", () => {
    const key = learnerStorageKey("cartilla.page-completion.v1");
    const old = { 9: ["prior"], 10: ["page-10-p10-grid"], 11: ["page-11-p11-match"] };
    localStorage.setItem(key, JSON.stringify(old));
    for (const page of [10, 11] as const) {
      const id = old[page][0];
      expect(getCompletedPageActivities(page)).toEqual([]);
      markPageActivityCompleted(page, id);
      expect(getCompletedPageActivities(page)).toEqual([id]);
      unmarkPageActivityCompleted(page, id);
      expect(getCompletedPageActivities(page)).toEqual([]);
    }
    expect(getCompletedPageActivities(9)).toEqual(["prior"]);
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject(old);
  });

  it("resetProgress clears everything", () => {
    markLessonCompleted(1);
    markLessonCompleted(2);
    resetProgress();
    expect(isLessonCompleted(1)).toBe(false);
    expect(isLessonUnlocked(2)).toBe(false);
  });

  describe("page activity completion with malformed data", () => {
    it("handles malformed objects gracefully during mark and unmark, while preserving valid data", () => {
      // Seed malformed data for page 23 and valid data for page 24
      localStorage.setItem(
        learnerStorageKey("cartilla.page-completion.v1"),
        JSON.stringify({ "23": {}, "24": ["b"] })
      );

      // markPageActivityCompleted should not throw
      expect(() => markPageActivityCompleted(23, "a")).not.toThrow();
      expect(getCompletedPageActivities(23)).toEqual(["a"]);
      expect(getCompletedPageActivities(24)).toEqual(["b"]); // Preserves valid entries

      // Seed malformed data again to test unmark
      localStorage.setItem(
        learnerStorageKey("cartilla.page-completion.v1"),
        JSON.stringify({ "23": {}, "24": ["b"] })
      );

      // unmarkPageActivityCompleted should not throw
      expect(() => unmarkPageActivityCompleted(23, "a")).not.toThrow();
      expect(getCompletedPageActivities(23)).toEqual([]);
      expect(getCompletedPageActivities(24)).toEqual(["b"]); // Preserves valid entries
    });
  });
});

describe("demonstration navigation", () => {
  it("is off under test mode so sequential progression stays the default contract", () => {
    expect(isDemoNavigationEnabled()).toBe(false);
  });

  it("opens every lesson in demonstration mode without completing any lesson", async () => {
    vi.resetModules();
    vi.stubEnv("MODE", "development");
    vi.stubEnv("VITE_CRM_REVIEW", "false");
    try {
      const mod = await import("../lesson-progress");
      expect(mod.isDemoNavigationEnabled()).toBe(true);
      expect(mod.isLessonUnlocked(24)).toBe(true);
      expect(mod.isLessonCompleted(23)).toBe(false);
      localStorage.setItem("cartilla.demo.skip-lessons", "false");
      expect(mod.isDemoNavigationEnabled()).toBe(false);
      expect(mod.isLessonUnlocked(24)).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it.each(["true", "false", ""])(
    "keeps a real signed-in student sequentially gated when VITE_CRM_REVIEW=%s in production",
    async (flag) => {
      const realStudent = {
        studentId: "s-real",
        studentName: "Ana Ruiz",
        studentCode: "ANARU",
        classId: "c-real",
        className: "Clase Real",
      };
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("cartilla.student-session.v1", JSON.stringify(realStudent));
      vi.resetModules();
      vi.stubEnv("MODE", "production");
      vi.stubEnv("VITE_CRM_REVIEW", flag);
      try {
        const mod = await import("../lesson-progress");
        expect(mod.isDemoNavigationEnabled()).toBe(false);
        expect(mod.isLessonUnlocked(1)).toBe(true);
        expect(mod.isLessonUnlocked(2)).toBe(false);
        expect(mod.isLessonUnlocked(21)).toBe(false);
        mod.markLessonCompleted(1);
        expect(mod.isLessonUnlocked(2)).toBe(true);
        expect(mod.isLessonUnlocked(21)).toBe(false);
      } finally {
        vi.unstubAllEnvs();
        vi.resetModules();
      }
    },
  );

  it("keeps demo student and unsigned visitor browsing open under VITE_CRM_REVIEW=true without wiping real session", async () => {
    const realStudent = {
      studentId: "s-real",
      studentName: "Ana Ruiz",
      studentCode: "ANARU",
      classId: "c-real",
      className: "Clase Real",
    };
    localStorage.clear();
    sessionStorage.clear();
    vi.resetModules();
    vi.stubEnv("MODE", "production");
    vi.stubEnv("VITE_CRM_REVIEW", "true");
    try {
      const mod = await import("../lesson-progress");
      // Unsigned visitor
      expect(mod.isDemoNavigationEnabled()).toBe(true);
      expect(mod.isLessonUnlocked(21)).toBe(true);

      // Explicit demo student session with real student stored in localStorage
      localStorage.setItem("cartilla.student-session.v1", JSON.stringify(realStudent));
      const seed = await import("../seed-data");
      const demo = await import("../demo-student-session");
      seed.startTeacherReview();
      const cls = seed.listSeedClasses()[0];
      const student = seed.getSeedClass(cls.id).students[0];
      demo.startDemoStudentSession(cls.id, student.id);

      expect(mod.isDemoNavigationEnabled()).toBe(true);
      expect(mod.isLessonUnlocked(21)).toBe(true);
      expect(JSON.parse(localStorage.getItem("cartilla.student-session.v1")!)).toEqual(realStudent);

      // Ending demo student restores real student gating immediately
      demo.endDemoStudentSession();
      expect(mod.isDemoNavigationEnabled()).toBe(false);
      expect(mod.isLessonUnlocked(21)).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
