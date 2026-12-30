import { describe, expect, it } from "vitest";
import { isValidElement, type ReactElement } from "react";
import conversionStatus from "@/data/conversion-status.json";
import pageLayouts from "@/data/page-layouts.json";
import { CATALOG } from "@/lib/lesson-catalog";
import { buildPageArray } from "@/utils/buildPageArray";
import {
  WORKBOOK_PAGE_COUNT,
  workbookPagesForLesson,
  lessonForWorkbookPage,
  isWorkbookPageSourceBlocked,
  SOURCE_BLOCKED_WORKBOOK_PAGES,
} from "@/lib/workbook-pages";
import { getWorkbookPageSourcesForLesson } from "@/lib/workbook-source";
import { allLessonExercises, lessonExercisesFor } from "@/data/lesson-exercises";
import transcription from "@/data/book-transcription/lessons-08-24.json";
import { getPageLayout, getWorkbookPagesForLesson } from "@/lib/book-faithful";
import { pageCompletionState, requiredActivitiesForPage } from "@/lib/page-completion";
import { getPageBinding } from "@/hooks/usePageBinding";
import remasterInventory from "@/data/remaster-inventory.json";
import { getBestDisplayPath, type RemasterAsset } from "@/lib/remaster-assets";

describe("native workbook coverage", () => {
  it("reports 88 native pages and two absent page numbers without inferred content", () => {
    const layoutPages = Object.keys(pageLayouts.pages)
      .map(Number)
      .sort((a, b) => a - b);
    expect(layoutPages).toEqual(Array.from({ length: 90 }, (_, index) => index + 1));
    expect(conversionStatus.pages).toHaveLength(90);
    for (const page of conversionStatus.pages) {
      const expected = [86, 87].includes(page.physicalPage) ? "SOURCE_BLOCKED" : "NATIVE_COMPLETE";
      expect(page.status, `page ${page.physicalPage}`).toBe(expected);
      if (expected === "SOURCE_BLOCKED") {
        expect(page.renderer).toBe("Not rendered");
        expect(page.structuredContent).toBeNull();
        expect(page.sourceScan).toBeNull();
        expect(page.legacyScanReference).toBeNull();
        expect(page.exerciseMechanics).toEqual([]);
        expect(page.faithfulIllustrations).toEqual([]);
        expect(page.gretelGuidance).toEqual([]);
      }
    }
    expect(conversionStatus.notes.join(" ")).toContain("85→88");
    expect(conversionStatus.notes.join(" ")).not.toContain("owner supplies a rescan");
  });

  it("routes every lesson page through the native FaithfulPageRenderer", () => {
    expect(CATALOG).toHaveLength(24);
    for (const lesson of CATALOG) {
      const pages = buildPageArray(lesson.n);
      expect(pages.length).toBeGreaterThan(0);
      for (const page of pages) {
        expect(isValidElement(page.content)).toBe(true);
        if (!page.id.startsWith("piano-lesson-")) {
          const element = page.content as ReactElement<{ native?: boolean; interactive?: boolean }>;
          expect(element.props.native).toBe(true);
          expect(element.props.interactive).toBe(true);
        }
      }
    }
  });

  it("verifies lesson and page mapping invariants across all 90 printed pages", () => {
    expect(WORKBOOK_PAGE_COUNT).toBe(90);
    expect(SOURCE_BLOCKED_WORKBOOK_PAGES).toEqual([86, 87]);

    let currentPage = 1;
    for (let lesson = 1; lesson <= 24; lesson++) {
      const { start, end } = workbookPagesForLesson(lesson);
      expect(start).toBe(currentPage);

      if (lesson === 1) expect(end - start + 1).toBe(3);
      else if (lesson <= 6) expect(end - start + 1).toBe(3);
      else expect(end - start + 1).toBe(4);

      for (let page = start; page <= end; page++) {
        expect(lessonForWorkbookPage(page)).toBe(lesson);
      }
      currentPage = end + 1;
    }
    expect(currentPage - 1).toBe(90);
  });

  it("strictly enforces SOURCE_BLOCKED handling for pages 86 and 87 in workbook-source", () => {
    expect(isWorkbookPageSourceBlocked(86)).toBe(true);
    expect(isWorkbookPageSourceBlocked(87)).toBe(true);
    expect(isWorkbookPageSourceBlocked(85)).toBe(false);

    const lesson23Source = getWorkbookPageSourcesForLesson(23, "83-86");
    const page86Source = lesson23Source.pages.find((p) => p.pageNumber === 86);
    expect(page86Source).toBeDefined();
    expect(page86Source?.status).toBe("source-blocked");
    expect(page86Source?.hasVerifiedImage).toBe(false);
    expect(page86Source?.hasVerifiedText).toBe(false);

    const lesson24Source = getWorkbookPageSourcesForLesson(24, "87-90");
    const page87Source = lesson24Source.pages.find((p) => p.pageNumber === 87);
    expect(page87Source).toBeDefined();
    expect(page87Source?.status).toBe("source-blocked");
    expect(page87Source?.hasVerifiedImage).toBe(false);
    expect(page87Source?.hasVerifiedText).toBe(false);
  });

  it("reports the canonical scan for every available printed page in every quality mode", () => {
    for (const mode of ["source", "enhanced", "projection"] as const) {
      const sources = CATALOG.flatMap(
        (lesson) => getWorkbookPageSourcesForLesson(lesson.n, lesson.pages, mode).pages,
      );
      expect(sources).toHaveLength(90);
      expect(new Set(sources.map((source) => source.pageNumber)).size).toBe(90);
      for (const source of sources) {
        if (isWorkbookPageSourceBlocked(source.pageNumber)) continue;
        const canonical = `/cartilla/art/source/workbook/page-${String(source.pageNumber).padStart(3, "0")}.jpg`;
        expect(source.originalImageRef, `page ${source.pageNumber} / ${mode}`).toBe(canonical);
        expect(source.imageRef, `page ${source.pageNumber} / ${mode}`).toBe(
          getBestDisplayPath(canonical, mode),
        );
        expect(source.fallbackChain?.[0]).toBe(canonical);
        expect(source.hasVerifiedImage).toBe(true);
        // A connected scan is not new evidence of a verified transcription.
        const legacyPage = getWorkbookPagesForLesson(source.lessonNumber).find(
          (page) => page.pageNumber === source.pageNumber,
        );
        const existingTextFlag = Boolean(legacyPage?.verifiedTextBlocks.length);
        expect(source.hasVerifiedText).toBe(existingTextFlag);
        expect(source.status).toBe(existingTextFlag ? "image-available" : "pending-transcription");
      }
      expect(sources.filter((source) => source.hasVerifiedImage)).toHaveLength(88);
    }
  });

  it("retains mode-appropriate remasters explicitly keyed to canonical printed-page provenance", () => {
    const canonical = "/cartilla/art/source/workbook/page-001.jpg";
    // Metadata-only fixture: no artwork is created or placed in the product.
    const fixture: RemasterAsset = {
      originalSourcePath: canonical,
      remasteredPath: "__test_only__/page-001-enhanced.jpg",
      remasteredPathV2: "__test_only__/page-001-projection.jpg",
      cleanupStatus: "approved",
      artifactFixed: true,
      remasterType: "test fixture",
      approvalStatus: "approved",
      type: "student-workbook",
    };
    const assets = remasterInventory.assets as RemasterAsset[];
    assets.push(fixture);
    try {
      for (const mode of ["source", "enhanced", "projection"] as const) {
        const source = getWorkbookPageSourcesForLesson(1, "1-3", mode).pages[0]!;
        expect(source.originalImageRef).toBe(canonical);
        expect(source.fallbackChain?.[0]).toBe(canonical);
        expect(source.imageRef).toBe(
          {
            source: canonical,
            enhanced: "/__test_only__/page-001-enhanced.jpg",
            projection: "/__test_only__/page-001-projection.jpg",
          }[mode],
        );
        expect(source.remasteredPath).toBe("/__test_only__/page-001-enhanced.jpg");
        expect(source.remasteredPathV2).toBe("/__test_only__/page-001-projection.jpg");
        expect(source.remasterStatus).toBe("approved");
      }
    } finally {
      assets.splice(assets.indexOf(fixture), 1);
    }
  });

  it("never exposes inferred image references for the permanently excluded pages", () => {
    for (const lesson of CATALOG) {
      const sources = getWorkbookPageSourcesForLesson(lesson.n, lesson.pages).pages;
      for (const source of sources.filter((page) => isWorkbookPageSourceBlocked(page.pageNumber))) {
        expect(source.status).toBe("source-blocked");
        expect(source.imageRef).toBeUndefined();
        expect(source.originalImageRef).toBeUndefined();
        expect(source.lineartImageRef).toBeUndefined();
        expect(source.hdImageRef).toBeUndefined();
        expect(source.remasteredPath).toBeUndefined();
        expect(source.remasteredPathV2).toBeUndefined();
        expect(source.fallbackChain).toEqual([]);
        expect(source.hasVerifiedImage).toBe(false);
        expect(source.hasVerifiedText).toBe(false);
      }
    }
  });

  it("SOURCE_BLOCKED pages 86–87 render no inferred regions and require no completion", () => {
    for (const page of SOURCE_BLOCKED_WORKBOOK_PAGES) {
      expect(getPageBinding(page)).toBeNull();
      expect(
        (pageLayouts.pages as Record<string, { sourceBlocked?: boolean }>)[String(page)]
          .sourceBlocked,
      ).toBe(true);
      expect(getPageLayout(page)).toEqual([]);
      expect(requiredActivitiesForPage(page)).toEqual([]);
      expect(pageCompletionState(page, undefined, []).complete).toBe(true);
      const exercise = allLessonExercises.find((e) => e.pageNumber === page);
      expect(exercise).toMatchObject({
        transcriptionStatus: "source-blocked",
        items: [],
        kind: "reading",
      });
    }
  });

  it("omits unavailable leaves from learner lessons without losing printed page identities", () => {
    expect(buildPageArray(23).map((p) => p.pageNumber)).toEqual([83, 84, 85]);
    expect(buildPageArray(24).map((p) => p.pageNumber)).toEqual([88, 89, 90, undefined]);
    expect(buildPageArray(24, false).map((p) => p.pageNumber)).toEqual([88, 89, 90]);
  });

  it("lessons 8–24 run in authoritative book order with book-verified page content", () => {
    const fixtureLessons = (
      transcription as unknown as {
        lessons: Record<
          string,
          { pages: Record<"write" | "circle" | "letter" | "complete", number> }
        >;
      }
    ).lessons;
    const rawPages = (pageLayouts as unknown as { pages: Record<string, { regions: unknown[] }> })
      .pages;
    for (let lesson = 8; lesson <= 24; lesson++) {
      const { write, circle, letter, complete } = fixtureLessons[String(lesson)]!.pages;
      const bookOrder = [write, circle, letter, complete];
      expect(lessonExercisesFor(lesson).map((e) => e.pageNumber)).toEqual(bookOrder);
      const expectedPages = bookOrder.filter((page) => !isWorkbookPageSourceBlocked(page));
      if ([7, 8, 9, 10, 20, 24].includes(lesson)) {
        expectedPages.push(undefined as unknown as number);
      }
      expect(buildPageArray(lesson).map((e) => e.pageNumber)).toEqual(expectedPages);
      for (const page of bookOrder) {
        if (isWorkbookPageSourceBlocked(page)) continue;
        // Runtime content is exactly the data the book-fidelity gate verifies.
        expect(getPageLayout(page)).toEqual(rawPages[String(page)]!.regions);
        expect(allLessonExercises.find((e) => e.pageNumber === page)?.transcriptionStatus).toBe(
          "verified-against-scan",
        );
      }
    }
  });
});
