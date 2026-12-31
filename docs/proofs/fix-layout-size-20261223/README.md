# Phase 3 — Size, Readability & Layout QA (`fix/layout-size`)

Proof pack for Workbook readability, drawing/writing frame proportions, high-frequency word chips, syllable-circle alignment, and multi-viewport layout QA across phone (`390×844`), tablet (`768×1024`), laptop (`1366×768`), and desktop PC (`1920×1080`) on local Vite port `5174`.

## Plain-English Summary of Changes

1. **Larger readable syllables, words, frequent-use pills, and reading sentences (3.1)**
   - Enlarged syllable-circle words relative to their cards (e.g., L21 J p. 76, L7 M p. 20, L14 Ñ p. 48, L23 Y p. 84) and tightened page chrome/padding so landscape pages fit cleanly without shrinking text or clipping bottom page numbers (`Lección` pill & page diamond).
   - Enlarged syllables, vocabulary words, frequent-use pills, and reading sentences across reading-only pages (L15 B p. 53, L21 J p. 77, L22 C p. 81, L9 S p. 29, L16 V p. 57, L19 Q p. 69).
   - Made 3-syllable strips (`ca / co / cu` on L22 C p. 81 and `que / qui / ...` on L19 Q p. 69) use 3 balanced full-width columns instead of leaving 2 empty slots in a 5-column grid.
   - Adjusted per-letter minimum width and tablet `cqw` ceiling (`.native-syllable__word` & `.native-syllable__letter`) so even 10-letter words on L18 rr p. 64 (`arrebatado`, `arrepiente`, `arrullador`) fit inside their cards with **0 overflow** at all 4 viewports.
   - Confirmed syllable circle marks remain aligned over initial, accented, and mid-word syllables after enlarging (`circles/`).

2. **Generous "Haz un dibujo" drawing frame & sentence-writing box (3.2)**
   - Separated `"Haz un dibujo"` (`[data-gretel-activity$="-draw"]`) from compact 1-line `"Escribe"` strips so the drawing box matches the printed book's lower drawing frame (~26–30% of page height on tablet/laptop/PC, `230 px` on phone) instead of a ~`52 px` strip.
   - Allowed drawing toolbars to wrap cleanly so color swatches, eraser, `✓ Listo`, undo, and `Limpiar` stay visible without horizontal clipping or duplicate checkmarks.
   - Enlarged the `"Escribe oraciones"` (`WorkbookWritingResponse`) text area on L21 J p. 78 and all sentence-writing pages while keeping `Lección` and the page-number diamond unclipped inside the viewport.

3. **High-frequency words verified with larger type (3.3)**
   - Confirmed the fixes from **PR #1337 ("Split L15 p.53 high-frequency pills and omit empty L22 p.81 chip")** still render cleanly at the larger type sizes:
     - **L15 B p. 53**: `alto`, `con`, `bueno` render as 3 separate pills (`sightContainer: 1`, `sightWords: ["alto", "con", "bueno"]`) across all 4 viewports.
     - **L22 C p. 81**: no empty sight-word container or chip (`sightContainer: 0`, `sightWords: []`) across all 4 viewports.

4. **Consistent proportions across devices with zero clipping/overflow (3.4)**
   - Verified **15 representative Workbook pages × 4 viewports = 60 captures** (`before/`, `after/`, `extra/`): **0 horizontal overflow**, **0 clipped children**, **0 word-tile wrap overflow**, and **0 bottom-edge page clipping** in `after/` and `extra/`.

## Files Changed

- `src/styles/lesson-fit.css`
- `src/styles/lesson-cutoff-fixes.css`
- `src/styles/native-lesson.css`

*(Untouched: `vercel.json`, original art assets, locked pencil/eraser `PENCIL-CURSOR-SPEC.md`, Option A styles, audio/TTS, the 5 games, PR #1073 ("Gretel Tutor centered call and board writing"), and `cartilla-miro-sync`.)*

## Before vs. After Measurements (Effective Rendered Size = `fontSize × --lc-fit`)

### Primary 10 Pages (`before/metrics.json` vs `after/metrics.json`)

| Area / Page | Phone (`390×844`) | Tablet (`768×1024`) | Laptop (`1366×768`) | Desktop PC (`1920×1080`) |
| --- | --- | --- | --- | --- |
| **Syllable-circle words** (p. 20, 48, 76, 84) | `10.9 → 12.0 px` (`fit 0.73→0.86`) | `21.6 → 23.9 px` (`fit 1→1`) | `23.7 → 29.1 px` (`fit 0.79→0.87`) | `30.0 → 42.0 px` (`fit 1→1`) |
| **Reading syllable strip** (p. 53 / p. 77 & 81) | `11.0 → 18.5 px` | `20.4 → 32.3 px` / `21.8 → 35.1 px` | `16.2 → 25.0 px` / `17.6 → 27.5 px` | `22.1 → 35.7 px` / `23.8 → 38.0 px` |
| **Reading vocab words** (p. 53 / p. 77 & 81) | `13.4–14.0 → 14.0 px` (`fit 0.65→0.97`) | `20.5 → 26.8 px` / `21.9 → 29.1 px` | `16.2 → 23.8 px` / `17.6 → 26.1 px` | `23.7 → 35.7 px` / `25.5 → 38.0 px` |
| **High-freq pills** (p. 53: `alto`, `con`, `bueno`) | `14.0 → 18.5 px` (3 pills) | `16.8 → 32.3 px` (3 pills) | `20.7 → 25.0 px` (3 pills) | `24.0 → 37.6 px` (3 pills) |
| **Reading sentences** (p. 53 / p. 77 & 81) | `14.3–15.0 → 16.4 px` | `21.8 → 27.5 px` / `23.3 → 29.9 px` | `17.2 → 21.3 px` / `18.7 → 23.5 px` | `25.3 → 32.0 px` / `27.2 → 34.0 px` |
| **L22 C p. 81 strip & empty chip** | `5→3 cols`, `0` empty chips | `5→3 cols`, `0` empty chips | `5→3 cols`, `0` empty chips | `5→3 cols`, `0` empty chips |
| **"Haz un dibujo" box** (p. 51, p. 55) | `49 → 230 px` (**4.7×**) | `61 (7%) → 246–249 px (28%)` (**4.0×**) | `52 (7%) → 179–181 px (26%)` (**3.5×**) | `74 (7%) → 303 px (30%)` (**4.1×**) |
| **Sentence-writing box** (p. 78) | `66 (10%) → 111 px (17%)` | `248 (28%) → 305 px (35%)` | `123 (17%, clipped) → 155 px (22%)` | `329 (31%) → 359 px (36%)` |
| **Overflow / Clipping / Wrap issues (40/40)** | `0 / 0 / 0` | `0 / 0 / 0` | `0 / 0 / 0` | `0 / 0 / 0` |

### Extra QA Pass (`extra/extra-metrics.json`)

- **5 additional stress-test pages** across all 4 viewports (20 captures): p. 29 (L9 S reading + 7 sight words), p. 57 (L16 V reading), p. 64 (L18 rr 10-letter syllable-circle words), p. 69 (L19 Q 3-syllable reading), and p. 90 (L24 Z final page).
- Result: **20/20** have `hOverflow: false`, `bodyOverflowX: false`, `clipped: 0`, `wrapOv: 0`.
- Also captured `extra/p51-draw-scrolled-390x844.png` showing the enlarged drawing box + full wrapped toolbar on phone.

### Syllable-Circle Alignment (`circles/circles.json`)

All **16/16** interactive click-to-circle checks settled cleanly (`ariaPressed: "true"`, `hasMark: true`) on both `390×844` phone and `1366×768` laptop, covering initial, final, accented, and mid-word syllables:

- `p20` (`ma` in `mami` — initial)
- `p48` (`ña` in `maña` — final + `ñ`)
- `p76` (`ja` in `jabón` — initial + accented word, plus full-page `p76-jabon-page-*.png` showing the locked photographic pencil)
- `p76` (`ja` in `jamás` — initial + accented word)
- `p76` (`je` in `ajeno` — **mid-word**)
- `p76` (`ji` in `ají` — **final accented `í`**)
- `p76` (`ji` in `ajillo` — **mid-word**)
- `p84` (`ya` in `yate` — initial)

## Local Verification Commands (GitHub Actions is billing-locked — all checks ran locally)

- `pnpm typecheck`: **PASS** (0 errors)
- Affected Vitest suites (**11 files, 172 tests — ALL PASS**):
  - `src/lib/__tests__/native-workbook-coverage.test.tsx` (7)
  - `src/components/StudentBook/__tests__/NativeLessonViewer.turn.test.tsx` (11)
  - `src/components/StudentBook/__tests__/ContractPencilCursor.test.tsx` (11)
  - `src/data/__tests__/workbook-archetypes.test.ts` (7)
  - `src/lib/__tests__/book-faithful.test.ts` (2)
  - `src/routes/cartilla/__tests__/cuaderno-native-book.test.tsx` (4)
  - `src/lib/__tests__/pencil-contract.test.ts` (5)
  - `src/lib/__tests__/book-fidelity-lessons-01-07.test.ts` (25)
  - `src/lib/__tests__/book-fidelity-lessons-08-24.test.ts` (73)
  - `src/components/StudentBook/__tests__/CurlPageViewer.contract.test.ts` (15)
  - `src/lib/__tests__/page-completion-gate.test.tsx` (12)
- `node scripts/check-merge-policy.mjs --docs`: **`lockedVisualAuthority: true`**, only the 1 pre-existing `vercel.json` error (`automatic Git deployment must remain explicitly disabled`).

## Proof Directory Contents

- `before/` — 40 before screenshots + `metrics.json` (main baseline prior to `690b2af`)
- `after/` — 40 after screenshots + `metrics.json` (10 pages × 4 viewports)
- `circles/` — 18 screenshots + `circles.json` (8 words × 2 viewports + 2 full-page p76 views)
- `extra/` — 11 screenshots + `extra-metrics.json` (5 stress pages + scrolled p51 draw box)
- `capture.mjs`, `verify-circles.mjs`, `qa-extra.mjs` — reproducible Playwright verification scripts
