import { createCanvas } from "@napi-rs/canvas";
import { describe, expect, it } from "vitest";
import { CHALK_WIDTH, drawChalkThroughFrame, readChalkTrack } from "../classroom-chalk-track";

const strokes = [
  [{ x: 10, y: 10 }, { x: 25, y: 10 }, { x: 25, y: 30 }],
  [{ x: 10, y: 45 }, { x: 40, y: 45 }],
];
const frames = [
  null,
  [0, 0, 10, 10],
  [0, 0.5, 17.5, 10],
  [0, 1.5, 25, 20],
  [0, 2, 25, 30],
  null,
  [1, 0, 10, 45],
  [1, 1, 40, 45],
  null,
];

describe("filmed chalk contact", () => {
  it("rejects a missing underline, a tip off the stroke, and a lift inside a stroke", () => {
    expect(readChalkTrack(frames, strokes)).not.toBeNull();
    expect(readChalkTrack(frames.slice(0, 6), strokes)).toBeNull();
    const invalidContacts = [
      [2, [0, 0.5, 17.5, 14]], [3, null], [5, [0, 2, 25, 30]], [3, [0, 0.25, 13.75, 10]],
    ] as const;
    for (const [frame, contact] of invalidContacts) {
      const invalid: unknown[] = [...frames];
      invalid[frame] = contact;
      expect(readChalkTrack(invalid, strokes)).toBeNull();
    }
  });

  it("reveals contact in order, keeps the corner when frames are skipped and never paints across a lift", () => {
    const track = readChalkTrack(frames, strokes)!;
    const canvas = createCanvas(55, 55);
    const ink = canvas.getContext("2d");
    ink.lineWidth = CHALK_WIDTH;
    ink.lineCap = "round";
    const draw = (previous: number, current: number) => drawChalkThroughFrame(
      ink as unknown as CanvasRenderingContext2D, strokes, track, previous, current,
    );
    const alphaAt = (x: number, y: number) => ink.getImageData(x, y, 1, 1).data[3];

    expect(draw(-1, 0)).toBe(false);
    expect(alphaAt(10, 10)).toBe(0);
    expect(draw(0, 2)).toBe(false);
    expect(alphaAt(16, 10)).toBeGreaterThan(0);
    expect(alphaAt(25, 20)).toBe(0);
    expect(draw(2, 5)).toBe(false);
    expect(alphaAt(24, 10)).toBeGreaterThan(0);
    expect(alphaAt(25, 29)).toBeGreaterThan(0);
    expect(alphaAt(35, 45)).toBe(0);
    expect(draw(5, 8)).toBe(true);
    expect(alphaAt(35, 45)).toBeGreaterThan(0);
    expect(alphaAt(17, 37)).toBe(0);
  });
});
