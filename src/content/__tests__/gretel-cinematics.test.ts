import { describe, expect, it } from "vitest";
import { GRETEL_CINEMATICS, getCompletionCinematic, getLessonCinematic } from "@/content/gretel-cinematics";
import { GRETEL_PRIMARY_VOICE, GRETEL_FALLBACK_VOICE } from "@/lib/gretel-voice";

describe("Gretel cinematic catalog", () => {
  it("covers the complete 31-scene welcome, how-to, lesson, milestone and final program", () => {
    expect(GRETEL_CINEMATICS).toHaveLength(31);
    expect(GRETEL_CINEMATICS.filter((item) => item.kind === "lesson")).toHaveLength(24);
    expect(GRETEL_CINEMATICS.some((item) => item.kind === "welcome")).toBe(true);
    expect(GRETEL_CINEMATICS.some((item) => item.kind === "how-to")).toBe(true);
    expect(GRETEL_CINEMATICS.filter((item) => item.kind === "milestone")).toHaveLength(4);
    expect(GRETEL_CINEMATICS.some((item) => item.kind === "final")).toBe(true);
    for (let lesson = 1; lesson <= 24; lesson += 1) {
      const item = getLessonCinematic(lesson);
      expect(item.lesson).toBe(lesson);
      expect(item.script.length).toBeGreaterThan(20);
      expect(item.captions.length).toBeGreaterThan(0);
      expect(item.actions).toContain("talk");
      expect(item.actions).toContain("teach");
    }
  });

  it("locks one voice preference across every cinematic", () => {
    expect(GRETEL_PRIMARY_VOICE).toBe("Leda");
    expect(GRETEL_FALLBACK_VOICE).toBe("Sulafat");
    for (const item of GRETEL_CINEMATICS) {
      expect(item.voice.primary).toBe("Leda");
      expect(item.voice.fallback).toBe("Sulafat");
      expect(item.voice.locale).toBe("es-MX");
    }
  });

  describe("final celebration", () => {
    const all = Array.from({ length: 24 }, (_, index) => index + 1);
    const finish = (lesson: number, doneBefore: number[]) =>
      getCompletionCinematic(lesson, (n) => doneBefore.includes(n))?.id ?? null;

    it("stays closed when Lesson 24 is finished but the book is not", () => {
      expect(finish(24, [])).toBeNull();
      expect(finish(24, all.slice(0, 19))).toBeNull(); // 20 of 24
      expect(finish(24, all.slice(0, 22))).toBeNull(); // 23 of 24
    });

    it("opens when the 24th lesson is finished, in any order", () => {
      expect(finish(24, all.slice(0, 23))).toBe("cartilla-final");
      expect(finish(5, all.filter((n) => n !== 5))).toBe("cartilla-final");
      expect(finish(6, all.filter((n) => n !== 6))).toBe("cartilla-final");
    });

    it("does not reopen when an earlier lesson is repeated, and leaves the milestones alone", () => {
      expect(finish(5, all)).toBeNull();
      expect(finish(24, all)).toBe("cartilla-final");
      expect(finish(6, [1, 2, 3, 4, 5])).toBe("milestone-6");
      expect(finish(12, all.slice(0, 11))).toBe("milestone-12");
      expect(finish(7, all.slice(0, 6))).toBeNull();
    });
  });
});
