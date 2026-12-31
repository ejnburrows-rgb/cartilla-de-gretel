# Phase 2 Proof Pack — Content, Vocabulary, Audio & Answer Positions (`fix/content-audio`)

- **Branch:** `fix/content-audio` (Draft PR only — not merged, not deployed)
- **Verification viewports:** Mobile `390×844` (touch) and Desktop `1366×768` (mouse) against local Vite worker dev server (`http://127.0.0.1:5173`)
- **CI note:** GitHub Actions is billing-locked; all typecheck, unit/fidelity tests, merge-policy checks, and Playwright browser checks were executed locally.

---

## Plain-English Summary of Changes

### 2.1 Picture Audio Decoupled + Missing Asset Mappings + Unicornio Comparison
- **Decoupled picture audio from disabled buttons:** Replaced native `disabled` with `aria-disabled="true"` (while still preventing re-scoring) on example and already-answered cards in `DirectPencilConnector`, `PencilMarkFromWorkbook`, `InteractivePictureGrid`, and `InteractiveVowelPickOne`. Tapping `iguana` (p. 14 example), `escalera` (p. 11 example), `uña` (p. 17 example), or an already-answered `imán` (p. 14) now plays Gretel's MP3 every time without re-scoring.
- **Mapped previously silent pictures to existing Gretel recordings:**
  - `abrigo.webp` (p. 11) → `abrigo.mp3`
  - `oso-blink.webp` (p. 17 blink frame) → `oso.mp3`
  - `approved/lesson-3/abeja.jpg` (p. 7) → `abeja.mp3`
  - `approved/lesson-3/ojo.png` (p. 7 singular) → cataloged as `ojo`, stays **silent** (`missing-recording`, zero TTS) and listed in `docs/audio/MISSING_PICTURE_RECORDINGS.csv` (only plural `ojos.mp3` exists).
- **Verified `unicornio`, `uniforme`, `urraca`, and `maíz`:**
  - `unicornio` (pp. 16–17) plays `unicornio.mp3` (confirmed NOT cross-wired to `yegua`).
  - `uniforme` (pp. 16–17) plays `uniforme.mp3` on every card (both `#6` and `#13` on p. 16, and on p. 17).
  - `urraca` (Flip Chart Lesson 6) plays `urraca.mp3`.
  - **Owner Decision #6:** `"maíz"` kept unchanged; plays `maíz.mp3`.
- **Full Picture → Audio Audit:** [`picture-audio-audit.md`](./picture-audio-audit.md) audits all **328** occurrences (**290 RECORDED**, **38 SILENT missing recordings**, **0 UNMAPPED**, **0 BROKEN FILE**).
- **Unicornio Side-by-Side (NO live swap yet):** [`unicornio-side-by-side.png`](./unicornio-side-by-side.png) compares current `vocal-u/unicornio.webp` (cropped hooves, faces left, 870×741 transparent) vs Flip Chart `p008-unicornio.png` (full hooves, faces right, 320×320 opaque white) vs horizontal mirror preview against printed scans pp. 16–17. Live asset remains untouched pending owner choice (A / B / C).

### 2.2 Quiet Letter Trace + Once-on-Completion Phoneme Hook (Owner Decision #4)
- Removed per-dot and per-checkpoint `playNote(...)` tone spam from `WorkbookLetterTrace.tsx` (both desktop tap mode and mobile drag mode).
- Added `src/lib/letter-phoneme-audio.ts` (`playLetterPhonemeOnce(modelText)`) to play an owner-approved Gretel letter-sound MP3 **once** when the child finishes tracing the full letter — never per stroke, **zero TTS**, and letter names remain on the Rotafolio.
- Because no standalone Gretel letter-phoneme MP3s currently exist on disk under `public/audio/`, all 23 expected letter phonemes stay strictly silent (falling back only to the single soft completion chord) and are listed in [`docs/audio/MISSING_LETTER_PHONEMES.csv`](../../audio/MISSING_LETTER_PHONEMES.csv).

### 2.3 Varied Fill-in-Blank Answer Positions (L9 p. 30, L20 p. 74, L21 p. 78)
- Added deterministic `orderFillChoices(regionId, items)` in `InteractivePageExercises.tsx`.
- Keeps `src/data/page-layouts.json` faithful to printed scans and leaves already-mixed pages (such as L24 Z p. 90) untouched.
- For pages where every item's printed correct answer sat on the left (`index 0`) — L9 S p. 30, L20 F p. 74, and L21 J p. 78 — deterministically places **3** correct choices on the left and **3** on the right.
- Verified order stays **100% stable** across wrong picks and retries during an attempt, and scores both left (slot 0) and right (slot 1) choices accurately through `"Completado"`.

### 2.4 Printed Workbook Source Checks (REPORT ONLY — Zero Content Altered)
- Full report with cropped original scans in [`source-checks/README.md`](./source-checks/README.md):
  1. **L22 C p. 81 `"El vive en el campo"`** — Printed scan has no accent on `El`; app matches print verbatim. Ask owner whether to add accent (`"Él"`).
  2. **L11 p. 36 choice area (`da/de/di/do/du`)** — No blank areas; all 5 rows populated (only `Made` in `da` is a distractor).
  3. **`"día"` syllable split (p. 36 & p. 37)** — Printed under `di`; app matches `"dí"` to `di` (hiatus `dí-a`). Ask owner to confirm keeping this.
  4. **`"Encierra en un círculo"` vs `"Escribe"` (pp. 19–20, L7–L24)** — Matches printed instructions verbatim.
  5. **`"Pepe"` / `"Mapi"` capitalization (L8 p. 26 & L7 p. 22)** — Matches printed prompts verbatim (`Pe - pe` for `Pepe`, literal `M` box on p. 22). Ask owner whether to add a short student hint about capitalizing names.

---

## Before vs After Verification Summary (`390×844` & `1366×768`)

| Check | Before (`before/log.json`) | After (`after/log.json`) | Proof |
|---|---|---|---|
| p. 11 `abrigo` | Silent (`abrigo.webp` unmapped) | Plays `abrigo.mp3` (`recorded`) on 390 & 1366 | [`before-p11-390.png`](./before/before-p11-390.png) / [`after-p11-390.png`](./after/after-p11-390.png) / [`after-p11-1366.png`](./after/after-p11-1366.png) |
| p. 11 `escalera` (example) | Silent (`disabled: true`) | Plays `escalera.mp3` (`aria-disabled="true"`) on 390 & 1366 | [`after-p11-390.png`](./after/after-p11-390.png) / [`after-p11-1366.png`](./after/after-p11-1366.png) |
| p. 11 `maíz` (Decision #6) | Plays `maíz.mp3` | Kept as `"maíz"`, plays `maíz.mp3` on 390 & 1366 | [`after/log.json`](./after/log.json) |
| p. 14 `iguana` (example) & `imán` (re-tap) | `iguana` silent (`disabled: true`) | Both play Gretel MP3s (`iguana.mp3`, `imán.mp3`) without re-scoring | [`before-p14-390.png`](./before/before-p14-390.png) / [`after-p14-390.png`](./after/after-p14-390.png) / [`after-p14-1366.png`](./after/after-p14-1366.png) |
| p. 16 `unicornio`, `uvas`, `uniforme` (×2), `uno` (×2) | Some 390 taps silent during animation | All 6 play Gretel MP3s cleanly on 390 & 1366 | [`after-p16-390.png`](./after/after-p16-390.png) / [`after-p16-1366.png`](./after/after-p16-1366.png) |
| p. 17 `uña` (example), `unicornio`, `uniforme`, `oso` & `oso-blink.webp` | `uña` & `oso-blink` silent | All play Gretel MP3s (`uña.mp3`, `unicornio.mp3`, `uniforme.mp3`, `oso.mp3`) on 390 & 1366 | [`after-p17-390.png`](./after/after-p17-390.png) / [`after-p17-1366.png`](./after/after-p17-1366.png) |
| p. 7 `abeja` & singular `ojo` | `abeja.jpg` unmapped; `ojo` unmapped | `abeja` plays `abeja.mp3`; `ojo` stays silent (`missing-recording`, `tts: 0`) | [`after/log.json`](./after/log.json) |
| Flip Chart L6 `urraca` | Plays `urraca.mp3` | Plays `urraca.mp3` (`recorded`) on 390 & 1366 | [`after/log.json`](./after/log.json) |
| p. 6 Letter trace (`O`) | Per-dot / per-checkpoint `playNote` spam | `midOsc: 0`, `tts: 0`, completion chord once (`status: done`) on both drag (390) & tap (1366) | [`after-p6-390.png`](./after/after-p6-390.png) / [`after-p6-1366.png`](./after/after-p6-1366.png) |
| p. 30, p. 74, p. 78 Fill-in-blank | All 6 answers at left slot (`index 0`) | 3 left / 3 right on each page; order stable during wrong pick & retry; p. 78 completes cleanly on 390 & 1366 | [`after-p78-completed-390.png`](./after/after-p78-completed-390.png) / [`after-p78-completed-1366.png`](./after/after-p78-completed-1366.png) |

---

## Local Verification Commands Run

1. `pnpm typecheck` → **PASS** (0 errors)
2. Affected Vitest suites (**15 files, 236 tests passed, 0 failed**):
   - `content-audio-fixes.test.tsx`, `letter-phoneme-audio.test.tsx`, `picture-audio.test.tsx`, `picture-vocabulary.test.ts`
   - `book-fidelity-lessons-01-07.test.ts`, `book-fidelity-lessons-08-24.test.ts`
   - `InteractivePageExercises.fillblank-praise.test.tsx`, `letter-trace-tap-mode.test.ts`, `audio-policy-invariant.test.ts`, `audio-engine.test.ts`, `workbook-vowel-alive-fidelity.test.ts`
   - `WorkbookLetterTrace.interaction.test.tsx`, `WorkbookHandwriting.source.test.tsx`, `WorkbookVowels.rollout.test.tsx`, `owner-approved-pencil-only.test.ts`
3. `node scripts/check-merge-policy.mjs --docs` → **Expected output**: only the 1 pre-existing `vercel.json` error (`vercel.json: automatic Git deployment must remain explicitly disabled`) and `lockedVisualAuthority: true`.
4. Playwright live browser verification on `http://127.0.0.1:5173` at `390×844` and `1366×768` → **PASS** (`after/log.json` + 18 `after-*.png` screenshots).
