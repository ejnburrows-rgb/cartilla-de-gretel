# Independent Verification Receipt — Draft PR #1346 (`fix/rotafolio-teacher`)

- **Verified by:** `w6d` (independent verifier — not the builder)
- **Date (UTC):** 2026-12-24
- **PR:** Draft PR #1346 — *Phase 4: Rotafolio printed color/title fidelity, docked demo bar, readable poems & teacher checks*
- **Branch:** `fix/rotafolio-teacher`
- **Verified Code Head SHA:** `20e29c6fe6abcb37a9d30c6b2b0518b357428cf0` (`20e29c6`)
- **Base (`origin/main`):** `cc792b8`
- **Verification Environment:** Fresh clone at `/tmp/cartilla-workers/w6-pr1346`, local Vite dev server on `http://127.0.0.1:5178`, Playwright Chromium at **Desktop `1366×768`** and **Mobile `390×844`**. (GitHub Actions is billing-locked; all checks were executed locally.)
- **Overall Verdict:** **MATCHED — WORKS** (all claims, scope boundaries, tests, visual/DOM checks, and Part 10 spot regressions independently confirmed).

---

## 1. Scope & Hard-Law Audit — **MATCHED**

| Check | Result | Evidence |
|---|---|---|
| Changed file surface | **Matched** | 121 total files (`11` code/test files under `src/`, plus proof pack under `docs/proofs/fix-rotafolio-teacher-20261223/`). |
| Forbidden files (`vercel.json`, 5 games, Tutor #1073, `cartilla-miro-sync`, locked pencil/eraser) | **Matched** | `0` forbidden files touched. |
| Decision #7 (B poem `"Sube la bola"` stanza 2) | **Matched** | `"la bola a la nube le dio."` preserved verbatim in `src/data/flipchart-text-23-42.json`, `src/content/guides/lesson-15.tsx`, `src/content/guia/lesson-15.json`, live `/cartilla/presentar/15` (sheet 35 / printed p.33), `/cartilla/teacher/guia?folder=poemas`, and `FlipchartReplicaFidelity.test.tsx`. |
| Option A `2000 ms` top-bound spiral flip | **Matched** | `--fc-turn-ms: 2000ms` verified in `src/styles/flipchart-turn.css`, `FlipchartHdPanel.test.tsx` (26/26), and live DOM during sheet transition on `/cartilla/presentar/7`. |
| Locked photographic pencil & eraser (`PENCIL-CURSOR-SPEC.md`) | **Matched** | `public/cartilla/images/ui/owner-pencil-tip.svg` & `src/components/StudentBook/OwnerPhotoPencilSvg.tsx` untouched; `pencil-contract.test.ts` (5/5), `owner-approved-pencil-only.test.ts` (5/5), and `lockedVisualAuthority: true`. |
| Zero TTS (`speechSynthesis`) | **Matched** | `0` occurrences in `src/`; `0` runtime `window.speechSynthesis.speak()` calls across all replayed routes on both `1366×768` and `390×844`. |

---

## 2. Local Commands & Automated Tests — **MATCHED**

| Command | Result | Details |
|---|---|---|
| `pnpm typecheck` | **Matched (PASS)** | Exit `0`, `0` TypeScript errors. |
| Required Vitest suites (`FlipchartReplicaFidelity.test.tsx`, `FlipchartHdPanel.test.tsx`, `AssignActivityModal.test.tsx`, `lesson-catalog.test.ts`, `gretel-voice.test.ts`, `picture-audio.test.tsx`, `loader.test.ts`) | **Matched (PASS)** | **7 test files / 78 tests passed** (6, 26, 2, 12, 12, 10, 10). |
| Extended related Vitest suites (14 files touching Flipchart, Teacher Guide folders, Assignments, Catalog) | **Matched (PASS)** | **14 test files / 134 tests passed** (including `guia-folders.test.tsx`, `FlipchartReplicaSheet.full-source.test.tsx`, `flipchart-native-coverage.test.ts`, `flipchart-715-source-order.test.ts`, `flipchart-replica-order.test.ts`, `folder-assignments.functions.test.ts`, `LessonCatalog.test.tsx`, `ayuda.test.tsx`, `nina-distraida.test.ts`, `taught-order.test.ts`). |
| Locked pencil contract tests (`pencil-contract.test.ts`, `owner-approved-pencil-only.test.ts`) | **Matched (PASS)** | **2 test files / 10 tests passed**. |
| `node --test scripts/__tests__/check-merge-policy.test.mjs` | **Matched (PASS)** | **95 / 95 tests passed**. |
| `node scripts/check-merge-policy.mjs --docs` | **Matched** | Only the 1 pre-existing `vercel.json: automatic Git deployment must remain explicitly disabled` error + `"lockedVisualAuthority": true` (`documentation: 483, active: 70, evidence: 413`). |

---

## 3. Fresh Browser Replay (`1366×768` Desktop & `390×844` Mobile, Port `5178`) — **MATCHED**

Zero `pageerror` exceptions and zero `speechSynthesis` calls on both viewports.

### 4.1 Printed Flip Chart Syllable Colors, Poem Titles & Card Tints — **MATCHED**
- **Mm crescent (L7 p.9, `/cartilla/presentar/7`):** Active board renders `5/5` crescent syllables (`ma me mi mo mu`) with red consonant `m` (`rgb(187, 7, 51)`) + black vowel (`rgb(16, 16, 24)`), bold (`700`), on both `1366×768` and `390×844`.
- **Mm syllable bands (L7 p.10):** Active board renders `10/10` syllable pills with red `m` (`rgb(187, 7, 51)`) + black vowel (`rgb(16, 16, 24)`) and `0` horizontal overflow (`anyOverflow: false`).
- **O (L2 p.4, `/cartilla/presentar/2`):** `"Arre caballito"` renders as `data-token-kind="title"`, teal (`rgb(0, 140, 153)`), bold (`700`), italic, over warm peach printed card tint.
- **I / L5 (p.7, `/cartilla/presentar/5`):** `"La niña llorona"` renders as `data-token-kind="title"`, dark navy (`rgb(36, 36, 85)`), bold (`700`), italic, over warm printed cream card tint.
- **Vocales (L1 p.3, `/cartilla/presentar/1`):** `"Las hermanitas"` renders as centered (`fc-replica__text--center`), crimson, italic title.
- **Side-by-side proofs visually inspected:** `side-by-side-mm-p9.png`, `side-by-side-mm-p10.png`, `side-by-side-o-p4.png`, and `side-by-side-i-l5-p7.png` match live rendering and printed Flip Chart scans.

### 4.2 Docked `"Modo demo activo"` Bar — **MATCHED**
- **Collapsed by default above sheet:** `[data-demo-placement="docked"][data-demo-collapsed="true"]` sits strictly above `.fc-replica` on both `/cartilla/presentar/7` and `/cartilla/teacher/flipchart` (`demoRect.bottom <= sheetRect.top + 2`).
- **Expanded zero overlap:** Expanding `"Modo demo activo"` on L7 p.10 keeps `overlapsSheet: false`, `overlapsLastVerse: false`, and `lastVerseInsideSheet: true` (`"Mi mamá me mima."` fully unobstructed) at both `1366×768` and `390×844`.
- **Hidden in `Enfoque` mode:** Activating `Enfoque` hides `[data-demo-placement="docked"]` (`count === 0`); exiting `Enfoque` restores it cleanly.

### 4.3 R vs rr (L17 vs L18) & Flagged `RR` Badge Note — **MATCHED**
- **Teacher Flipchart selector (`/cartilla/teacher/flipchart`):** Distinct options `Lección 17 — La consonante Rr` and `Lección 18 — La consonante rr`.
- **Projector (`/cartilla/presentar/17` vs `18`):** L17 renders `5/5` crescent syllables with red `r` (`rgb(205, 0, 48)`) + black vowel (`rgb(17, 17, 17)`); L18 renders `5/5` crescent syllables with red `rr` (`rgb(205, 0, 48)`) + black vowel (`rgb(17, 17, 17)`).
- **Family Practice (`/cartilla/practica?family=1&lesson=17` vs `18`):** Distinct titles `"La consonante Rr"` vs `"La consonante rr"`.
- **Flagged `RR` badge note verified accurately:** Both `src/routes/cartilla/lecciones.tsx:18` (`lessonLetter`) and `src/components/cartilla/RingTabNav.tsx:28` (`tabLabel`) call `entry.letter.toUpperCase()`, so on `/cartilla/lecciones` the L17 card badge shows `R` and the L18 card badge shows uppercase **`RR`** (while book/title/medallion use lowercase `rr`). PR #1346 accurately flags this for owner confirmation instead of guessing.

### 4.4 Decision #7 — B Poem `"Sube la bola"` Untouched — **MATCHED**
- Live `/cartilla/presentar/15` (Hoja 3 de 3 · Lámina 35 · printed p.33) and `/cartilla/teacher/guia?folder=poemas` L15 expanded poem both display stanza 1 `"la bola a la nube dio."` and stanza 2 `"la bola a la nube le dio."` verbatim.

### 4.5 `/cartilla/teacher/guia?folder=poemas` Readable, Zero TTS & Gretel MP3s — **MATCHED**
- **Poemas folder:** Keeps honest `· audio: pendiente (no existe grabación aún)` label, renders `Ver lámina del rotafolio` and `Abrir en guía` links across poem rows, and expands inline poem text cleanly via `Leer poema aquí` (verified on L1 and L15 at both `1366×768` and `390×844`).
- **Audio on disk:** Verified `162` approved Gretel vocabulary MP3s under `public/audio/voz/vocabulario/`, `0` poem recordings, and `0` standalone letter-name/phoneme recordings.
- **Live playback:** Tapping `mamá` on `/cartilla/presentar/7` and `urraca` on `/cartilla/presentar/6` triggers real Gretel MP3 playback (`/audio/voz/vocabulario/mamá.mp3`, `urraca.mp3`). Tapping the `Mm` medallion triggers `0` audio and `0` TTS.

### 4.6 Assign Modal Demo Notice & Student Path Click Count — **MATCHED**
- **Unauthenticated / demo Assign modal:** Clicking `Asignar` on `/cartilla/teacher/guia?folder=poemas` immediately displays the amber `[role="status"]` banner: *"Modo demo o sin sesión docente: inicia sesión como maestro y crea una clase en Panel Maestro para asignar esta actividad a tus alumnos."* and keeps the modal `Asignar` submit button disabled (visually verified on both `1366×768` and `390×844`).
- **Student click path:** Confirmed **2 clicks** from `/cartilla` welcome cover → Click 1 (`Comenzar`) → `/cartilla/lecciones` → Click 2 (Lesson 7 card) → `/cartilla/leccion/7` (`data-native-page="19"`).

---

## 4. Part 10 Spot Regressions (`1366×768` & `390×844`) — **MATCHED**

| Spot Check | Result | Observed Proof |
|---|---|---|
| Ñ p.48 | **Matched** | `ñuco`/`puño` start uncircled (`initialPressed: 0`); circling targets completes `5 de 5`. |
| Y p.84 | **Matched** | Circling targets completes `6 de 6`. |
| B p.51 | **Matched** | Guided trace + drawing canvases render (`3` canvases); pointer stroke writes real canvas ink (`toDataURL` `4074 → 7406` bytes); workbook page turn verified (`p.53 → p.54`). |
| Z p.90 | **Matched** | Syllable choices (`za`/`zo`, etc.) grade cleanly (`zo` retry → clears; `za` → `graded-correct`); `Mano alzada` toggles freehand canvas (`1` canvas). |
| Wrong syllable red + clears | **Matched** | On Ñ p.48, tapping wrong syllable `"m"` in `"maña"` draws pencil (`rgb(58, 58, 56)`), switches to red (`rgb(196, 50, 10)`), and runs erase mask (`#000`); on Z p.90, wrong choice `zo` sets `.is-retry` and clears back to default. |
| Sentence pages (p.78) | **Matched** | Typing input (`"Mi mamá me ama."`) and `Mano alzada` freehand canvas toggle both work on `1366×768` and `390×844`. |
| 24 lesson cards | **Matched** | `/cartilla/lecciones` renders all `24` unique lesson cards. |
| Teacher panel | **Matched** | `/cartilla/teacher` loads cleanly with `0` errors on both viewports. |
| Rotafolio controls & sheet counts | **Matched** | `Mano Izq` ↔ `Mano Der`, `Enfoque`, `Anterior`/`Siguiente`, Option A `2000ms` flip, and Spanish sheet counters (`Hoja 1 de 3` → `Hoja 2 de 3` on L7; `Hoja 1 de 1` on L3) all work cleanly. |
