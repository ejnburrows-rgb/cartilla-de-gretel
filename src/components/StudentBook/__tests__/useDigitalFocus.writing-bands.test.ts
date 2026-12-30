import { describe, expect, it } from "vitest";
import { focusSteps } from "../useDigitalFocus";

function writingPage(bands: (string | null)[]) {
  const root = document.createElement("div");
  for (const band of bands) {
    const activity = document.createElement("div");
    if (band) activity.dataset.writingBand = band;
    const line = document.createElement("div");
    line.className = "fp-writing-line";
    activity.append(line);
    root.append(activity);
  }
  return root;
}

describe("Workbook writing bands in Digital Focus", () => {
  it("keeps the two activities belonging to each printed band in one step", () => {
    const root = writingPage(["page-6-band-1", "page-6-band-1", "page-6-band-2", "page-6-band-2"]);
    const lines = [...root.querySelectorAll(".fp-writing-line")];
    expect(focusSteps(root)).toEqual([[lines[0], lines[1]], [lines[2], lines[3]]]);
  });

  it("keeps unmarked writing activities as separate steps", () => {
    const root = writingPage([null, null, null, null]);
    const lines = [...root.querySelectorAll(".fp-writing-line")];
    expect(focusSteps(root)).toEqual(lines.map((line) => [line]));
  });
});
