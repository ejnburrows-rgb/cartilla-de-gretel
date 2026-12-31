/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { approvedPictureRecording, resolvePictureName } from "@/lib/picture-vocabulary";
import { installPictureAudio, stopPicturePlayback } from "@/lib/picture-audio";
import { DirectPencilConnector } from "@/cartilla/interactions/PencilConnector";
import { InteractiveFillInBlank, orderFillChoices } from "../InteractivePageExercises";
import layouts from "@/data/page-layouts.json";
import type { PageRegion } from "@/lib/book-faithful";

vi.mock("@/lib/gretel-bus", () => ({ gretelEvent: vi.fn() }));
vi.mock("@/lib/student-session", () => ({ recordEvent: vi.fn() }));
vi.mock("@/lib/piano-audio", () => ({
  playNote: vi.fn(),
  playCorrectChord: vi.fn(),
  playWrongBuzz: vi.fn(),
}));
vi.mock("@/lib/feel-bus", () => ({ feelBus: { emit: vi.fn() } }));
vi.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: () => true }));

class FakeAudio {
  static instances: FakeAudio[] = [];
  static playedSrcs: string[] = [];
  volume = 1;
  src: string;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();
  removeAttribute = vi.fn(() => {
    this.src = "";
  });
  constructor(src: string) {
    this.src = src;
    FakeAudio.instances.push(this);
    FakeAudio.playedSrcs.push(src);
  }
}

describe("Phase 2 content, vocabulary, audio & answer-position fixes", () => {
  let uninstall: (() => void) | undefined;

  beforeEach(() => {
    localStorage.clear();
    FakeAudio.instances = [];
    FakeAudio.playedSrcs = [];
    vi.clearAllMocks();
    vi.stubGlobal("Audio", FakeAudio);
  });

  afterEach(() => {
    uninstall?.();
    uninstall = undefined;
    stopPicturePlayback();
    cleanup();
    vi.unstubAllGlobals();
  });

  it("maps abrigo.webp, oso-blink.webp, and abeja.jpg to approved recordings while keeping singular ojo silent", () => {
    const abrigo = resolvePictureName("/cartilla/art/faithful/leccion-1/abrigo.webp");
    expect(abrigo?.key).toBe("abrigo");
    expect(approvedPictureRecording(abrigo!.key)).toBe("/audio/voz/vocabulario/abrigo.mp3");

    const osoBlink = resolvePictureName("/cartilla/art/faithful/vocal-o/oso-blink.webp");
    expect(osoBlink?.key).toBe("oso");
    expect(approvedPictureRecording(osoBlink!.key)).toBe("/audio/voz/vocabulario/oso.mp3");

    const abejaJpg = resolvePictureName("/cartilla/art/approved/lesson-3/abeja.jpg");
    expect(abejaJpg?.key).toBe("abeja");
    expect(approvedPictureRecording(abejaJpg!.key)).toBe("/audio/voz/vocabulario/abeja.mp3");

    const ojo = resolvePictureName("/cartilla/art/approved/lesson-3/ojo.png");
    expect(ojo?.key).toBe("ojo");
    expect(approvedPictureRecording(ojo!.key)).toBeUndefined();

    const uniWb = resolvePictureName("/cartilla/art/faithful/vocal-u/unicornio.webp");
    const uniFc = resolvePictureName("/cartilla/art/optimized/flipchart-native/p008-unicornio.png");
    expect(uniWb?.key).toBe("unicornio");
    expect(uniFc?.key).toBe("unicornio");
    expect(approvedPictureRecording("unicornio")).toBe("/audio/voz/vocabulario/unicornio.mp3");
    expect(uniWb?.images.join(",")).not.toContain("yegua");
  });

  it("plays Gretel's MP3 when tapping an example or already-answered card in DirectPencilConnector without re-scoring", () => {
    uninstall = installPictureAudio();
    const onResult = vi.fn();
    const onComplete = vi.fn();

    render(
      <DirectPencilConnector
        pageKey="p14-audio-test"
        mode="mark"
        centerLabel="Ii"
        lessonId="5"
        reducedMotion
        onResult={onResult}
        onComplete={onComplete}
        targets={[
          {
            id: "ex-iguana",
            label: "iguana",
            correct: true,
            example: true,
            src: "/cartilla/art/faithful/vocal-i/iguana.webp",
          },
          {
            id: "ok-iman",
            label: "imán",
            correct: true,
            src: "/cartilla/art/faithful/vocal-i/iman.webp",
          },
        ]}
      />,
    );

    const iguanaBtn = screen.getByRole("button", { name: "iguana" });
    expect(iguanaBtn.hasAttribute("disabled")).toBe(false);
    expect(iguanaBtn.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(iguanaBtn);
    expect(FakeAudio.playedSrcs).toEqual(["/audio/voz/vocabulario/iguana.mp3"]);
    expect(onResult).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();

    // Answer imán, then tap it again to replay audio without re-scoring.
    const imanBtn = screen.getByRole("button", { name: "imán" });
    fireEvent.click(imanBtn);
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(imanBtn.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(imanBtn);
    expect(FakeAudio.playedSrcs).toEqual([
      "/audio/voz/vocabulario/iguana.mp3",
      "/audio/voz/vocabulario/imán.mp3",
      "/audio/voz/vocabulario/imán.mp3",
    ]);
    expect(onResult).toHaveBeenCalledTimes(1);
  });

  it("deterministically varies all-index-0 fill-in-blank pages (p30, p74, p78) while leaving p90 untouched", () => {
    const pages = (layouts as unknown as { pages: Record<string, { regions: PageRegion[] }> }).pages;
    const regionOf = (p: string) =>
      pages[p]!.regions.find((r) => r.regionType === "fill-in-blank")!;

    for (const p of ["30", "74", "78"]) {
      const r = regionOf(p);
      const orderedA = orderFillChoices(r.id, r.fillItems!);
      const orderedB = orderFillChoices(r.id, r.fillItems!);
      expect(orderedA).toEqual(orderedB); // deterministic
      const correctSlots = orderedA.map((list) => list.findIndex((x) => x.choice.correct === true));
      expect(correctSlots.filter((s) => s === 0).length).toBe(3);
      expect(correctSlots.filter((s) => s === 1).length).toBe(3);
    }

    const r90 = regionOf("90");
    const ordered90 = orderFillChoices(r90.id, r90.fillItems!);
    expect(ordered90.map((list) => list.map((x) => x.originalIdx))).toEqual(
      r90.fillItems!.map((it) => it.choices.map((_, idx) => idx)),
    );
  });

  it("scores both visual slot 0 and visual slot 1 correctly on L21 J p.78", () => {
    const pages = (layouts as unknown as { pages: Record<string, { regions: PageRegion[] }> }).pages;
    const r78 = pages["78"]!.regions.find((r) => r.regionType === "fill-in-blank")!;
    const ordered = orderFillChoices(r78.id, r78.fillItems!);

    render(<InteractiveFillInBlank region={r78} accent="#0f766e" />);

    const items = document.querySelectorAll(".fp-ix-fill__item");
    expect(items).toHaveLength(6);

    // Pick a wrong option on the first item, confirm retry status
    const firstWrong = ordered[0]!.find((x) => !x.choice.correct)!;
    const firstItemButtons = items[0]!.querySelectorAll("button");
    const firstWrongPos = ordered[0]!.findIndex((x) => x.originalIdx === firstWrong.originalIdx);
    fireEvent.click(firstItemButtons[firstWrongPos]!);
    expect(screen.getByText("Revisa la opción marcada e inténtalo otra vez.")).toBeTruthy();

    // Now pick the correct option in EVERY item regardless of whether it sits at visual slot 0 or 1
    ordered.forEach((list, idx) => {
      const rightPos = list.findIndex((x) => x.choice.correct === true);
      const btns = items[idx]!.querySelectorAll("button");
      fireEvent.click(btns[rightPos]!);
    });

    expect(screen.getByText("Completado")).toBeTruthy();
  });
});
