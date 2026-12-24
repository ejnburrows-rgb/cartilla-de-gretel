import { describe, expect, it } from "vitest";
import { getTeacherResource } from "./teacher-resources";
import { CATALOG } from "@/lib/lesson-catalog";

describe("teacher resource curriculum references", () => {
  it("lists Payaso Chano's starter consonants in workbook order", () => {
    const starterConsonants = CATALOG
      .filter((lesson) => lesson.kind === "consonant")
      .slice(0, 3)
      .map((lesson) => lesson.letter.toLowerCase())
      .join(", ");

    expect(getTeacherResource("payaso-chano-ss")?.lessonRange).toBe(
      `Lecciones iniciales de sílabas con ${starterConsonants}`,
    );
  });
});