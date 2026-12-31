# OWNER VISUAL STATUS — LA CARTILLA DE GRETEL

## 2026-12-30 · Classroom trial • Unpublished

[Execution queue #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877#issuecomment-8176926004) · [Branch inventory](consolidation/branch-current.csv)

The classroom trial started at `753dfa33`. During comparison, #1351 joined the trial at `c7deb7e0`. Its application files matched the tested selection. That merge is the parent of this recovery. Production at [the verified address](https://cartilla-de-gretel-psi.vercel.app) remained on main `cc792b8116eaf790aea849e8b7f25b0ced28a0fb`, deployment `dpl_24SHV3dqL75XqsyHZG3W3Q2wX66p`. Git publishing is enabled on main and disabled on the trial. The separate cartilla-de-gretel.vercel.app address returned a different bundle. Its owner and revision remain unconfirmed.

### 2026-12-30 · Workbook page 63 writing model · Unpublished

On the original page 63 scan, the `rr` example sits inside the top ruled writing area; the trial placed it outside, to the left of the paper. The existing printed model is now positioned within the first writing paper. Its original layout slot is retained, so the canvas dimensions and placement, four activity IDs, controls, storage keys and page 55 remain unchanged. The model does not intercept drawing; ink appears above it. This corrects one placement on one page, not the much larger two-band discrepancy: four separate areas and their tools still do not reproduce two continuous full-width bands.

On simulated 390 × 844 and 1366 × 768, Chromium checked the model's placement and canvas hit target, generated two independent saved drawings using the old layout, restored both ink snapshots and completion without changing their storage values, checked unchanged paper width, and added ink over the model before reloading. The phone-size run dispatched touch events; these are not physical-device tests. The original layout failed the new position assertion. An earlier baseline attempt was blocked by an occupied local port; the isolated retry established the actual regression. Six existing Chromium checks covered handwriting guides, Digital Focus, writing guidance and independent ink across the relevant pages, including the page 55 exception; one existing guided-tracing/reset check also passed. Sixty-six focused unit tests, typecheck, 96 policy tests plus policy scan, changed-test lint and a local Vite build passed. This does not verify screen readers, physical devices, complete source fidelity or visual approval. The application change is [cf0c2d12](https://github.com/ejnburrows-rgb/cartilla-de-gretel/commit/cf0c2d129808990977ed53563a5cc3cd304f56aa).

### 2026-12-30 · Workbook writing-band focus · Unpublished

In Digital Focus, the four existing writing activities previously counted as four separate navigation steps even though the source uses two printed bands. On 21 handwriting pages the two activities associated with each printed band now highlight together and form one focus step; working on either member returns focus to its pair. The separately approved page 55 keeps its previous focus behavior. The four original activity IDs, tracing and freehand controls, completion and saved-ink keys remain unchanged. This is a navigation change only: the writing surfaces, duplicated guided models and toolbars remain separate, and the two continuous full-width source bands are **not yet reproduced**.

At simulated 390 × 844 and 1366 × 768, two local Chromium tests visited all 22 handwriting pages, checked the paired steps on the 21 applicable pages and page 55's unchanged four steps, and checked focus following on pages 6 and 63. The existing Full Page/Digital Focus tests and independent freehand ink and completion save/reload test also passed. Sixty-six focused navigation, handwriting and guidance unit tests, typecheck, 96 policy tests plus the policy scan and a local Vite build passed. Changed-file lint passed with formatting excluded and two existing warnings in GretelActivity. These checks do not establish screen-reader, physical-device or source-identical visual approval. The tested application change is [9fff95d9](https://github.com/ejnburrows-rgb/cartilla-de-gretel/commit/9fff95d930e129609f11914610af96b3b555f8f3).

### 2026-12-30 · Flip Chart sheet 12 source crop · Unpublished

Compared sheet 12 (printed page 10) directly with its registered HD source. The existing scene asset clips the top of the red balloon and the end of the printed “Pppp...” sound, and includes a small fragment from the neighboring illustration below the nest. A page-scoped overlay restores the missing top and sound from the existing source scan, while a slightly tighter scene clip removes the stray fragment. The scene master, picture controls, page numbering and other sheets remain unchanged. This is a targeted correction, not full source-fidelity approval.

Four local Chromium checks passed at simulated 390 × 844 and 1366 × 900: sheet 12 checks the rendered red balloon top, end of the printed sound and absence of the black fragment by screenshot pixels, confirms the source image decodes, retains its five picture buttons and checks that adjacent sheet 11 has no overlay. Existing sheet 33 source-moon checks also passed at both sizes. Eighteen focused Flip Chart unit tests, typecheck, policy checks and a local `vite build` with simulated service settings passed; the changed test lint passed with the formatting rule disabled because the existing file has pre-existing formatting violations. The first test run used an incorrect expected decoded source width of 1444; the actual 2550-pixel width was checked and the rerun passed. These checks use reduced motion; animation, audio, physical devices and full visual acceptance remain untested.

### 2026-12-30 · Flip Chart sheet 33 bat crop · Unpublished

The source bat on sheet 33 was clipped at its tip and lower end because the measured content bounds excluded parts of the existing picture. Corrected only that picture’s bounds and matched placement against the original scan; the original artwork, text, interaction, neighboring images and previously restored moon remain unchanged. The measurement script now preserves the thin ends when regenerating this picture’s bounds.

A regression failed against the old bounds and passed after the correction. Two local Chromium checks at 390 × 844 and 1366 × 900 verified the rendered clip includes the complete picture, the restored moon still appears and sheet 32 remains unaffected; screenshots were inspected locally. Sixty-one focused Flip Chart unit tests, typecheck, changed-test lint (formatting rule excluded), and `vite build` passed. The bounds generator reproduced this picture’s correction; its full output also differed on 75 other entries in this checkout, so those unrelated regenerated changes were not retained. One browser run first failed because its new test locator was incorrectly scoped; the corrected locator passed at both sizes. These checks do not establish physical-device behavior, full source fidelity or visual approval. The Workbook’s four separate handwriting activities still do not reproduce the original two continuous writing bands.

After reconciling this bat correction onto `88f9dd08`, four isolated Chromium checks passed for sheets 12 and 33 at 390 × 844 and 1366 × 900. They rechecked the sheet 12 balloon, printed sound, five picture controls and sheet 11; sheet 33’s moon, full bat clip and sheet 32 also passed. The combined candidate passed 61 focused Flip Chart unit tests, typecheck, 96 policy tests plus the policy scan, changed-test lint (formatting rule excluded) and local `vite build` with simulated service settings. The two screenshots were inspected locally. This is unpublished and is not a full release build, physical-device test, audio/motion verification or visual approval.

### 2026-12-30 · Writing help · Unpublished

The writing-line help previously told pupils to follow points in order even on freehand canvases without point sequences. It now asks them to observe and write the example letter, which applies to both guided and freehand work. No tracing, canvas, completion or stored-work behavior changed.

A local Chromium test dispatched a guidance cue to both the page-6 guided O and freehand o and verified the correct activity-specific response; the independent freehand save/reload test also passed. Seventy-five focused guidance, handwriting and drawing unit tests and typecheck passed. Changed-file lint had no errors and two existing warnings in `GretelActivity`. This verifies the guidance event, not spoken audio or physical-device accessibility.

### 2026-12-30 · Writing completion feedback · Unpublished

Freehand handwriting no longer calls the pupil's writing a drawing. Its completion message is the ungraded “¡Terminaste de escribir!” and its edit action is “Seguir escribiendo”; actual drawing activities retain their existing wording. Completion rules and stored state did not change.

Two local Chromium checks passed: page 6 independently saved ink in both writing areas, restored completion and ink after reload, then reopened the completed writing without losing either canvas; the drawing activity retained its original completion message and restored its drawing. Sixty-eight focused drawing/handwriting unit tests and typecheck passed. Changed-file lint had no errors and one existing hook-dependency warning. An intermediate browser run loaded the prior expected wording while the application text was being revised; the isolated rerun with the final text passed.

### 2026-12-30 · Freehand model alignment · Unpublished

The visible freehand models were incorrectly aligned with the bottom of the whole activity, beside the toolbar instead of the ruled writing paper. The existing model now sits alongside the paper at its lower edge; consonant models use dark text while vowel models retain teal. The existing canvases, activity keys, hints, controls and saved-work format remain in place. Page 55 retains its separately approved presentation. This fixes one discrepancy, not the larger source mismatch: the source's two continuous full-width handwriting bands are still four separate digital activities with toolbars, and guided models still differ from print.

The [page-view suite](../tests/e2e/workbook-page-view.spec.ts) passed 16 local Chromium checks; after the final equivalent CSS selector change, three targeted checks passed again. At simulated 390 × 844 and 1366 × 768 those checks visit all 22 handwriting pages, test the aligned models on the applicable pages, their colors and paper widths, and preserve the page 55 exception. A phone test drew independently on both page-6 freehand canvases and checked ink, completion and editable state after reload. Typecheck and 166 focused source/handwriting tests passed; changed-file lint had no errors and one existing hook-dependency warning in `DibujaHost`. An initial browser assertion expected the wrong existing vowel-teal RGB value; it was corrected to the computed source palette and the suite passed. This is not physical-device verification or full source-fidelity approval.

### 2026-12-30 · Handwriting practice guides · Unpublished

The freehand practice canvases on 21 handwriting pages now have white paper with dark top and bottom rules and a dashed teal midpoint, closer to the original handwriting bands. Their existing canvases, toolbars, activity IDs, saved ink and completion remain in place. Freehand repetitions no longer show an extra large printed model; for example, page 63 shows one large `rr` model rather than four. Drawing prompts on consonant handwriting pages now emphasize the printed target in teal, including `rr`; page 55 retains its separately approved Lesson 16 presentation. These are partial changes: the separate practice areas and their tools still do not reproduce two continuous full-width source bands, guided repetitions still have their own tracing models, and model placement differs from print.

The [page-view browser suite](../tests/e2e/workbook-page-view.spec.ts) passed 16 tests in local Chromium after the correction, including checks of all 22 available handwriting pages at simulated 390 × 844 and 1366 × 768. A phone test drew independently in both page-6 lowercase canvases and verified actual ink and the first canvas's completion after reload. The five existing recovery tests, including guided M trace and reset, passed on the preceding run; typecheck, changed-file lint and 165 focused handwriting, vowel and source-content unit tests passed on the final changes. An intermediate run found that the new prompt logic emphasized only one of two printed `Oo` targets on page 5 at both viewports. The logic was corrected and the full page-view suite reran successfully. These are simulations, not physical-device or full source-fidelity approval.

### 2026-12-30 · Reading-page header colors · Unpublished

The printed reading headers use dark lettering in a pale teal halo and two teal-outlined syllable strips, the first pale and the second darker. Seventeen Workbook reading pages now use that source-like treatment instead of dark green lettering and solid green strips. The small sight-word frames on pages 21 and 25 are now pale and square-cornered, approximately 21% of the content width as in the source rather than shrinking to the word. Page 57 keeps its separately approved Lesson 16 appearance. The original scans and text were not changed; this is a visual approximation, not a claim of identical typography or page layout.

The [existing page-view suite](../tests/e2e/workbook-page-view.spec.ts) passed all 14 local Chromium tests. Its phone (390 × 844) and desktop (1366 × 768) checks visited all 18 reading pages, tested the 17 restyled headers and small frames, and captured pages 21, 29, 57, 69 and 85. Existing checks also covered frame and passage text, vowel instructions, handwriting frames and drawing restoration. Typecheck and changed-test lint passed. A subsequent two-viewport rerun checked the resized small frames and all reading-page headers, text and frames without overflow. These are simulated sizes, not physical-device or full source-fidelity approval.

### 2026-12-30 · Printed reading-passage emphasis · Unpublished

Compared the original passages on pages 21, 25, 29, 33, 37, 41, 45, 49, 53, 61 and 73. The specific bold sight words on ten of those pages are restored without altering their spelling, capitalization, punctuation or surrounding text. Page 41 intentionally stays unbolded: although its frame says “también,” the source passage does not emphasize it. Word matching respects complete Unicode words, so, for example, “es” is not emphasized inside “Ese.” Other reading pages have no added emphasis.

Two Chromium checks at simulated 390 × 844 and 1366 × 768 covered all 18 reading pages, comparing every rendered passage line to the existing content data and checking the exact emphasized words, frame layout, text styling and vocabulary fit. Ninety-eight existing source-content unit tests, typecheck and changed-file lint passed. The earlier note below that passage emphasis was missing describes the state before this correction. This does not certify all source typography or physical-device behavior.

### 2026-12-30 · Reading-page text alignment · Unpublished

The source reading pages use left-aligned vocabulary columns and regular dark text rather than centered bold green words. The Workbook now applies that treatment to 17 reading pages, preserving the separately approved Lesson 16 page 57 appearance. Passage text is also dark and regular. Content, line order and interactive state are unchanged. Source-specific bold emphasis within passages and other design differences are not yet reproduced.

The existing reading-page checks passed at simulated 390 × 844 and 1366 × 768 after this change: all 18 frame arrangements remain present, and all 17 restyled pages were checked for color, alignment and vocabulary overflow. Typecheck and changed-test lint passed. These are local Chromium simulations, not physical-device tests or source-identical certification.

### 2026-12-30 · Reading-page link frames · Unpublished

Compared the link-word area on all 18 printed reading pages. Pages 21 and 25 retain their small individual boxes. Pages 29–89 now show the original long shared frame rather than separate pills; the seven source frames with no words are restored as empty decorative frames and hidden from assistive technology. The existing words, story text and lesson sequence are unchanged.

Two local Chromium checks visited all 18 pages at simulated 390 × 844 and 1366 × 768, verified the displayed words and frame geometry, and captured pages 29, 57 and 69. Ninety-eight existing source-content unit tests, typecheck and changed-file lint passed. An initial browser assertion expected an exact one-pixel border, but page scaling yielded a fractional computed width; the zoom-aware rerun passed. These checks cover the frames, not all reading-page typography, physical devices or full source fidelity.

### 2026-12-30 · Handwriting drawing frames and source notes · Unpublished

Compared the drawing areas on all 22 available handwriting pages with their original source scans. The two instructions are now left-aligned; on 21 pages the drawing surface is a plain white, square-cornered teal frame rather than a ruled rounded card. Page 55 retains its separately approved cream/glow styling. These changes do not remove or rearrange writing activities, controls, IDs, grading, saved drawings or completion. In particular, the current four interactive writing regions and toolbars still do **not** reproduce the original two full-width handwriting lines.

A local Chromium check visited all 22 pages at 1366 × 768 and checked both prompt alignments, the 21 source-like frames and the page 55 exception. A second check at 390 × 844 drew on page 6, completed it, reloaded and verified both the completion state and actual nontransparent canvas pixels. Eight archetype unit tests, typecheck and changed-file lint passed. The [archetype metadata](../src/data/workbook-archetypes.ts) also described the vowel order on pages 4–15 incorrectly; its notes now follow the printed order O, A, E, I, U without changing exercise data. See [the existing page-view checks](../tests/e2e/workbook-page-view.spec.ts). Simulated viewports do not replace physical touch or full source-fidelity review.

### 2026-12-30 · Vowel instruction fidelity · Unpublished

Compared original Workbook pages [4–18](../public/cartilla/art/source/workbook/page-004.jpg) directly with their rendered vowel activities, including the drawing prompt on handwriting pages 6, 9, 12, 15 and 18. These pages now use a dark bold instruction heading on its own line, regular dark instruction text and teal emphasis only on the vowel targets shown in the scans. A target pair stays together on line wrap. This does not alter the source images, activity IDs, answer keys, saved work or stroke templates; the separately approved Lesson 16 garden text is not replaced. The print source and interactive presentation still differ substantially: in particular, handwriting pages retain separate digital tracing and drawing controls rather than the source's two full-width writing lines.

The [Workbook page-view browser suite](../tests/e2e/workbook-page-view.spec.ts) passed 10 checks in local Chromium. Two of those verify all 15 instruction pages at simulated 390 × 844 and 1366 × 768, including the target text and computed styling, and save screenshots of pages 6, 7 and 17 after visible images decode. The existing syllable-layout, source-eyes, focus-mode and saved-answer checks also passed. Eighty focused vowel, handwriting and completion-gate unit tests, typecheck and changed-file lint passed. An earlier two-worker run under concurrent typechecking timed out waiting for pages 12 and 64; both pages were visible by its later error snapshot. The isolated one-worker rerun passed, but this does not establish a cause or certify performance, physical devices, every interaction, or source-identical pages.

### 2026-12-30 · Workbook and Flip Chart source review · Unpublished

The 88 available Workbook pages were rendered in local Chromium and compared in coarse side-by-side contact sheets with their original scans. The 60 classroom Flip Chart sheets (PDF sheets 3–62) were also rendered and compared in the same way with the HD source images. The Workbook captures reported no navigation/capture failures or broken images. A subsequent 88-page local Chromium pass additionally collected page errors and reported none, with no capture failures or broken images. The Flip Chart captures reported no broken visible images or page errors. This is a broad visual pass, not a word-by-word audit, interaction coverage for every exercise, physical-device verification or source-identical approval. Pages 86–87 do not exist in the source sequence; sheets 1–2 are front matter and are not included in these 60 classroom sheets.

Verified corrections: Workbook page 2 now displays the five lowercase vowels as printed. Pages 4, 5 and 7 display the source pairs of eyes using scoped crops of their existing source scans; page 7's accessible name is plural, while its existing incorrect-answer status is unchanged. The source and approved single-eye master remain untouched. The teal labels, regular dark words and two-row guides previously corrected on pages 68 and 88 now apply to all 18 source syllable pages; page 68 retains its three-row guides. Existing saved-answer indices remain unchanged. [Page-view browser tests](../tests/e2e/workbook-page-view.spec.ts) passed all eight checks, including computed styling on all 18 syllable pages, page 2 vowels, page 4/5/7 targets, page 68/88 row geometry at simulated phone and desktop sizes, and saved Zila. [Recovery checks](../tests/e2e/recovery-activities.spec.ts) passed five local Chromium tests, including real freehand M tracing and reset; the previous point-tapping check was obsolete after the documented freehand-only decision. Typecheck and 31 focused Workbook interaction tests passed.

The coarse comparisons expose further source differences: Workbook handwriting/practice layout and other typography and framing are not yet identical. Flip Chart sheet 33’s existing scene crop clipped the moon; the sheet now overlays the moon from its already registered HD source, leaving the scene master and its interactions intact. Two Chromium checks passed at simulated 390 × 844 and 1366 × 900, with the source image decoded and neighboring sheet 32 unaffected. Thirty-seven focused Flip Chart unit tests, typecheck and changed-test lint passed. Flip Chart sheet 6 intentionally retains the owner-corrected “La niña distraída” rather than reverting that approved name to the historical source. No changes to masters, backend, games, main, or publication are implied by this local review.

### 2026-12-30 · Workbook source-page corrections · Unpublished

Compared [page 68](../public/cartilla/art/source/workbook/page-068.jpg) and [page 88](../public/cartilla/art/source/workbook/page-088.jpg) directly with the running Workbook. Page 68's ga/go/gu exercises now retain the three printed rows of two words. Page 88's zi exercise now places zig-zag and Zimba above Zila and Zita, aligned with the other three-column groups. Both pages now use teal syllable labels, regular dark word text and the printed number of row guides rather than a vertical divider. The original source images, word ordering, answer indices and learner data were not changed.

The existing [page-view browser test](../tests/e2e/workbook-page-view.spec.ts) passed all five checks in isolated Chromium, including source-row positions at 390 × 844 and 1366 × 768 and restoration of Zila from its existing saved index. The two existing syllable-interaction unit suites passed 17 tests; typecheck passed; changed-file lint had no errors and one existing Fast Refresh warning. These are local simulated viewports, not physical-device tests. The exercise rows, typography and guides are closer to the source, not identical: page framing, instruction text, on-screen status and other content still differ, and the remaining Workbook and Flip Chart pages need source comparison.

### 2026-12-30 · Workbook sequence and Flip Chart checks · Unpublished

The existing [conversion status](../src/data/conversion-status.json) and its [generator](../scripts/build-conversion-status.mjs) incorrectly described nonexistent pages 86–87 as rendered content, including inferred exercises and a request for a rescan. Their records now say “Not rendered,” expose no inferred exercises or legacy scan, and preserve the permanent 85→88 exception. Historical layout data was not deleted. The focused status test failed on the old data and passed after correction; regenerating the status retains both corrected records and notes.

Repaired an existing [Workbook regression](../tests/e2e/workbook-final-regression.spec.ts) that visited nonexistent lesson 30 and could pass without checking a page. In local Chromium it now checks page 85 → 88, reload persistence and 88 → 85. The existing Workbook Full Page/Digital Focus and Flip Chart preflights also passed: five browser checks total, including top-bound forward/back and reduced-motion turns at simulated phone, tablet, laptop and projector sizes. The repaired sequence test passed once and on three consecutive repeats; one intervening development-server run returned to page 85 after starting a turn while files were being regenerated. Its cause is not established. An unchanged local `vite build` then passed, and the existing [page-gap proof](../scripts/proofs/check-page-gap.mjs), run against that build with screenshots rather than video, passed 16 page/view checkpoints and reported no page errors: 85 → 88 → 89 → 90 → 89 → 88 → 85, then reload, at 390 × 900 and 1366 × 900. This does not establish the cause of the earlier failure or prove it cannot recur. Thirty-six focused Workbook/Flip Chart unit checks, typecheck and changed-file lint passed. These are local simulations, not physical-device testing or visual approval; no artwork or source pages were replaced.

### 2026-12-30 · Print readiness follow-up · Unpublished

Starting from `fdec6e39`, the full-workbook print view rendered 90 sheets, including two source-blocked placeholders. The print view now excludes nonexistent pages 86–87, explains their omission, and prints the 88 available pages in order (85 → 88). Lessons 23 and 24 each print their three available pages. No source content was invented.

Local Chromium verification: [teacher print/report preflight](../tests/e2e/teacher-print-report-preflight.spec.ts) passed 5 tests. The full print PDF contained 88 pages; lesson 23 and 24 ordering and layout were checked at 390 × 844 and 1366 × 768. Simulated image-load failure disabled printing; reload after restoring the images enabled it. Two existing print regressions passed, including a three-page Lesson 2 PDF. The focused workbook coverage suite passed 10 tests; typecheck, changed-file lint, `verify:policy`, and `vite build` passed. Browser tests used isolated demo data and a local development server; this is not physical printing, physical-device testing, a full release build, independent review, or a publication.

### 2026-12-30 · Simulated classroom session · Unpublished

The [existing local CRM demo test](../tests/e2e/crm-local-demo.spec.ts) now covers one complete teacher-to-student session: a teacher creates a synthetic class of two, assigns Lesson 1, and opens the demo student. Opening alone records no lesson-completion credit. The student completes all three pages and final review; the teacher dashboard shows one of two completed after reload, while the second student receives no credit. The isolated Chromium run passed with no backend requests. This verifies the browser-local demo only, not real sign-in, classroom synchronization, physical devices or student data.

### 2026-12-30 · Foldable viewport and source spot-check · Unpublished

The [classroom readiness test](../tests/e2e/classroom-readiness.spec.ts) now includes closed (344 × 882) and open (690 × 829) foldable-sized viewports and waits for all 16 page-4 illustrations to decode before capturing screenshots. Both Chromium checks passed locally, covering the student page, teacher guide, progress and report, and the flipchart presenter. Typecheck, changed-test lint, and 15 focused workbook/image unit tests also passed. These are simulated viewport sizes, not physical foldable, touch, sound, or print testing.

On [source page 4](../public/cartilla/art/source/workbook/page-004.jpg), the instruction and 16 picture positions correspond to the candidate. At that earlier check the source showed a pair of eyes in the last cell while the [ojos image](../public/cartilla/art/faithful/leccion-1/ojos.webp) shows one. Page 5 had the same source/candidate difference; the later source-crop correction above addresses both and page 7. The [canonical mapping](artwork-reconciliation/mapping/MASTER-MAPPING.csv) records that the existing faithful pair is rotated relative to the source; no replacement or new approval is implied. Full visual review remains open.

Coverage counts are structural, not visual acceptance: the layout data has 109 instruction regions and 333 other non-chrome regions, including 36 syllable-bubble regions; 333 is not a verified count of standalone exercises. The canonical mapping contains 330 rows, and the flipchart data has 62 sheet records. The cited 93 scenic backgrounds are the historical additions to 55 earlier files, not the total: the existing [delivery evidence](proofs/final-backgrounds/README.md) describes 148 original PNGs. Pages 86–87 remain a permanent exception, not a rescan request; the active sequence goes from 85 to 88.

### 2026-12-30 · Background source reconciliation · Unpublished

The historical [delivery evidence](proofs/final-backgrounds/README.md) identifies 93 later background files alongside 55 earlier files, for 148 total. On the current candidate, all 148 distinct paths in [the manifest](../src/data/final-backgrounds.json) exist, decode, match their recorded dimensions and match their recorded SHA-256 values: 88 Workbook pages (excluding 86–87) and 60 Flip Chart printed pages (PDF sheets 3–62). This verifies the current manifest against the current files; it does not independently verify each file against the original delivered ZIP or certify visual acceptance.

The current [surface-use rule](../repo.md) keeps Workbook exercises on a clean canvas and the Flip Chart free of default scenic wallpaper. Existing source scenery and instructional foreground remain preserved. A regression check covers all 60 lesson Flip Chart boards. The existing browser preflight assertions now detect the actual `.final-page-background` class; their old selectors could miss it. They also wait for all six illustrations on lesson 7’s first sheet to load and decode before screenshots: earlier screenshots could capture incomplete images while the test passed. The source-printed number on lesson sheets now excludes the two PDF front-matter sheets: for example, internal PDF sheet 9 displays printed page 7. Navigation still uses sheet 9; full-source image sheets keep their embedded numbers. No artwork or wallpaper was changed. Local verification passed 26 focused unit tests and four Chromium tests covering projector, laptop, tablet, phone and two sideways-phone sizes; these are simulated viewports, not physical devices. Typecheck passed. Changed-file lint passed with two existing Fast Refresh warnings; `final-candidate.spec.ts` retains eight pre-existing explicit-any lint errors, so that rule was disabled only for its lint run. The broad final-candidate suite was not rerun.

### 2026-12-30 · Cow source and fence-label check · Unpublished

The existing [Cow fence image](../public/cartilla/art/games/cow/scene-fence.webp) already contains the five labels in the order mo, mu, ma, mi, me; the earlier [phone proof](proofs/cow-game-2026-10-22/phone_start.png) shows empty delivery doors beneath them. The candidate had added a second set of text labels inside those doors. Removed only that duplicate overlay; the original fence, cow art, five accessible slot names, selection and delivery remain unchanged. The repeated-label regression failed before the fix on both viewport sizes and passed afterward.

At 390 × 844 and 1366 × 768, the initial five rendered cow boxes retain the source layer aspect ratio 453:518, and slot accessible names appear in the same order as the source image. The [Cow test](../tests/e2e/review-cow-game.spec.ts) waits for images to decode before capture. Five existing local Chromium checks passed for wrong/retry, all five matches, completion/replay and reset during three active phases; two visual/target checks passed on the final test. The existing taught-order suite passed 38 checks. Typecheck and changed-file lint passed (formatting rule excluded). This is local viewport emulation, not a physical-device, audio, screen-reader or full visual-approval claim. No artwork or audio was replaced.

### Recover

All 279 starting branches are in the inventory. 41 integrated, 5 selected for recovery, 23 incomplete, 26 duplicates, 172 superseded, 9 protected and 3 rejected. The remote stopped listing the #1351 source during review. Its commits are in the trial, leaving 278 remote heads including 40 integrated. No branches were removed by this recovery.

Comparison columns reflect the opening snapshot. The last three columns account for the updated trial before this recovery. We compared merge bases, file contents, history, three-way results, overlapping work and PR review records, then examined ambiguous changes. Integrated includes equivalent behavior. Superseded describes the choice of current implementation, not permission to discard older files. Incomplete includes supplemental tests and optional optimizations. Missing PR or review records confer no approval.

| Area | Observed or recovered | Remaining check |
| --- | --- | --- |
| Cover and Workbook | Cover opens lessons. Full Page and optional Digital Focus retained. Restored canonical scan lookup from #1324. [Desktop](proofs/classroom-readiness/trial-20261230-final-desktop.png) | 88 available pages; 86–87 do not exist and are a permanent exception. |
| Pencil and progress | Answers, writing, lines, wrong-mark erasure and navigation survived the tested transitions. Prior correct E marks survive. Old completion alone cannot skip elote. Recovered resume and storage-failure tests. | Check pencil contact and page turns on physical devices. |
| Students and teachers | Simulated assigned student earned completion and resumed after reload. Restored assignment retry and local calendar due dates. | Confirm a full teacher-to-student session on classroom hardware. |
| Rotafolio | #1351 colors and landscape controls retained. The sheet grew from 158 to 324 CSS pixels high at 844 × 390. [Before](proofs/classroom-readiness/trial-20261230-before-rota.png) · [After](proofs/classroom-readiness/trial-20261230-final-rota.png) | All 60 lesson sheets (3–62) opened with no broken visible images across 24 lessons. Lesson 0 sheets 1–2 decoded separately as source files. Visual approval remains open. |
| Artwork | Recovered two bee motion files and the [sheet 6 elephant](proofs/classroom-readiness/trial-20261230-final-elephant.png) from #1326 against existing stills. No master changes. | Six other motion entries stay on hold for source matching. |
| Gretel recordings | 161 of 200 picture keys match approved files. Chromium reported playback through the end of nido. Elote remained silent. Its [phone notice](proofs/classroom-readiness/trial-20261230-final-feedback.png) clears after three seconds and leaves controls usable. | 39 unmatched keys include scene identifiers, ojo and elote. Reconcile with approved originals and listen separately. |
| Games | Cow movement, retry, completion and replay, Chano completion, Mariposas rounds, Speed Reader and simulated Piano tested. Piano retries after interrupted input without losing confirmed keys. | Verify physical microphone and sound, Cow on classroom hardware, and the remaining game visuals. No game art changed. |
| Tutor | Preserved [#1073](https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1073) separately under the Tutor hold. No classroom Tutor enabled. | Resolve Lesson 1 playable counts against recordings before evaluating avatar, board and remaining lessons. |

### Verify

The [tested application](https://github.com/ejnburrows-rgb/cartilla-de-gretel/commit/cc03de73b0ac38bc7826a6ff879b8d460c051a19) passed the local production-mode build and TypeScript checks. The follow-up [Cow suite](../tests/e2e/review-cow-game.spec.ts) passed all five tests. Phone and desktop runs each covered a wrong attempt, five correct matches, completion and replay. Three reset checks covered active movement, error feedback and a correct return. Two focused unit runs passed 160 and 99 checks. The assembled Chromium run passed 59 checks. After subsequent feedback and saved-progress fixes, 16 targeted checks passed, including both phone and laptop E pages. These runs overlap. The assigned-student flow used a separate simulated backend. Changed-file lint with the formatting rule excluded reported nine warnings and zero errors. Screenshots show local layouts. No physical device, independent review, production acceptance or performance benchmark is implied.

### Finish

Resolve the second address and confirm the release safeguard independently. Check the physical classroom flows and remaining recordings before a release decision. No changes to main, automatic publication settings, Supabase, frozen work or Mariposas assets.

---

## Earlier history

> Historical snapshot from November 2026. See [OWNER-STATUS.md](../OWNER-STATUS.md) for the current classroom review.

**Repository:** `https://github.com/ejnburrows-rgb/cartilla-de-gretel`  
**Authoritative Execution Issue:** [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877)  
**Official Pencil Cursor Spec:** [PENCIL-CURSOR-SPEC.md](../PENCIL-CURSOR-SPEC.md) (Approved 2026-11-18, locked 2026-11-21)  
**Production URL (Live):** [https://cartilla-de-gretel-psi.vercel.app](https://cartilla-de-gretel-psi.vercel.app)  
**Production Alias:** [https://cartilla-de-gretel-ejn.vercel.app](https://cartilla-de-gretel-ejn.vercel.app)  
**Last Checked Date:** 2026-11-21  
**Canonical Main Branch:** `main` (`3c559eea` — PRs `#1316`, `#1317`, `#1318`, `#1319`)  
**Live Vercel Production:** `dpl_2mPdaWjZvBsypz61U6KCk5gej8Uh` (`READY`, `main` `3c559eea`, all 244/244 Vitest test files passed; `vercel.json` keeps `git.deploymentEnabled: false`).  
**Ledger Note:** `docs/COMPLETION_LEDGER.csv` does not exist on `main`; this document and `public/review/owner-decisions-locked-b.json` are the active status records.

---

## 1. Complete Repository & Release Map

```mermaid
flowchart TD
    SPEC["OFFICIAL SOURCE OF TRUTH (Locked in AGENTS.md §8a + verify:policy)<br/>Cursor: Nov 1 @image1 photo + seamless edge barrel (zero gap)<br/>Eraser: Macro rotated pink eraser + silver ferrule + same photo barrel (zero gap)<br/>Page 7: Full 16-picture 4x4 page (no 8+8 split)"]
    FC["TEACHER FLIP CHART — OWNER DECISION 'A FOR ALL'<br/>Candidate A (2000ms 5-stop top-spiral) Locked Default<br/>Review-only Candidate B via ?flip=b&sheets=4,5,6,7"]
    LIVE["main (3c559eea) = Live Vercel Production (READY)<br/>Verified live on Desktop 1366x768 & Phone 390x844"]

    SPEC --> LIVE
    FC --> LIVE
```

---

## 2. Official Pencil, Eraser & Layout Standard (Permanent Lock — Never Revert)

- **Cursor / Writing Pencil (`74ccee59` / `9b379ad2`):** Exact owner-selected photographic sharpened wooden pencil (`public/cartilla/images/ui/owner-pencil-tip.svg` + `OwnerPhotoPencilSvg.tsx`, `600×497`, transparent background, sharp graphite point at exact `(0, 0)` hotspot) with seamless photographic yellow barrel (`op-barrel-pat`, `overflow="visible"`) extending continuously past all Desktop (`1366×768`), Phone (`390×844`), and Projector (`1920×1080`) edges — zero gap.
- **Rotated Macro Eraser End (`OwnerPhotoEraserSvg`):** Same zoomed-in `600×497` macro close-up scale (`252×209` desktop / `168×139` mobile) and `45°` down-right orientation rotated onto **just the pink rubber eraser dome + brushed silver metallic ferrule** at exact `(0, 0)` hotspot, joined seamlessly to the same photographic yellow hexagonal barrel (`OWNER_PENCIL_BARREL_TILE_DATA_URI`, `overflow="visible"`) extending off the page/viewport edges with zero gap during wrong-answer rubbing (`3.5 s`, `12` pink crumbs) and manual canvas erasing. Small/skinny full pencils, `owner-eraser.svg`, `pencil-cursor.svg`, `HdSchoolEraser.tsx`, and `PinkEraserBlock` are permanently deleted and blocked by `pnpm verify:policy`.
- **Full Workbook Page 7:** All 16 pictures (4×4 grid) render together on one page with zero `8+8` split buttons (`pnpm verify:policy` enforces this).
- **Locked Option A Styles (Lessons 1–24):** Workbook `curl=a` corner lift (no specular highlight) and Teacher Flip Chart Candidate A (`2000 ms` top-bound spiral flip) are the sole production defaults.

---

## 3. Seven Product Areas Status

1. **Book Cover & Opening:** `DONE and live` (Verified on production `3c559eea`).
2. **Student Workbook (90 pages, Lessons 1–24):** `DONE and live` (Live on `3c559eea`: full 16-picture Page 7, locked `@image1` photo writing pencil + macro rotated pink eraser, Option A `curl=a` default, Desktop/Tablet/Mobile/Projector layout clearance, `page-turn-soft.mp3` + mute stop + rapid-tap audio fix; pages `86–87` remain permanently `SOURCE_BLOCKED`).
3. **Teacher Flip Chart (62 HD sheets):** `DONE and live` (Live on `3c559eea`: Candidate A `2000 ms` 5-stop top-spiral turn locked as production default; review-only Candidate B via `?flip=b&sheets=4,5,6,7` with per-sheet lesson labels).
4. **Artwork & Motion:** `WAITING` (90-page `/revision#art` circled audit showing replacement candidates alongside current art is `DONE and live`; waiting on owner's Nov 19 Windows PC artwork folder + rebuilding 3 stale `*-alive.svg` animations: `wb-p1/abeja`, `p006-elefante`, `vocal-a/abeja`; 3 Page 16 crops `pez`/`traje`/`arco` pending layout wiring).
5. **Gretel Voice & Tutor:** `WAITING` (`AUDIO_POLICY.allowTts: false`; Tutor `#1073` untouched; waiting on 59 human voice clips + 24 lesson narrations + 1 Gretel welcome MP4).
6. **Games & Activities (12 games):** `DONE and live` (11/12 live and working on desktop and phone; `Mariposas` untouched; `completar-palabras` stays `WAITING` on owner answer keys).
7. **Website & Publication:** `DONE and live` (`main` `3c559eea` = live Vercel `dpl_2mPdaWjZvBsypz61U6KCk5gej8Uh`, verified live on Desktop `1366×768` and Phone `390×844` with 0 errors and 0 horizontal overflow).

---

## 4. Next Milestones (Authoritative Queue on [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877))

1. **Rebuild 3 Stale Living-Motion Files:** Re-check coordinates and rebuild `wb-p1/abeja.svg`, `p006-elefante.png`, and `vocal-a/abeja.webp` via `scripts/living-motion/` and present on `/revision`.
2. **Integrate Owner Nov 19 PC Artwork Folder & Page 16 Crops (`pez`, `traje`, `arco`):** Place all replacement candidates on `/revision#art` for owner A/B approval before going live.
3. **Incorporate Owner Human Voice & Gretel Welcome Video Drops:** 59 human voice MP3s + 24 lesson narrations + 1 Gretel welcome MP4 loop (zero TTS).
