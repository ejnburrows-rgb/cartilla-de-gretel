/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WorkbookLetterTrace } from "../WorkbookLetterTrace";
import { ActivityContext } from "@/lib/activity-events";
import { gretelEvent } from "@/lib/gretel-bus";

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

describe("WorkbookLetterTrace interaction and persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("defaults to freehand drag mode on fine pointer (mouse) with no Puntos toggle", () => {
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
        value={{
          activityId: "test-trace-o",
          isolated: true,
          isCurrent: () => true,
        }}
      >
        <WorkbookLetterTrace modelText="O" />
      </ActivityContext.Provider>,
    );

    const root = container.querySelector(".fp-trace");
    expect(root?.getAttribute("data-mode")).toBe("drag");
    expect(root?.getAttribute("data-status")).toBe("idle");
    expect(screen.queryByRole("button", { name: /Cambiar a modo/i })).toBeNull();
    expect(container.querySelectorAll(".fp-trace__dot")).toHaveLength(0);
  });

  it("handles multi-stroke drag mode without wrong penalty between strokes and allows mid-letter reset", () => {
    // Force coarse pointer (touch -> drag mode)
    vi.stubGlobal(
      "matchMedia",
      vi.fn((q: string) => ({
        matches: q === "(pointer: coarse)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    const onEvent = vi.fn();
    const { container } = render(
      <ActivityContext.Provider
        value={{
          activityId: "test-trace-a",
          isolated: true,
          isCurrent: () => true,
          onEvent,
        }}
      >
        <WorkbookLetterTrace modelText="A" />
      </ActivityContext.Provider>,
    );

    const svg = container.querySelector(".fp-trace__svg") as SVGSVGElement;
    expect(svg).toBeTruthy();

    // Mock getBoundingClientRect for SVG: 100x120 viewport mapped to 200x240 box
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
    // SVG setPointerCapture stub
    (svg as any).setPointerCapture = vi.fn();

    // Stroke 0 of A is: {x: 50, y: 20} -> {x: 35, y: 60} -> {x: 20, y: 100}
    fireEvent.pointerDown(svg, { clientX: 50, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 35, clientY: 60, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 20, clientY: 100, pointerId: 1 });

    // Stroke 0 finished. Pointer moves slightly at the bottom (e.g. clientX: 20, clientY: 105)
    // before pointerUp. It must NOT penalise against stroke 1 (which starts at {80, 100}).
    fireEvent.pointerMove(svg, { clientX: 20, clientY: 105, pointerId: 1 });
    expect(gretelEvent).not.toHaveBeenCalledWith("answer:wrong");

    fireEvent.pointerUp(svg, { pointerId: 1 });

    // Between strokes, reset button MUST be available
    const resetBtn = screen.getByRole("button", { name: /Reiniciar el trazo/i });
    expect(resetBtn).toBeTruthy();

    // Resetting clears progress
    fireEvent.click(resetBtn);
    expect(onEvent).toHaveBeenCalledWith("activity:retry", { reason: "work-cleared" });
    expect(screen.queryByRole("button", { name: /Reiniciar el trazo/i })).toBeNull();
  });

  it("ignores legacy saved tap override and stays in freehand drag mode", () => {
    localStorage.setItem(
      "cartilla.activity.state.v1:test-override:userModeOverride",
      JSON.stringify("tap"),
    );

    const { container } = render(
      <ActivityContext.Provider
        value={{
          activityId: "test-override",
          isCurrent: () => true,
        }}
      >
        <WorkbookLetterTrace modelText="A" />
      </ActivityContext.Provider>,
    );

    expect(container.querySelector(".fp-trace")?.getAttribute("data-mode")).toBe("drag");
    expect(screen.queryByRole("button", { name: /Puntos|Libres/i })).toBeNull();
  });
});
