# Independent Verification — Draft PR #1345 (`fix/content-audio`)

- **Verifier:** `w6-1345` (independent verifier — never the builder)
- **Branch / Verified Head:** `fix/content-audio` @ `63f68a89` (`63f68a89` adds the 2 test-file updates for `aria-disabled="true"` on top of `39859373`)
- **Workspace:** `/tmp/cartilla-workers/w6-pr1345` (cleanly fetched & reset to `origin/fix/content-audio`)
- **Dev server:** `http://127.0.0.1:5177` (Vite)
- **CI note:** GitHub Actions is billing-locked; all checks were run locally.
- **Result:** **ALL CHECKED CLAIMS MATCHED**

---

## 1. Diff, Scope & Hard-Law Checks

| Check | Result | Evidence |
|---|---|---|
| `git diff 3985937..63f68a89` touches ONLY the 2 test files | **MATCHED** | `src/components/cartilla/__tests__/workbook-recovery.test.tsx` and `src/lib/__tests__/feedback-progress-semantics.test.tsx` (`11 insertions(+), 6 deletions(-)`) |
| 0 forbidden files across `origin/main...HEAD` | **MATCHED** | `vercel.json`, 5 games, Tutor #1073, `cartilla-miro-sync`, and `src/data/page-layouts.json` are untouched |
| Decision #6 (`"maíz"` unchanged) | **MATCHED** | `"maíz"` kept in `src/content/picture-vocabulary.json`; plays `/audio/voz/vocabulario/maíz.mp3` |
| Live `unicornio` NOT swapped | **MATCHED** | No artwork files modified; only comparison artifact `unicornio-side-by-side.png` added |
| Phase 2.4 report-only | **MATCHED** | `docs/proofs/fix-content-audio-20261223/source-checks/README.md` documents findings without altering curriculum text |
| Approved Gretel MP3s on disk | **MATCHED** | `abeja.mp3`, `abrigo.mp3`, `iguana.mp3`, `maíz.mp3`, `oso.mp3`, `unicornio.mp3`, `uniforme.mp3`, `urraca.mp3` exist under `public/audio/voz/vocabulario/`; only plural `ojos.mp3` exists (no singular `ojo.mp3`) |

---

## 2. Local Commands

| Command | Result | Details |
|---|---|---|
| `pnpm typecheck` | **PASS** | `tsc --noEmit` — 0 errors |
| `node scripts/check-merge-policy.mjs --docs` | **MATCHED (expected)** | Only the 1 pre-existing `vercel.json: automatic Git deployment must remain explicitly disabled` error; `lockedVisualAuthority: true`; coverage: `documentation: 485, active: 70, evidence: 415` |
| Vitest (12 affected suites, **76/76 tests**) | **PASS** | 0 failed: `workbook-recovery.test.tsx` (3/3), `feedback-progress-semantics.test.tsx` (8/8), `content-audio-fixes.test.tsx` (4/4), `letter-phoneme-audio.test.tsx` (3/3), `picture-audio.test.tsx` (10/10), `picture-vocabulary.test.ts` (7/7), `pencil-contract.test.ts` (5/5), `owner-approved-pencil-only.test.ts` (5/5), `letter-trace-tap-mode.test.ts` (19/19), `InteractivePageExercises.fillblank-praise.test.tsx` (3/3), `audio-engine.test.ts` (7/7), `audio-policy-invariant.test.ts` (2/2) |

---

## 3. Code Verification (`InteractivePageExercises.tsx`, `PencilConnector.tsx`, `WorkbookLetterTrace.tsx`)

- **`aria-disabled="true"` (decoupled picture audio):** Confirmed in `InteractivePageExercises.tsx` and `PencilConnector.tsx` — example and answered cards keep `aria-disabled="true"` instead of native `disabled`, staying tappable for Gretel MP3 replay with zero re-scoring (only `hasAnswerKey && cell.correct === undefined` keeps native `disabled`).
- **Quiet letter trace (`WorkbookLetterTrace.tsx`):** Confirmed per-dot/per-checkpoint `playNote(...)` calls removed; completion calls `if (!playLetterPhonemeOnce(modelText)) playCorrectChord();`.
- **Varied fill-in-blank choices (`orderFillChoices`):** Confirmed deterministic ordering for all-index-0 regions (L9 p. 30, L20 p. 74, L21 p. 78 → 3 left / 3 right) while preserving `originalIdx` for grading/persistence and leaving already-mixed L24 p. 90 untouched.

---

## 4. Browser Replay (`http://127.0.0.1:5177`, `390×844` & `1366×768`)

| Check | `390×844` | `1366×768` |
|---|---|---|
| p. 11 `maíz` | Plays `maíz.mp3`, `tts: 0` | Plays `maíz.mp3`, `tts: 0` |
| p. 11 `escalera` (example) | Plays `escalera.mp3`, `tts: 0` | Plays `escalera.mp3`, `tts: 0` |
| p. 14 `iguana` (example) | Plays `iguana.mp3`, `tts: 0` | Plays `iguana.mp3`, `tts: 0` |
| p. 16 `unicornio` | Plays `unicornio.mp3`, `tts: 0` | Plays `unicornio.mp3`, `tts: 0` |
| p. 16 `uniforme` | Plays `uniforme.mp3`, `tts: 0` | Plays `uniforme.mp3`, `tts: 0` |
| p. 17 `oso` | Plays `oso.mp3`, `tts: 0` | Plays `oso.mp3`, `tts: 0` |
| p. 17 `unicornio` | Plays `unicornio.mp3`, `tts: 0` | Plays `unicornio.mp3`, `tts: 0` |
| p. 17 `uniforme` | Plays `uniforme.mp3`, `tts: 0` | Plays `uniforme.mp3`, `tts: 0` |
| p. 17 `uña` (example) | Plays `uña.mp3`, `tts: 0` | Plays `uña.mp3`, `tts: 0` |
| p. 7 `abeja` | Plays `abeja.mp3`, `tts: 0` | Plays `abeja.mp3`, `tts: 0` |
| p. 7 `ojo` (missing) | Silent (`plays: []`, `tts: 0`) | Silent (`plays: []`, `tts: 0`) |
| Flip Chart L6 (`/cartilla/presentar/6`) `urraca` | Plays `urraca.mp3`, `tts: 0` | Plays `urraca.mp3`, `tts: 0` |
| p. 6 Letter trace (`O`) | `osc: 0`, `tts: 0` (no per-stroke tone spam) | `osc: 0`, `tts: 0` (no per-stroke tone spam) |

### Note on items verified via unit tests & prior `w6c` replay (not reached via `?page=` URL param on unmerged branch)
- `fix/content-audio` does not include PR #1344 (`fix/open-browsing`), and `src/routes/cartilla/-leccion-view.tsx` restores from saved bookmark rather than `?page=` query param. Direct fresh-session navigation did not land on the `p.11` `abrigo` card or `L21 p.78` fill-in-blank region.
- `abrigo.webp → /audio/voz/vocabulario/abrigo.mp3`, `DirectPencilConnector` `aria-disabled="true"` replay without re-scoring, `orderFillChoices` determinism on p. 30 / p. 74 / p. 78 (3 left / 3 right; p. 90 untouched), and `L21 J p.78` scoring both visual slots 0 & 1 to `"Completado"` were all **independently verified PASS** in `content-audio-fixes.test.tsx` (and corroborated by `docs/proofs/fix-content-audio-20261223/after/log.json`).

---

## 5. NOT VERIFIED
- Live Vercel production URL (Draft PR only — not merged, not deployed)
- GitHub Actions CI (billing-locked)
