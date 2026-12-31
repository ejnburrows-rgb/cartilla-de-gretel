# Workbook section prototypes — work in progress

**Not ready for owner selection or rollout.** This branch starts from main `144cc80ee64fda7f15140b0f18b4673c00d7a184`. Only the picture-identification comparison exists so far. No lesson route, production deployment or student data was changed. The classroom trial contains newer independent fixes; do not assume this branch includes them.

## Source-backed inventory

The current runtime lesson order is introductory lesson 1, O/A/E/I/U in lessons 2–6, and M in lesson 7. The assignment's example numbering differs; use `src/content/lesson-meta.ts`, `src/content/page-bindings.json` and the actual printed pages, not the example numbers. Counts below describe the tracked `src/data/page-layouts.json` at the main revision, not source-fidelity approval. A lesson is listed when at least one region of that type occurs in its bound pages.

| Section / region types | Existing implementation | Lessons with this region type |
| --- | --- | --- |
| Intro picture selection (`picture-grid`) | `InteractivePageExercises.tsx` / `InteractivePictureGrid` | 1–6 |
| Intro vowel picture choice (`vowel-pick-one`) | `InteractivePageExercises.tsx` / `InteractiveVowelPickOne` | 1 |
| Intro multiple-vowel line matching (`vowel-match-all`) | `faithfulAdapters.tsx` / `PencilVowelMatchAll` | 1 |
| Vowel-to-picture line matching (`vowel-line-match`) | `faithfulAdapters.tsx` / `PencilVowelLineMatch` | 2–6 |
| Letter writing and tracing (`writing-line`) | `FaithfulPageRenderer.tsx`, `WorkbookLetterTrace.tsx`, `DibujaHost.tsx` | 2–23 |
| Drawing (`draw-box`) | `faithfulAdapters.tsx`, `DibujaHost.tsx` | 2–23 |
| Syllable recognition (`syllable-match`) | `SyllableWordCircle.tsx`, `WorkbookPencilMark.tsx` | 7–24 |
| Reading (`title`, `syllable-bubble`, `vocab-grid`, `sentence-line`, `reading-sentences`) | `FaithfulPageRenderer.tsx` and reading data in `page-layouts.json` | 7–24 |
| Word completion (`fill-in-blank`) | `InteractivePageExercises.tsx` / `InteractiveFillInBlank` | 7–22, 24 |
| Sentence writing (`writing-response`) | `WorkbookWritingResponse.tsx` | 7–22, 24 |

The introductory picture-choice and multiple-vowel matching formats are distinct from the repeated vowel-page variants and need explicit coverage. The current data stores drawing and writing as separate region types even when both appear on one page. Guided tracing and freehand fallback also have distinct mechanics. This inventory is a data mapping, not a full printed-content or interaction audit.

## First comparison only

Local route: `/prototype/workbook-sections`. Start locally with `pnpm install --frozen-lockfile`, then `pnpm exec vite --host 127.0.0.1 --port 5175`. This route is a working draft; it is not a deployed preview. Both views use the original page scan as a layout reference with the existing color illustrations placed in its grid, reusing `InteractivePictureGrid`, its marks and answer key in an isolated activity context. The color illustrations are existing assets rather than a verified colorization of the scan: some differ from the printed drawings and need source/owner review; the source eyes remain visible as a pair. A uses a larger page; B fits the page more closely to the screen. This is a fidelity experiment, not yet two sufficiently distinct, fully verified options. The original scan text is small at phone size and the fitted view still needs scrolling at laptop/tablet dimensions; enlarging text accessibly without changing its printed appearance remains unresolved. Source assets and the answer key are unchanged. Switching A/B preserves mounted state during the current visit. Other sections, viewport presets, full accessibility, exact source fidelity, and full defect verification are still open. Do not mistake the current exercise for the completed assignment.
