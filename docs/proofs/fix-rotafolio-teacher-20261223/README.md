# Phase 4 — Rotafolio & Teacher Proof Pack (`fix/rotafolio-teacher`)

- **Branch**: `fix/rotafolio-teacher` (base: `main` at `cc792b8`)
- **Verified locally on**: `http://localhost:5175` (desktop `1366×768`, projector `1920×1080`, mobile `390×844`)
- **CI note**: GitHub Actions is billing-locked; all checks (`pnpm typecheck`, `vitest`, `node scripts/check-merge-policy.mjs --docs`, Playwright screenshots & recordings) were executed locally.

## Plain-English Summary of Changes (Before → After)

1. **4.1 Printed syllable colors, poem titles & card tints (Flip Chart replica)**
   - **Before**: CSS `!important` rules forced every crescent and band syllable (`ma me mi mo mu`) into solid crimson/rose, forced all poem titles to upright crimson (dropping italic style and losing dark chromatic titles like Lesson 5 navy `"La niña llorona"` to regular body text), and forced all warm printed poem cards to pink.
   - **After**: Consonants render red and vowels render black on crescent and syllable-band sheets (`m` red + `a/e/i/o/u` black on Mm p.9/p.10; `r`/`rr` red + vowel black on L17/L18); poem titles preserve their printed colors and bold-italic styling (`"Arre caballito"` teal italic, `"La niña llorona"` navy bold-italic, `"Las hermanitas vocales"` centered crimson italic); poem panels keep their warm printed tints; syllable pills fit cleanly with zero horizontal overflow.
   - **Side-by-side vs printed sheets**:
     - `side-by-side-mm-p9.png` (Mm crescent + picture labels)
     - `side-by-side-mm-p10.png` (Mm syllable bands + reading lines)
     - `side-by-side-o-p4.png` (Vocal O `"Arre caballito"` title + warm peach card)
     - `side-by-side-i-l5-p7.png` (Vocal I / L5 `"La niña llorona"` navy bold-italic title + warm card)

2. **4.2 Demo control bar no longer covers the last row of examples**
   - **Before**: Opening `"Modo demo activo"` floated across the bottom of the projected sheet and covered the final reading sentences (`"Mamá mía ámame. Mímame a mí."`, `"Mi mamá me mima."`).
   - **After**: Demo controls dock outside the teaching sheet (`placement="docked"`) above the stage — collapsed to a slim single strip by default, hidden in `Enfoque` mode, and expanding cleanly above the sheet without overlapping any row (`overlapsSheet: false`, `overlapsLastVerse: false`, `lastVerseInsideSheet: true` at `1920×1080`, `1366×768`, and `390×844`).
   - **Proofs**: `before/presentar-7-p10-demo-open-{1366,390}.png` vs `after/presentar-7-p10-demo-open-{1366,390}.png`, `after/teacher-flipchart-l7-demo-open-{1366,390}.png`, and videos `video/rotafolio-flip-and-demo-{1366,390}.webm` (preserving Option A `2000 ms` top-bound spiral flip).

3. **4.3 R vs rr (L17 vs L18)**
   - **Verified distinct everywhere in teacher/practice surfaces**:
     - Catalog & Teacher Flipchart selector: `Lección 17 — La consonante Rr` vs `Lección 18 — La consonante rr`
     - Projector (`/cartilla/presentar/17` vs `18`): `Rr` (`ra re ri ro ru`) vs `rr` (`rra rre rri rro rru`) with red consonant + black vowel
     - Family Practice (`/cartilla/practica?family=1&lesson=17` vs `18`): `La consonante Rr` vs `La consonante rr` (`after/practica-17-rr-{1366,390}.png`, `after/practica-18-rr-{1366,390}.png`)
     - `LetterPickerHub`: `Rr` vs `rr`
   - **Owner question flagged (NOT guessed)**: On `/cartilla/lecciones` (`src/routes/cartilla/lecciones.tsx:18`) and `RingTabNav` (`src/components/cartilla/RingTabNav.tsx:28`), the Lesson 18 card badge currently renders uppercase **`RR`** (`after/student-lecciones-l17-l18-1366.png`) while the book/title/medallion use lowercase **`rr`**. Awaiting owner direction on whether to keep `RR` or switch the tile badge to `rr`.

4. **4.4 B poem `"Sube la bola"` — Decision #7 verified untouched**
   - Kept exactly as printed (`"la bola a la nube le dio."` in stanza 2) across Flip Chart sheet 35 / printed p.33 (`after/presentar-15-b-poem-p33-{1366,390}.png`), Teacher Guide `lesson-15.tsx`, `src/content/guia/lesson-15.json`, and `FlipchartReplicaFidelity.test.tsx`.

5. **4.5 Poem audio & Gretel voice cues (Zero TTS)**
   - **Poem texts readable while `audio: pendiente`**: Updated `/cartilla/teacher/guia?folder=poemas` so every poem row keeps its honest `· audio: pendiente (no existe grabación aún)` label while adding direct links (`Ver lámina del rotafolio`, `Abrir en guía`) and an inline expandable `Leer poema aquí` view for transcribed poems (`after/teacher-guia-poemas-{1366,390}.png`).
   - **Audio playback audit (Zero TTS)**:
     - Verified 162 Gretel vocabulary recordings play on picture tap (e.g. `/audio/voz/vocabulario/mamá.mp3`, `urraca.mp3`, `avión.mp3`) in both teacher Flipchart and student views.
     - Verified **0 poem recordings** and **0 standalone letter-name / letter-sound (phoneme) recordings** exist on disk under `public/audio/` yet; tapping the `Mm` medallion or bare vowel `a` stays cleanly silent (zero browser `speechSynthesis` / TTS fallback).

6. **4.6 Poem assignment & student clicks to open workbook**
   - **Connected teacher mode**: `AssignActivityModal` loads teacher classes via `listClasses()`, allows assigning to the whole class or specific students, clears student selection when switching classes, and saves via `createFolderAssignment()` (verified by `AssignActivityModal.test.tsx`).
   - **Demo / open-access mode**: Previously showed a silently empty dropdown and disabled `Asignar` button after ~7s of retries; updated (`retry: false` + clear Spanish status banner) to immediately explain that signing in as a teacher and creating a class in `Panel Maestro` is required to assign (`after/teacher-guia-poemas-asignar-{1366,390}.png`).
   - **Student click path to open workbook** (verified live):
     1. `/cartilla` (Welcome book cover) → click **Comenzar** (or tap cover) — *1 click*
     2. `/cartilla/lecciones` (Mis lecciones grid) → click any lesson card (e.g. L7) or **Cuaderno Completo** — *2 clicks total* to land directly on the interactive native workbook (`/cartilla/leccion/7` or `/cartilla/cuaderno`), with no extra login/onboarding wall in open-access mode. (Class-joined students pass `/cartilla/unirse` once to enter class + student code, then go straight to `/cartilla/lecciones`.)

## Proof Directory Contents

- `side-by-side-mm-p9.png`, `side-by-side-mm-p10.png`, `side-by-side-o-p4.png`, `side-by-side-i-l5-p7.png`
- `before/` — pre-fix screenshots (`1920`, `1366`, `390`) + `before-report.json`
- `after/` — post-fix screenshots (`1920`, `1366`, `390`), `after-report.json`, `phase4-followup-report.json`
- `video/` — `rotafolio-flip-and-demo-1366.webm`, `rotafolio-flip-and-demo-390.webm`
