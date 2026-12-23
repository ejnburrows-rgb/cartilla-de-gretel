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
    vi.stubGlobal(
      "matchMedia",
      vi.fn((q: string) => ({
        matches: q === "(pointer: fine)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    const { container } = render(
      <ActivityContext.Provider
        value={{ activityId: "phoneme-tap-o", isolated: true, isCurrent: () => true }}
      >
        <WorkbookLetterTrace modelText="O" />
      </ActivityContext.Provider>,
    );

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
    vi.stubGlobal(
      "matchMedia",
      vi.fn((q: string) => ({
        matches: q === "(pointer: coarse)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    const { container } = render(
      <ActivityContext.Provider
        value={{ activityId: "phoneme-drag-a", isolated: true, isCurrent: () => true }}
      >
        <WorkbookLetterTrace modelText="A" />
      </ActivityContext.Provider>,
    );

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

    // Stroke 0: (50,20) -> (35,60) -> (20,100)
    fireEvent.pointerDown(svg, { clientX: 50, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 35, clientY: 60, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 20, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(svg, { pointerId: 1 });
    expect(pianoAudio.playNote).not.toHaveBeenCalled();
    expect(pianoAudio.playCorrectChord).not.toHaveBeenCalled();

    // Stroke 1: (80,100) -> (65,60) -> (50,20)
    fireEvent.pointerDown(svg, { clientX: 80, clientY: 100, pointerId: 2 });
    fireEvent.pointerMove(svg, { clientX: 65, clientY: 60, pointerId: 2 });
    fireEvent.pointerMove(svg, { clientX: 50, clientY: 20, pointerId: 2 });
    fireEvent.pointerUp(svg, { pointerId: 2 });
    expect(pianoAudio.playNote).not.toHaveBeenCalled();
    expect(pianoAudio.playCorrectChord).not.toHaveBeenCalled();

    // Stroke 2: (30,65) -> (50,65) -> (70,65)
    fireEvent.pointerDown(svg, { clientX: 30, clientY: 65, pointerId: 3 });
    fireEvent.pointerMove(svg, { clientX: 50, clientY: 65, pointerId: 3 });
    fireEvent.pointerMove(svg, { clientX: 70, clientY: 65, pointerId: 3 });
    fireEvent.pointerUp(svg, { pointerId: 3 });

    expect(pianoAudio.playNote).not.toHaveBeenCalled();
    expect(pianoAudio.playCorrectChord).toHaveBeenCalledTimes(1);
  });
});
