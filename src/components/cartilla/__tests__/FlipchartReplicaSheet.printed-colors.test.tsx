import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ringColors from "@/data/flipchart-ring-colors.json";
import { getReplicaSheet } from "@/lib/flipchart-replica";
import { FlipchartReplicaSheet } from "../FlipchartReplicaSheet";

const RINGS = ringColors.pages as Record<string, Record<string, { ring: string; centre: string } | null>>;
const circles = (page: number) => {
  const { container } = render(<FlipchartReplicaSheet pageNumber={page} />);
  return [...container.querySelectorAll<HTMLElement>(".fc-replica__medallion")];
};

describe("Flip Chart printed letter circles", () => {
  it("has a measured entry for every letter and vowel circle", () => {
    for (let page = 1; page <= 62; page++) {
      const sheet = getReplicaSheet(page);
      if (!sheet || sheet.fullSheet) continue;
      for (const medallion of sheet.medallions) {
        const letter = sheet.tokens.find((token) => token.id === medallion.tokenId)!.text.trim();
        expect(RINGS[String(page)], `sheet ${page}`).toHaveProperty([letter]);
      }
    }
  });

  it("draws each vowel circle in its own printed colour", () => {
    const drawn = circles(3).map((circle) => circle.style.getPropertyValue("--ring")).sort();
    expect(drawn).toEqual(Object.values(RINGS["3"]!).map((entry) => entry!.ring).sort());
    expect(new Set(drawn).size).toBe(5);
  });

  it("draws no circle where the sheet prints the letter alone", () => {
    for (const page of [16, 55, 56, 58, 59, 62]) expect(circles(page), `sheet ${page}`).toHaveLength(0);
    expect(circles(19)).toHaveLength(1);
  });
});
