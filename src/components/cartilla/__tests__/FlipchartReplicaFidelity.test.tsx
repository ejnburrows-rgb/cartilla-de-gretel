/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { getReplicaSheet } from "@/lib/flipchart-replica";
import { CATALOG } from "@/lib/lesson-catalog";
import { getRhymeText } from "@/content/guia/loader";

describe("Rotafolio fidelity (Phase 4.1, 4.3 & 4.4)", () => {
  it("preserves red consonant + black vowel segments on Mm crescent (p9) and bands (p10)", () => {
    const p9 = getReplicaSheet(9)!;
    const crescent = p9.tokens.filter((t) => t.kind === "crescent");
    expect(crescent.length).toBe(5);
    for (const tok of crescent) {
      expect(tok.segments.length).toBe(2);
      expect(tok.segments[0]?.color.toLowerCase()).toBe("#bb0733");
      expect(tok.segments[1]?.color.toLowerCase()).toBe("#101018");
    }

    const p10 = getReplicaSheet(10)!;
    const bands = p10.tokens.filter((t) => t.kind === "syllable");
    expect(bands.length).toBe(10);
    for (const tok of bands) {
      expect(tok.segments.length).toBe(2);
      expect(tok.segments[0]?.color.toLowerCase()).toBe("#bb0733");
      expect(tok.segments[1]?.color.toLowerCase()).toBe("#101018");
      expect(tok.fitCap).toBeDefined();
      expect(tok.fitCap!).toBeLessThan(tok.chipW!);
    }
  });

  it("classifies dark chromatic L5 title 'La niña llorona' (p7) as bold italic navy title", () => {
    const p7 = getReplicaSheet(7)!;
    const title = p7.tokens.find((t) => t.text.includes("La niña llorona"))!;
    expect(title.kind).toBe("title");
    expect(title.italic).toBe(true);
    expect(title.segments[0]?.color.toLowerCase()).toBe("#242455");
  });

  it("preserves printed title colors and italic style on O (p4) and centers sheet 3 title", () => {
    const p4 = getReplicaSheet(4)!;
    const oTitle = p4.tokens.find((t) => t.text.includes("Arre caballito"))!;
    expect(oTitle.kind).toBe("title");
    expect(oTitle.italic).toBe(true);
    expect(oTitle.segments[0]?.color.toLowerCase()).toBe("#008c99");

    const p3 = getReplicaSheet(3)!;
    const las = p3.tokens.find((t) => t.text === "Las hermanitas")!;
    expect(las.kind).toBe("title");
    expect(las.align).toBe("center");
    expect(las.italic).toBe(true);
  });

  it("keeps Rr (L17) distinct from rr (L18) in catalog and crescent syllables", () => {
    expect(CATALOG.find((e) => e.n === 17)?.title).toBe("La consonante Rr");
    expect(CATALOG.find((e) => e.n === 18)?.title).toBe("La consonante rr");

    const p39 = getReplicaSheet(39)!;
    const rCrescent = p39.tokens.filter((t) => t.kind === "crescent");
    expect(rCrescent.length).toBe(5);
    expect(rCrescent[0]?.segments.map((s) => s.text)).toEqual(["r", "a"]);
    expect(rCrescent[0]?.segments[0]?.color.toLowerCase()).toBe("#cd0030");
    expect(rCrescent[0]?.segments[1]?.color.toLowerCase()).toBe("#111111");

    const p42 = getReplicaSheet(42)!;
    const rrCrescent = p42.tokens.filter((t) => t.kind === "crescent");
    expect(rrCrescent.length).toBe(5);
    expect(rrCrescent[0]?.segments.map((s) => s.text)).toEqual(["rr", "a"]);
    expect(rrCrescent[0]?.segments[0]?.color.toLowerCase()).toBe("#cd0030");
    expect(rrCrescent[0]?.segments[1]?.color.toLowerCase()).toBe("#111111");
  });

  it("keeps Decision #7 B poem 'Sube la bola' stanza 2 'le' untouched as printed", () => {
    const p35 = getReplicaSheet(35)!;
    expect(p35.tokens.some((t) => t.text === "Sube la bola")).toBe(true);
    expect(p35.tokens.some((t) => t.text === "la bola a la nube le dio.")).toBe(true);
    expect(getRhymeText(15)).toContain("la bola a la nube le dio.");
  });

  it("does not override title, syllable, or crescent ink colors with !important CSS", () => {
    const css = readFileSync("src/styles/flipchart-replica.css", "utf8");
    const titleBlock = css.match(/\.fc-replica__text--title span\s*\{[^}]*\}/);
    const sylBlock = css.match(/\.fc-replica__text--syllable span\s*\{[^}]*\}/);
    const crescentBlock = css.match(/\.fc-replica__text--crescent span\s*\{[^}]*\}/);
    expect(titleBlock).toBeNull();
    expect(sylBlock?.[0] ?? "").not.toMatch(/color\s*:/);
    expect(crescentBlock?.[0] ?? "").not.toMatch(/color\s*:/);
  });
});
