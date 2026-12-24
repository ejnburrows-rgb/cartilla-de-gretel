# Independent Verification — Draft PR #1344 (`fix/open-browsing`)

- **PR:** #1344 — *Phase 1b: Demo navigation and signed-in student gates*
- **Branch:** `fix/open-browsing`
- **Verified Head SHA:** `135acf17ff3b140e96984d0b2bd7893839705278` (`135acf1`)
- **Base (`origin/main`):** `cc792b8116eaf790aea849e8b7f25b0ced28a0fb`
- **Verifier:** `w6-1344` (independent verifier, not builder)
- **Clone / Port:** `/tmp/cartilla-workers/w6-pr1344`, Vite dev server port `5176`, Playwright with `/usr/bin/google-chrome`
- **Verdict:** **MATCHED** (0 mismatches; all scoped checks, tests, and browser replays passed)

> Note: GitHub Actions is billing-locked; all typecheck, test, policy, and browser checks ran locally.

## 1. Static & Scope Checks — MATCHED
- `git diff --name-only origin/main...HEAD`:
  - `0` edits to `vercel.json`, Tutor #1073, `cartilla-miro-sync`, Cow, Chano, Mariposas/Butterfly, Speed reader, `OWNER-INSTRUCTION-RECOVERY.md`, or Nov 28 proof folders.
  - Note: `src/hooks/usePianoListening.ts` (+ `src/hooks/__tests__/usePianoListening.test.ts`) appears in the diff from upstream PR #1325 base — strictly a 5-second offline availability timeout guard so the Workbook never hangs offline (no Piano game gameplay changes).
  - `public/audio/` contains 40 `instrucciones` + 5 `leccion3` clips (unapproved; gated behind flag below).
- `src/lib/instruction-audio.ts:22`: `export const INSTRUCTION_RECORDINGS_APPROVED = false;` confirmed.
- `docs/OWNER-INSTRUCTION-RECOVERY.md` absent; Nov 28 proof folder absent.
- Pre-existing `docs/audio/README.md` (3,748 bytes) and `docs/audio/MISSING_PICTURE_RECORDINGS.csv` (4,088 bytes) remain intact.

## 2. Local Commands — MATCHED
- **`pnpm typecheck`** (`tsc --noEmit`): **PASS** (exit 0, 0 errors).
- **Vitest (13 suites / 112 tests):** **PASS** (41.16s)
  - `src/cartilla/interactions/__tests__/owner-approved-pencil-only.test.ts` (5 passed)
  - `src/lib/__tests__/pencil-contract.test.ts` (5 passed)
  - `src/components/StudentBook/__tests__/NativeLessonViewer.demo.test.tsx` (3 passed)
  - `src/components/audio/__tests__/PictureAudioLifecycle.test.tsx` (2 passed)
  - `src/hooks/__tests__/usePianoListening.test.ts` (21 passed)
  - `src/lib/__tests__/instruction-audio.test.ts` (5 passed)
  - `src/lib/__tests__/learner-storage.test.ts` (8 passed)
  - `src/lib/__tests__/lesson-progress.test.ts` (13 passed)
  - `src/lib/__tests__/student-session.test.ts` (12 passed)
  - `src/routes/__tests__/student-routing.test.tsx` (11 passed)
  - `src/routes/cartilla/__tests__/learner-resume-isolation.test.tsx` (24 passed — includes all CodeRabbit regression tests)
  - `src/routes/cartilla/__tests__/mi-progreso-bug.test.tsx` (1 passed)
  - `src/routes/cartilla/__tests__/mi-progreso-race.test.tsx` (2 passed)
- **`node scripts/check-merge-policy.mjs --docs`**:
  - Only the 1 pre-existing error: `vercel.json: automatic Git deployment must remain explicitly disabled`
  - `lockedVisualAuthority: true`
  - Coverage: `{ documentation: 484, active: 70, evidence: 414 }`

## 3. Browser Replays (`390×844` & `1366×768`, port `5176`, synthetic learners) — MATCHED

### Default build (`VITE_CRM_REVIEW` unset) — 10/10 PASS
- Signed-in student (`390` & `1366`): p.1 arrow locked, `Demo · L1` hidden, lesson jumper hidden, L21 redirects to `/cartilla/lecciones`, session & bookmark preserved.
- Demo visitor L21 (`390` & `1366`): opens p.75 → advances to p.76 → 1 word circled → p.77 → back to p.76 (1 word preserved) → refresh preserves p.76 + 1 word → `{}` credit before and after `Terminar lección` → advances to `/cartilla/leccion/22` → `instructionRecordingsRequested: []`.
- Demo visitor L24 zero pages (`390` & `1366`): `{}` credit, returns to `/cartilla/lecciones`.
- Demo visitor Rotafolio (`390` & `1366`): `/cartilla/teacher/flipchart?lesson=21` and `/cartilla/presentar/21` open freely.
- Explicit demo student `Sofía Ramírez` (`390` & `1366`): L21 `75 -> 76`, demo banner visible, real student session intact, `/cartilla/presentar/21` opens freely.

### Gated build (`VITE_CRM_REVIEW=false`) — 4/4 PASS
- Signed-in student (`390` & `1366`): p.1 arrow locked, `Demo · L1` hidden, lesson jumper hidden, L21 redirects to `/cartilla/lecciones`, session & bookmark preserved.
- Unsigned visitor (`390` & `1366`): p.1 arrow `1 -> 2`, L21 opens on p.75.

### 4 CodeRabbit Fixes — MATCHED
- **(a) Shared-browser sign-out handoff (`390` & `1366`, default build):** `/cartilla/mi-progreso` → `Cambiar alumno / Salir` → `/cartilla/unirse` → `Salir` clears `cartilla.student-session.v1` and redirects to `/cartilla/lecciones`; handoff link also visible inside `/cartilla/leccion/1`.
- **(b) Cross-device cloud resume:** Verified via `learner-resume-isolation.test.tsx` (completes when remaining resumed page is finished even without earlier local flags; still gates when resumed page is unfinished).
- **(c) Demo timer scope:** Verified via `learner-resume-isolation.test.tsx` (mocked clock: 0 time events emitted when exiting demo back to restored real student; 10s event emitted only on subsequent real-student unmount).
- **(d) Completed-lesson revisit bypass (`390` & `1366`, default build):** Revisit of completed L1 (`?modo=review`) advances cleanly to `/cartilla/leccion/2` at `Terminar lección` with no loop and no duplicate credit (`stored: [1]`).

## 4. Part 10 Regression Spot Checks (`390×844` & `1366×768`)
- **Ñ p.48 (`L14`):** `WORKS` — renders cleanly; `Ñuco` (`ño` row) and `puño` (`ñu` row) uncircled; both rows display `0 de 5 respuestas correctas` (visually confirmed at `1366×768`).
- **Y p.84 (`L23`):** `WORKS` — all 5 rows display `0 de 6 respuestas correctas` (visually confirmed at `1366×768`).
- **B p.51 (`L15`):** `WORKS` — guided trace canvas renders (`dot 1`, `Toca los puntos en orden`, `Libres`, `Haz un dibujo`, `Limpiar`) and page turns `51 -> 52`.
- **Z p.90 (`L24`):** `WORKS` — 6 choice cards (`zapato`, `zeta`, `zumo`, `lazo`, `azules`, `Zita`) + `Escribe oraciones` (`Teclado` / `Mano alzada` + `Listo`) render cleanly (visually confirmed at `1366×768`).
- **Sentence page J p.78 (`L21`):** `WORKS` — 6 choice cards + `Escribe oraciones` (`Teclado` / `Mano alzada` + `Listo`) render cleanly (visually confirmed at `1366×768`).
- **24 cards (`/cartilla/lecciones`), Teacher panel (`/cartilla/teacher`), Rotafolio (`/cartilla/teacher/flipchart?lesson=21`):** `WORKS` — all load cleanly at both `390×844` and `1366×768` (`25` lesson links incl. header, `de 24` shown).
- **Wrong syllable red + auto-clear (interactive click):** `NOT VERIFIED` in this automated pass (selector `[data-correct="false"]` did not match the rendered syllable buttons).

## Summary
- **WORKS:** Static/scope checks, `INSTRUCTION_RECORDINGS_APPROVED = false`, `pnpm typecheck`, 13/13 Vitest suites (112 tests), merge policy (only pre-existing `vercel.json` error + `lockedVisualAuthority: true`), default-build replay (10/10), `VITE_CRM_REVIEW=false` replay (4/4), all 4 CodeRabbit fixes, Part 10 page renders/counts/navigation.
- **DOES NOT WORK:** None.
- **NOT VERIFIED:** Live production URL (Draft PR only), GitHub Actions CI (billing-locked), automated interactive click test for wrong-syllable red flash + auto-clear.
