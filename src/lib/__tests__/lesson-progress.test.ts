/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  isLessonCompleted,
  isLessonUnlocked,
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

  describe("isLessonUnlocked — free switching", () => {
    it("always unlocks lesson 1", () => {
      expect(isLessonUnlocked(1)).toBe(true);
    });

    it("unlocks every lesson without completion", () => {
      expect(isLessonUnlocked(2)).toBe(true);
      expect(isLessonUnlocked(5)).toBe(true);
      expect(isLessonUnlocked(24)).toBe(true);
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

  it("resetProgress clears everything", () => {
    markLessonCompleted(1);
    markLessonCompleted(2);
    resetProgress();
    expect(isLessonCompleted(1)).toBe(false);
    expect(isLessonUnlocked(2)).toBe(true);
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
