/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from "vitest";
import { getStudentSession, setStudentSession, recordEvent } from "../student-session";
import { getStats } from "../exercise-stats";

const SAMPLE = {
  studentId: "s1",
  studentName: "Sofía",
  studentCode: "SOFIA",
  classId: "c1",
  className: "Clase Demo",
};

beforeEach(() => {
  localStorage.clear();
});

describe("student-session", () => {
  it("returns null when there is no session", () => {
    expect(getStudentSession()).toBeNull();
  });

  it("round-trips a session through set/get", () => {
    setStudentSession(SAMPLE);
    expect(getStudentSession()).toEqual(SAMPLE);
  });

  it("clears the session when set to null", () => {
    setStudentSession(SAMPLE);
    setStudentSession(null);
    expect(getStudentSession()).toBeNull();
  });

  it("returns null for corrupt stored JSON", () => {
    localStorage.setItem("cartilla.student-session.v1", "{not json");
    expect(getStudentSession()).toBeNull();
  });

  it("returns null for arrays", () => {
    localStorage.setItem("cartilla.student-session.v1", "[]");
    expect(getStudentSession()).toBeNull();
  });

  it("returns null for primitives", () => {
    localStorage.setItem("cartilla.student-session.v1", "true");
    expect(getStudentSession()).toBeNull();
    localStorage.setItem("cartilla.student-session.v1", '"foo"');
    expect(getStudentSession()).toBeNull();
    localStorage.setItem("cartilla.student-session.v1", "123");
    expect(getStudentSession()).toBeNull();
    localStorage.setItem("cartilla.student-session.v1", "null");
    expect(getStudentSession()).toBeNull();
  });

  it("returns null for objects missing required fields", () => {
    localStorage.setItem("cartilla.student-session.v1", "{}");
    expect(getStudentSession()).toBeNull();
    localStorage.setItem("cartilla.student-session.v1", JSON.stringify({ studentId: "s1" }));
    expect(getStudentSession()).toBeNull();
    localStorage.setItem(
      "cartilla.student-session.v1",
      JSON.stringify({ ...SAMPLE, studentName: undefined })
    );
    expect(getStudentSession()).toBeNull();
  });

  it("returns null for objects with incorrect field types", () => {
    localStorage.setItem(
      "cartilla.student-session.v1",
      JSON.stringify({ ...SAMPLE, studentId: 123 })
    );
    expect(getStudentSession()).toBeNull();
  });

  describe("recordEvent", () => {
    it("mirrors an exercise result to local stats even with no session (anonymous student)", () => {
      expect(getStudentSession()).toBeNull();
      recordEvent({
        lessonId: "1",
        kind: "exercise",
        score: 4,
        total: 5,
        meta: { exercise: "picture_grid" },
      });
      expect(getStats()["1"]?.picture_grid).toMatchObject({ hits: 4, attempts: 5 });
    });

    it("does not record local stats for non-exercise events, and never throws without a session", () => {
      expect(() => recordEvent({ lessonId: "1", kind: "lesson_completed" })).not.toThrow();
      expect(getStats()).toEqual({});
    });

    it("ignores exercise events with no meta.exercise name", () => {
      recordEvent({ lessonId: "1", kind: "exercise", score: 1, total: 2 });
      expect(getStats()).toEqual({});
    });
  });

  describe("VITE_CRM_REVIEW leak regression", () => {
    it("keeps a real signed-in student session active and unwiped under default VITE_CRM_REVIEW=true and false", async () => {
      const { afterEach, vi } = await import("vitest");
      for (const flag of ["true", "false", ""]) {
        localStorage.clear();
        sessionStorage.clear();
        vi.resetModules();
        vi.stubEnv("MODE", "production");
        vi.stubEnv("VITE_CRM_REVIEW", flag);
        try {
          const mod = await import("../student-session");
          mod.setStudentSession(SAMPLE);
          expect(mod.getStudentSession()).toEqual(SAMPLE);
          expect(JSON.parse(localStorage.getItem("cartilla.student-session.v1")!)).toEqual(SAMPLE);
        } finally {
          vi.unstubAllEnvs();
          vi.resetModules();
        }
      }
    });
  });
});
