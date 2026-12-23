/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, fireEvent, cleanup, screen, act } from "@testing-library/react";
import { DirectPencilConnector } from "../PencilConnector";
import { isEraserActive, PENCIL_CONTRACT } from "@/lib/pencil-contract";

vi.mock("@/lib/piano-audio", () => ({
  playCorrectChord: vi.fn(),
  playWrongBuzz: vi.fn(),
}));
vi.mock("@/lib/gretel-bus", () => ({
  gretelEvent: vi.fn(),
}));
vi.mock("@/lib/student-session", () => ({
  recordEvent: vi.fn(),
}));
vi.mock("@/lib/gretel-tts", () => ({
  speakGretelPhrase: vi.fn(),
}));
vi.mock("@/hooks/useReducedMotion", () => ({
  useReducedMotion: () => true, // shorten durations in tests
}));

import { playCorrectChord, playWrongBuzz } from "@/lib/piano-audio";
import { gretelEvent } from "@/lib/gretel-bus";
import { speakGretelPhrase } from "@/lib/gretel-tts";
import { saveLassoProgress } from "@/lib/activity-canvas-store";

async function flushAnim(ms = 600) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms));
  });
}

describe("Approved wooden pencil connector — line and pair matching", () => {
  const p17Targets = [
    { id: "0", label: "uniforme", correct: true, src: "/art/uniforme.webp" },
    { id: "1", label: "uno", correct: true, src: "/art/uno.webp" },
    { id: "2", label: "oso", correct: false, src: "/art/oso.webp" },
    { id: "3", label: "uvas", correct: true, src: "/art/uvas.webp" },
    { id: "4", label: "unicornio", correct: true, src: "/art/unicornio.webp" },
    { id: "5", label: "uña", correct: true, src: "/art/una.webp" },
    { id: "6", label: "estrella", correct: false, src: "/art/estrella.webp" },
    { id: "7", label: "imán", correct: false, src: "/art/iman.webp" },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
  });

  it("renders Archetype 4 source composition without invented header, badge, or pre-connected line", () => {
    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-proto"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        instruction="Traza una línea desde la vocal Uu hasta el dibujo de la palabra que comienza con Uu."
        reducedMotion
      />,
    );

    expect(screen.getByRole("button", { name: "Vocal central Uu" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "uniforme" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "uña" })).toBeTruthy();
    expect(container.querySelectorAll(".am-direct-pencil__row--top .am-direct-pencil__target")).toHaveLength(3);
    expect(container.querySelectorAll(".am-direct-pencil__row--mid .am-direct-pencil__target")).toHaveLength(2);
    expect(container.querySelectorAll(".am-direct-pencil__row--bottom .am-direct-pencil__target")).toHaveLength(3);
    expect(container.querySelector(".am-direct-pencil__instruction")).toBeNull();
    expect(container.querySelector(".am-lasso__rope-layer")).toBeNull();
    expect(container.querySelector(".am-direct-pencil__example-badge")).toBeNull();
    expect(container.querySelector(".am-direct-pencil__line-group")).toBeNull();
  });

  it("measures the line shadow on the board, so straight lines are not skipped by the browser", async () => {
    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-straight-lines"
        targets={p17Targets}
        mode="mark"
        centerLabel="Uu"
        lessonId="6"
        reducedMotion
      />,
    );

    // "uno" sits exactly above the vowel: its line has no width.
    fireEvent.click(screen.getByRole("button", { name: "uno" }));
    await flushAnim(300);

    const line = container.querySelector(".am-direct-pencil__line-group line");
    const filterId = line?.getAttribute("filter")?.match(/^url\(#(.+)\)$/)?.[1];
    expect(filterId).toBeTruthy();
    const filter = [...container.querySelectorAll("filter")].find((f) => f.id === filterId);
    expect(filter?.getAttribute("filterUnits")).toBe("userSpaceOnUse");
  });

  it("tapping correct target (uniforme) connects line and plays correct chord", async () => {
    render(
      <DirectPencilConnector
        pageKey="p17-proto-ok"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        lessonId="6"
        reducedMotion
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "uniforme" }));
    await flushAnim(300);

    expect(playCorrectChord).toHaveBeenCalled();
    expect(gretelEvent).toHaveBeenCalledWith("answer:correct", { itemId: "0" });
    expect(screen.getByRole("button", { name: "uniforme" }).classList.contains("is-connected")).toBe(true);
  });

  it("wrong target retracts neutrally and delegates retry voice without local buzz or TTS", async () => {
    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-proto-bad"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        reducedMotion
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "oso" }));
    expect(container.querySelector(".am-direct-pencil")?.getAttribute("data-page-turn-busy")).toBe("true");

    expect(playWrongBuzz).not.toHaveBeenCalled();
    expect(speakGretelPhrase).not.toHaveBeenCalled();
    expect(gretelEvent).toHaveBeenCalledWith("answer:wrong", { itemId: "2" });
    expect(screen.getByRole("button", { name: "oso" }).classList.contains("is-connected")).toBe(false);
    expect(screen.getByRole("button", { name: "oso" }).classList.contains("is-retry")).toBe(true);
    expect(container.querySelector(".am-direct-pencil__retry-line")).toBeTruthy();

    await flushAnim(150);
    expect(screen.getByRole("button", { name: "oso" }).classList.contains("is-retry")).toBe(false);
    expect(container.querySelector(".am-direct-pencil")?.hasAttribute("data-page-turn-busy")).toBe(false);
  });

  it("toggling focus mode expands stage for precision drawing", () => {
    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-proto-focus"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        reducedMotion
      />,
    );

    const focusBtn = screen.getByRole("button", { name: "Ampliar área de trabajo" });
    fireEvent.click(focusBtn);

    expect(container.querySelector(".am-direct-pencil.is-expanded")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Volver a la página" }));
    expect(container.querySelector(".am-direct-pencil.is-expanded")).toBeFalsy();
  });

  it("supports press-and-hold pointer drag from center vowel to target with active pencil rendering", () => {
    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-proto-drag"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        reducedMotion
      />,
    );

    const centerBtn = screen.getByRole("button", { name: "Vocal central Uu" });
    fireEvent.pointerDown(centerBtn, { clientX: 100, clientY: 100 });

    const stage = container.querySelector(".am-direct-pencil__stage")!;
    fireEvent.pointerMove(stage, { clientX: 150, clientY: 150 });

    expect(container.querySelector(".am-direct-pencil__active-line")).toBeTruthy();

    fireEvent.pointerUp(stage, { clientX: 150, clientY: 150 });
    expect(container.querySelector(".am-direct-pencil__active-line")).toBeNull();
  });

  it("renders pre-drawn example line and excludes it from learner count", () => {
    const targetsWithExample = p17Targets.map((t) =>
      t.label === "uña" ? { ...t, example: true } : t,
    );

    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-proto-example"
        targets={targetsWithExample}
        mode="mark"
                centerLabel="Uu"
        reducedMotion
      />,
    );

    const exampleBtn = screen.getByRole("button", { name: "uña" });
    expect(exampleBtn.classList.contains("is-connected")).toBe(true);
    expect(container.querySelector(".am-direct-pencil__line-group line[stroke-dasharray]")).toBeTruthy();
  });

  it("p3 Archetype 3 multi-pair Pencil Line connector connects left letter to right picture via click and drag", async () => {
    const p3Targets = [
      { id: "p3-L-0", label: "o", role: "left" as const, pairId: "pair-0" },
      { id: "p3-R-0", label: "ocho", role: "right" as const, pairId: "pair-0", src: "/art/ocho.webp" },
      { id: "p3-L-1", label: "a", role: "left" as const, pairId: "pair-1" },
      { id: "p3-R-1", label: "araña", role: "right" as const, pairId: "pair-1", src: "/art/arana.webp" },
    ];

    const { container } = render(
      <DirectPencilConnector
        pageKey="p3-multi-pair"
        targets={p3Targets}
        mode="pair"
                reducedMotion
      />,
    );

    expect(screen.getByRole("button", { name: "Vocal o" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "ocho" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Vocal o" }));
    expect(screen.getByRole("button", { name: "Vocal o" }).classList.contains("is-active")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "ocho" }));
    await flushAnim(200);

    expect(playCorrectChord).toHaveBeenCalled();
    expect(gretelEvent).toHaveBeenCalledWith("answer:correct", { itemId: "p3-L-0|p3-R-0" });
    expect(container.querySelector(".am-direct-pencil__line-group")).toBeTruthy();
  });

  it("filters out stale/mismatched saved keys and restores valid ones silently", () => {
    const p3Targets = [
      { id: "p3-L-0", label: "o", role: "left" as const, pairId: "pair-0" },
      { id: "p3-R-0", label: "ocho", role: "right" as const, pairId: "pair-0", src: "/art/ocho.webp" },
      { id: "p3-L-1", label: "a", role: "left" as const, pairId: "pair-1" },
      { id: "p3-R-1", label: "araña", role: "right" as const, pairId: "pair-1", src: "/art/arana.webp" },
    ];

    // Seed localStorage via saveLassoProgress with one valid pair key and several stale/mismatched keys
    saveLassoProgress("p3-stale-test", [
      "p3-L-0|p3-R-0",
      "p3-L-0|p3-R-1",
      "invalid-key",
      "p3-L-99|p3-R-99",
    ]);

    const { container } = render(
      <DirectPencilConnector
        pageKey="p3-stale-test"
        targets={p3Targets}
        mode="pair"
                reducedMotion
      />,
    );

    // Only the valid line ("p3-L-0|p3-R-0") should be rendered
    const lineGroups = container.querySelectorAll(".am-direct-pencil__line-group");
    expect(lineGroups).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Vocal o" }).classList.contains("is-connected")).toBe(true);
    expect(screen.getByRole("button", { name: "Vocal a" }).classList.contains("is-connected")).toBe(false);
  });

  it("clears transient drag state cleanly onPointerCancel without committing", () => {
    const { container } = render(
      <DirectPencilConnector
        pageKey="p17-proto-cancel"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        reducedMotion
      />,
    );

    const centerBtn = screen.getByRole("button", { name: "Vocal central Uu" });
    fireEvent.pointerDown(centerBtn, { clientX: 100, clientY: 100 });

    const stage = container.querySelector(".am-direct-pencil__stage")!;
    fireEvent.pointerMove(stage, { clientX: 150, clientY: 150 });
    expect(container.querySelector(".am-direct-pencil__active-line")).toBeTruthy();

    fireEvent.pointerCancel(stage);
    expect(container.querySelector(".am-direct-pencil__active-line")).toBeNull();
    expect(gretelEvent).not.toHaveBeenCalledWith("answer:correct", expect.anything());
    expect(gretelEvent).not.toHaveBeenCalledWith("answer:wrong", expect.anything());
  });

  it("pointer down followed by click keeps source selected without immediate toggle-off", () => {
    render(
      <DirectPencilConnector
        pageKey="p17-proto-tap"
        targets={p17Targets}
        mode="mark"
                centerLabel="Uu"
        reducedMotion
      />,
    );

    const centerBtn = screen.getByRole("button", { name: "Vocal central Uu" });
    fireEvent.pointerDown(centerBtn, { clientX: 100, clientY: 100 });
    fireEvent.click(centerBtn);

    expect(centerBtn.classList.contains("is-active")).toBe(true);
  });
  it("keeps one tool while another line starts during wrong-answer erasure", () => {
    vi.useFakeTimers();
    try {
      const onResult = vi.fn();
      const { container } = render(<DirectPencilConnector pageKey="single-tool-retry"
        targets={p17Targets} mode="mark" centerLabel="Uu" reducedMotion={false} onResult={onResult} />);
      fireEvent.click(screen.getByRole("button", { name: "oso" }));
      act(() => vi.advanceTimersByTime(1000));
      const original = container.querySelector(".am-direct-pencil__retry-group");
      const center = screen.getByRole("button", { name: "Vocal central Uu" });
      fireEvent.pointerDown(center, { clientX: 100, clientY: 100, pointerId: 1, button: 0 });
      expect(container.querySelectorAll(".workbook-pencil__shape")).toHaveLength(1);
      // A second wrong attempt is queued, and cannot restart the first eraser.
      fireEvent.click(screen.getByRole("button", { name: "estrella" }));
      expect(container.querySelector(".am-direct-pencil__retry-group")).toBe(original);
      expect(onResult).toHaveBeenCalledTimes(2);
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.eraseMs));
      expect(container.querySelector(".am-direct-pencil__retry-group")).not.toBe(original);
      expect(container.querySelectorAll(".workbook-pencil__shape")).toHaveLength(0);
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.holdMs + PENCIL_CONTRACT.redShowMs));
      expect(container.querySelectorAll(".workbook-pencil__shape")).toHaveLength(1);
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.eraseMs));
      expect(container.querySelector(".am-direct-pencil__retry-group")).toBeNull();
      // The input held during erasure resumes, rather than being discarded.
      expect(container.querySelector(".am-direct-pencil__active-line")).toBeTruthy();
      fireEvent.pointerCancel(container.querySelector(".am-direct-pencil__stage")!);
      expect(document.documentElement.hasAttribute("data-workbook-pencil-active")).toBe(false);
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });

  it("uses Option B contract timing (400ms charcoal hold, #258351 green, #c4320a red, 3.5s holdEraser)", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <DirectPencilConnector
          pageKey="contract-timing"
          targets={p17Targets}
          mode="mark"
          centerLabel="Uu"
          reducedMotion={false}
        />,
      );

      // Correct target holds charcoal for 400ms before settling to #258351 green
      fireEvent.click(screen.getByRole("button", { name: "uniforme" }));
      expect(container.querySelector(".am-direct-pencil__holding-group line")?.getAttribute("stroke")).toBe(
        PENCIL_CONTRACT.charcoal,
      );
      expect(container.querySelector(".am-direct-pencil__line-group")).toBeNull();
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.holdMs));
      expect(container.querySelector(".am-direct-pencil__holding-group")).toBeNull();
      expect(container.querySelector(".am-direct-pencil__line-group line")?.getAttribute("stroke")).toBe(
        PENCIL_CONTRACT.correct,
      );

      // Wrong target: 400ms charcoal -> 600ms red (#c4320a) -> 3500ms holdEraser()
      fireEvent.click(screen.getByRole("button", { name: "oso" }));
      expect(container.querySelector(".am-direct-pencil__retry-line")?.getAttribute("stroke")).toBe(
        PENCIL_CONTRACT.charcoal,
      );
      expect(isEraserActive()).toBe(false);
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.holdMs));
      expect(container.querySelector(".am-direct-pencil__retry-line")?.getAttribute("stroke")).toBe(
        PENCIL_CONTRACT.wrong,
      );
      expect(isEraserActive()).toBe(false);
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.redShowMs));
      expect(isEraserActive()).toBe(true);
      act(() => vi.advanceTimersByTime(PENCIL_CONTRACT.eraseMs));
      expect(isEraserActive()).toBe(false);
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });

});
