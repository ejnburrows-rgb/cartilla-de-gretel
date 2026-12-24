# Independent Verification — Draft PR #1347 (`fix/layout-size`)

- **Verified head SHA:** `34053586c9e5f84e72d9dd5c29390e01b85a4a13`
- **Base (`origin/main`):** `cc792b8116eaf790aea849e8b7f25b0ced28a0fb`
- **Verifier:** `w6-1347` (independent, never the builder)
- **Dev server:** local Vite on `127.0.0.1:5179` (GitHub Actions billing-locked; all checks run locally)
- **Date:** `2026-12-24`
- **Overall verdict:** **MATCHED (WORKS)**

## 1. Scope & Hard Laws Check

- `git diff --name-only origin/main...HEAD` changes **only**:
  - `src/styles/lesson-cutoff-fixes.css`
  - `src/styles/lesson-fit.css`
  - `src/styles/native-lesson.css`
  - `docs/proofs/fix-layout-size-20261223/*`
- **0 forbidden files touched:** `vercel.json`, the 5 games, Tutor PR #1073, `cartilla-miro-sync`, `PENCIL-CURSOR-SPEC.md`, `OwnerPhotoPencilSvg.tsx`, and locked Option A styles are untouched.
- Result: **MATCHED**

## 2. Local Commands

| Check | Result |
| --- | --- |
| `pnpm typecheck` (`tsc --noEmit`) | **PASS** (0 errors) |
| `pencil-contract.test.ts` & `owner-approved-pencil-only.test.ts` | **PASS** (2 files, 10/10 tests) |
| Affected Vitest suites (`native-workbook-coverage`, `NativeLessonViewer.turn`, `ContractPencilCursor`, `workbook-archetypes`, `book-faithful`, `cuaderno-native-book`, `book-fidelity-lessons-01-07`, `book-fidelity-lessons-08-24`, `CurlPageViewer.contract`, `page-completion-gate`) | **PASS** (10 files, 167/167 tests) |
| `node scripts/check-merge-policy.mjs --docs` | **`lockedVisualAuthority: true`**, only the 1 pre-existing `vercel.json` error (`automatic Git deployment must remain explicitly disabled`) |

- Result: **MATCHED**

## 3. Fresh Browser Replay (`390×844`, `768×1024`, `1366×768`, `1920×1080`, port `5179`)

### 3.1 Readable text & syllable-circle alignment
- **48/48 page × viewport checks** (`p.20, 48, 51, 53, 55, 64, 76, 77, 78, 81, 84, 90` × 4 viewports):
  - `hOverflow`: **0/48**
  - `bodyOverflowX`: **0/48**
  - `clippedChildren`: **0/48**
  - `wrapOv`: **0/48** (including L18 `rr` p.64 10-letter words)
  - `toolbarOverflow`: **0/48**
  - `pageerror`: **0**
- **L21 J p.76 syllable-word font sizes:** `14 px` (`fit 0.86`) on `390×844`, `23.9 px` (`fit 1`) on `768×1024`, `33.4 px` (`fit 0.87`) on `1366×768`, `42 px` (`fit 1`) on `1920×1080`.
- **Interactive syllable circles (`390×844` & `1366×768`):** **16/16 PASS** (`aria-pressed="true"`, `hasMark: true`, `clipped: false`):
  - `p20` `mami` (`ma`), `p48` `maña` (`ña`), `p76` `jabón` (`ja`), `p76` `jamás` (`ja`), `p76` `ajeno` (`je`), `p76` `ají` (`ji`), `p76` `ajillo` (`ji`), `p84` `yate` (`ya`).
  - Visually confirmed `ajeno` (`je`) and `ají` (`ji`) green circles frame the exact target syllables cleanly.
- Result: **MATCHED**

### 3.2 "Haz un dibujo" frame & sentence-writing box
- **Drawing box height (`[data-gretel-activity$="-draw"] .am-dibuja__paper`):**
  - `p.51` / `p.55`: `230 px` (`390×844`), `246 / 249 px` (`768×1024`), `181 / 179 px` (`1366×768`), `303 px` (`1920×1080`).
  - Toolbar `flex-wrap: wrap`, `toolbarOverflow: false` across all 4 viewports.
  - Note: on `390×844` portrait phone, `p.51` and `p.55` intentionally scroll vertically (`fitZoom: "1"`, `pagenumBottom: 1538`, `hOverflow: false`, `clipped: 0`) so drawing frames stay usable instead of shrinking to micro-size.
- **Sentence-writing box (`p.78` `.fp-writing-response > :has(> textarea)`):**
  - `113 px` (`390×844`), `307 px` (`768×1024`), `157 px` (`1366×768`), `361 px` (`1920×1080`).
  - `bottomClipped: false` on all 4 viewports (`Lección 21` and diamond `78` fully visible).
- Result: **MATCHED**

### 3.3 High-frequency words & 3-syllable strip
- **L15 B p.53:** `sightContainer: 1`, `sightWords: ["alto", "con", "bueno"]` (3 separate pills) on all 4 viewports (`19.1 / 35.1 / 27.8 / 40 px`).
- **L22 C p.81:** `sightContainer: 0`, `sightWords: []` (0 empty chips) and balanced 3-column syllable strip (`cols: 3, count: 3`) on all 4 viewports.
- Result: **MATCHED**

### 3.4 Part 10 spot regressions (`1366×768`)
- `Ñ` p.48, `Y` p.84, `B` p.51, `Z` p.90: rendered cleanly with 0 overflow/clipping.
- Sentence page `p.78`: keyboard typing (`"Mi mamá me ama."`) accepted and `Mano alzada` reveals drawing canvas.
- `/cartilla/lecciones`: **24** lesson cards.
- `/cartilla/teacher`: renders cleanly.
- `/cartilla/presentar/6` (Rotafolio): renders cleanly.
- Result: **MATCHED**

## Not Verified
- Live Vercel production URL (Draft PR only).
- GitHub Actions CI (billing-locked).
