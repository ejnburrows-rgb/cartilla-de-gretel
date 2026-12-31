/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  APPROVED_LETTER_PHONEMES,
  EXPECTED_LETTER_PHONEME_KEYS,
  normalizeLetterPhonemeKey,
  playLetterPhonemeOnce,
} from "../letter-phoneme-audio";
import { WorkbookLetterTrace } from "@/components/cartilla/WorkbookLetterTrace";
import { ActivityContext } from "@/lib/activity-events";
import * as pianoAudio from "@/lib/piano-audio";

vi.mock("@/lib/gretel-bus", () => ({
  gretelEvent: vi.fn(),
  onGretelEvent: vi.fn(() => () => {}),
  focusGretelActivity: vi.fn(),
  releaseGretelActivity: vi.fn(),
}));
vi.mock("@/lib/piano-audio", () => ({
  playNote: vi.fn(),
  playCorrectChord: vi.fn(),
  playWrongBuzz: vi.fn(),
}));
vi.mock("@/lib/student-session", () => ({ recordEvent: vi.fn() }));

function stubPointer(pointer: "fine" | "coarse") {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((q: string) => ({
      matches: q === `(pointer: ${pointer})`,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

function renderTrace(activityId: string, modelText: string) {
  return render(
    <ActivityContext.Provider value={{ activityId, isolated: true, isCurrent: () => true }}>
      <WorkbookLetterTrace modelText={modelText} />
    </ActivityContext.Provider>,
  );
}

function drawStroke(svg: SVGSVGElement, points: Array<[number, number]>, pointerId: number) {
  const [first, ...rest] = points;
  fireEvent.pointerDown(svg, { clientX: first[0], clientY: first[1], pointerId });
  for (const [x, y] of rest) {
    fireEvent.pointerMove(svg, { clientX: x, clientY: y, pointerId });
  }
  fireEvent.pointerUp(svg, { pointerId });
}

describe("letter phoneme audio policy (Owner Decision #4)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("lists all 23 workbook letters/digraphs and stays strictly silent without TTS when MP3s are missing", () => {
    expect(EXPECTED_LETTER_PHONEME_KEYS).toHaveLength(23);
    expect(Object.keys(APPROVED_LETTER_PHONEMES)).toHaveLength(0);

    const speech = { speak: vi.fn(), cancel: vi.fn() };
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: speech });
    const audioSpy = vi.fn();
    vi.stubGlobal("Audio", audioSpy);

    for (const key of EXPECTED_LETTER_PHONEME_KEYS) {
      expect(playLetterPhonemeOnce(key.toUpperCase())).toBe(false);
    }
    expect(normalizeLetterPhonemeKey(" Ñ ")).toBe("ñ");
    expect(audioSpy).not.toHaveBeenCalled();
    expect(speech.speak).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("WorkbookLetterTrace never plays per-dot playNote spam in tap mode and plays completion chord once", () => {
    stubPointer("fine");
    const { container } = renderTrace("phoneme-tap-o", "O");

    for (let i = 0; i < 8; i++) {
      const active = container.querySelector(".fp-trace__dot--active");
      expect(active).toBeTruthy();
      fireEvent.click(active!);
      expect(pianoAudio.playNote).not.toHaveBeenCalled();
      expect(pianoAudio.playCorrectChord).not.toHaveBeenCalled();
    }

    const lastDot = container.querySelector(".fp-trace__dot--active");
    expect(lastDot).toBeTruthy();
    fireEvent.click(lastDot!);

    expect(pianoAudio.playNote).not.toHaveBeenCalled();
    expect(pianoAudio.playCorrectChord).toHaveBeenCalledTimes(1);
    expect(screen.getByText("¡Muy bien!")).toBeTruthy();
  });

  it("WorkbookLetterTrace never plays per-checkpoint playNote spam in drag mode and plays completion chord once", () => {
    stubPointer("coarse");
    const { container } = renderTrace("phoneme-drag-a", "A");

    const svg = container.querySelector(".fp-trace__svg") as SVGSVGElement;
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 120,
      right: 100,
      bottom: 120,
      x: 0,
      y: 0,
      toJSON: () => {},
    });
    (svg as unknown as { setPointerCapture: () => void }).setPointerCapture = vi.fn();

    const strokes: Array<Array<[number, number]>> = [
      [[50, 20], [35, 60], [20, 100]],
      [[80, 100], [65, 60], [50, 20]],
    ];
    strokes.forEach((pts, i) => {
      drawStroke(svg, pts, i + 1);
      expect(pianoAudio.playNote).not.toHaveBeenCalled();
      expect(pianoAudio.playCorrectChord).not.toHaveBeenCalled();
    });

    drawStroke(svg, [[30, 65], [50, 65], [70, 65]], 3);
    expect(pianoAudio.playNote).not.toHaveBeenCalled();
    expect(pianoAudio.playCorrectChord).toHaveBeenCalledTimes(1);
  });
});
