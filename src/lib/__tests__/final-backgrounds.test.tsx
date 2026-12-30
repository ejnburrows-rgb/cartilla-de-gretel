import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { render, cleanup } from "@testing-library/react";
import delivered from "@/data/final-backgrounds.json";
import { workbookBackground, flipchartBackground } from "../final-backgrounds";
import { PageFrame } from "@/components/cartilla/PageFrame";
import { FlipchartNativeBoard } from "@/components/cartilla/FlipchartNativeBoard";
import flipchart from "@/data/teacher-flipchart.json";
it("all 148 delivered registry assets exist with unchanged manifest bytes", () => {
  const assets = [...Object.values(delivered.workbook), ...Object.values(delivered.flipchart)];
  expect(assets).toHaveLength(148);
  expect(new Set(assets.map((a) => a.src)).size).toBe(148);
  for (const a of assets) {
    const bytes = readFileSync(`public${a.src}`);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(a.sha256);
    expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  }
});
it("Workbook excludes 86–87 without inheriting the preceding image", () => {
  expect(workbookBackground(86)).toBeUndefined();
  expect(workbookBackground(87)).toBeUndefined();
  const view = render(<PageFrame pageNumber={85}>Work</PageFrame>);
  expect(
    view.container
      .querySelector(".final-page-background")
      ?.getAttribute("data-background-printed-page"),
  ).toBe("85");
  view.rerender(<PageFrame pageNumber={86}>Work</PageFrame>);
  expect(view.container.querySelector(".final-page-background")).toBeNull();
  cleanup();
});
it("Flip Chart covers every printed page, uses PDF sheets and excludes front matter", () => {
  expect(flipchartBackground(1)).toBeUndefined();
  expect(flipchartBackground(2)).toBeUndefined();
  for (let printed = 1; printed <= 60; printed++)
    expect(flipchartBackground(printed + 2)?.printedPage).toBe(printed);
  expect(Object.values(delivered.flipchart)).toHaveLength(60);
});
it("active Flip Chart board omits wallpaper and preserves instructional foreground", () => {
  const page = flipchart.pages.find((p) => p.flipchartPage === 3)!;
  const view = render(<FlipchartNativeBoard page={page} />);
  const bg = view.container.querySelector(".final-page-background");
  expect(bg).toBeNull();
  expect(view.container.querySelectorAll(".fc-native-board__page img").length).toBeGreaterThan(0);
  expect(view.container.querySelector(".fc-native-board__page")).toBeTruthy();
  cleanup();
});

it("all 60 lesson Flip Chart boards omit wallpaper and preserve printed numbering", () => {
  const pages = flipchart.pages.filter((page) => page.flipchartPage >= 3);
  expect(pages.map((page) => page.flipchartPage).sort((a, b) => a - b)).toEqual(
    Array.from({ length: 60 }, (_, index) => index + 3),
  );
  for (const page of pages) {
    const view = render(<FlipchartNativeBoard page={page} />);
    expect(view.container.querySelector(".fc-native-board")).toBeTruthy();
    expect(view.container.querySelector(".final-page-background, .fc-final-background")).toBeNull();
    const sourceSheet = view.container.querySelector(".fc-replica__full-source");
    const printedNumber = view.container.querySelector(".fc-native-board__pagenum");
    if (sourceSheet) {
      expect(printedNumber).toBeNull(); // The original full-page image already includes its number.
    } else {
      expect(printedNumber?.textContent).toBe(String(page.flipchartPage - 2));
    }
    cleanup();
  }
}, 30000);
