import { createCanvas } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CATALOG } from "@/lib/lesson-catalog";
import { lessonGraphFor, type TutorItem } from "@/lib/tutor-content";
import { boardField, letterStrokes, teachingTarget } from "../classroom-writing";
import { eraseFilmedContact, playFilmedFrames } from "../classroom-board-motion";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("classroom writing follows the curriculum", () => {
  it("covers every vowel and syllable target across the 24 lessons", () => {
    const lessonsWithBoardWork = new Set<number>();
    for (const lesson of CATALOG) {
      const graph = lessonGraphFor(lesson.n);
      expect(graph).toBeDefined();
      for (const item of graph!.items) {
        if (item.kind !== "vowel" && item.kind !== "syllable") continue;
        const target = teachingTarget(item, lesson);
        expect(target).toBe(item.text);
        for (const grapheme of Array.from(target!.normalize("NFC"))) {
          expect(letterStrokes(grapheme), item.id).not.toBeNull();
        }
        lessonsWithBoardWork.add(lesson.n);
      }
    }
    expect(lessonsWithBoardWork.size).toBe(24);
  });

  it("keeps the confirmed bee example in Lesson 3 and preserves accent strokes", () => {
    const bee = lessonGraphFor(3)!.items.find((item) => item.id === "l3-word-abeja")!;
    expect(teachingTarget(bee, CATALOG.find((lesson) => lesson.n === 3))).toBe("a");
    expect(teachingTarget({ ...bee, id: "l3-word-arbol" }, CATALOG.find((lesson) => lesson.n === 3))).toBeNull();
    expect(letterStrokes("á")?.length).toBe(letterStrokes("a")!.length + 1);
    expect(letterStrokes("ñ")?.length).toBe(letterStrokes("n")!.length + 1);
    expect(letterStrokes("n\u0303")).toEqual(letterStrokes("ñ"));
    expect(letterStrokes("ü")?.length).toBe(letterStrokes("u")!.length + 2);
    expect(letterStrokes("🙂")).toBeNull();
  });

  it("supports all 26 Spanish alphabet lowercase letters including h, k, q, w, x", () => {
    for (const letter of Array.from("abcdefghijklmnopqrstuvwxyzñáéíóúü")) {
      expect(letterStrokes(letter), letter).not.toBeNull();
    }
  });

  it("does not substitute a letter for workbook sentences", () => {
    const sentence: TutorItem = { id: "sample", lesson: 8, text: "Papá.", kind: "sentence", printedPage: 23 };
    expect(teachingTarget(sentence, CATALOG.find((lesson) => lesson.n === 8))).toBeNull();
  });
});

describe("filmed board contact", () => {
  it("clears the entire writable field with the real felt track, including chalk at its edges", () => {
    const track = JSON.parse(readFileSync(
      "public/cartilla/images/gretel/tutor/classroom-review/board-performance-v1.felt.json", "utf8",
    ));
    const { x, y, width, height } = boardField;
    const ink = createCanvas(1280, 720).getContext("2d");
    ink.fillRect(x, y, width, height);
    eraseFilmedContact(ink as unknown as CanvasRenderingContext2D, track, 0, 544);
    const pixels = ink.getImageData(x, y, width, height).data;
    expect(pixels.some((value, index) => index % 4 === 3 && value > 0)).toBe(false);
  });

  it("applies every missed felt footprint once when playback skips frames", () => {
    const ink = {
      save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(),
      lineTo: vi.fn(), closePath: vi.fn(), fill: vi.fn(),
    };
    const track = {
      firstFrame: 20,
      footprints: [0, 4, 8].map((x) => [x, 0, x + 4, 0, x + 4, 4, x, 4]),
    };
    for (const [previous, current] of [[0, 19], [19, 20], [20, 24], [24, 24]]) {
      eraseFilmedContact(ink as unknown as CanvasRenderingContext2D, track, previous, current);
    }
    expect(ink.moveTo.mock.calls).toEqual([[0, 0], [4, 0], [8, 0]]);
    expect(ink.fill).toHaveBeenCalledTimes(3);
  });

  it("pauses the film and settles on interruption or drawing failure", async () => {
    for (const interrupt of [true, false]) {
      const video = document.createElement("video");
      let next!: VideoFrameRequestCallback;
      video.requestVideoFrameCallback = (callback) => { next = callback; return 1; };
      video.cancelVideoFrameCallback = vi.fn();
      video.play = vi.fn().mockResolvedValue(undefined);
      video.pause = vi.fn();
      const run = new AbortController();
      const paint = vi.fn(() => { throw new Error("canvas unavailable"); });
      const done = playFilmedFrames(video, 23, 1, paint, run.signal);
      if (interrupt) run.abort();
      else next(0, { mediaTime: 0.5 } as VideoFrameCallbackMetadata);
      expect(await done).toBe(false);
      expect(video.pause).toHaveBeenCalledOnce();
      if (!interrupt) expect(paint).toHaveBeenCalledWith(12);
    }
  });
});
