# Independent Verification — Draft PR #1348 (`fix/workbook-interaction`)

- **Verifier:** `w6-1348` (independent verifier; not the builder)
- **PR:** Draft PR #1348 ("Phase 1: Workbook interaction fixes (match lines, eraser/Limpiar, libre trace, syllable circles, prompts, completion & 1.5 audit)")
- **Branch:** `fix/workbook-interaction`
- **Verified HEAD SHA:** `899776eae3adbb4a3bb204db2fdf5854821d3229` (`899776ea`)
- **Base SHA:** `cc792b81` (`origin/main`)
- **Dev server:** `http://127.0.0.1:5180` (local Vite server, Playwright Chromium at `390×844` touch and `1366×768` desktop)
- **CI notice:** GitHub Actions is billing-locked; all typecheck, unit tests, merge-policy checks, and browser replays ran locally.
- **Verdict:** **MATCHED** — all checked claims verified locally.

## 1. Scope & Hard Laws Check

| Check | Result |
|---|---|
| Forbidden files (`vercel.json`, 5 games, Tutor #1073, `cartilla-miro-sync`, `letter-stroke-templates.ts`) | **MATCHED** — 0 forbidden files modified |
| Item 1.5 stroke direction audit | **MATCHED** — report-only in [`stroke-direction-audit.md`](./stroke-direction-audit.md); `letter-stroke-templates.ts` untouched |
| Locked pencil/eraser (`PENCIL-CURSOR-SPEC.md`) & Option A styles | **MATCHED** — untouched; `OwnerPhotoPencilSvg.tsx` untouched |
| No TTS / no generated art | **MATCHED** |

## 2. Local Commands

| Command | Result |
|---|---|
| `pnpm typecheck` | **PASS** (0 errors) |
| `node scripts/check-merge-policy.mjs --docs` | **PASS** (`lockedVisualAuthority: true`, only the 1 pre-existing `vercel.json: automatic Git deployment must remain explicitly disabled` error) |
| Affected Vitest suites (10 files, 139 tests) | **PASS** — `PaintCanvas.test.tsx` (7), `WorkbookLetterTrace.interaction.test.tsx` (3), `WorkbookWritingResponse.persistence.test.tsx` (15), `letter-trace-tap-mode.test.ts` (19), `WorkbookHandwriting.source.test.tsx` (56), `WorkbookVowels.rollout.test.tsx` (11), `gretel-cinematics.test.ts` (5), `page-completion-gate.test.tsx` (13), `pencil-contract.test.ts` (5), `owner-approved-pencil-only.test.ts` (5) |

## 3. Fresh Browser Replay (`390×844` & `1366×768`, port `5180`)

| Item | Result | Evidence |
|---|---|---|
| **1.1** Match lines (E p.11, I p.14, U p.17) | **MATCHED** | Solid green `#258351` (`strokeWidth: 4.8`) lines persist after release, after `Anterior → Siguiente` navigation, and after reload: p.11 (`4` lines, `complete: "true"`), p.14 (`5` lines, `complete: "true"`), p.17 (`5` lines, `complete: "true"`) on both `390` and `1366`. Zero `pageerror`. |
| **1.2** Example line (I p.14) | **MATCHED** | Distinct dashed teal (`#0f766e`, `strokeWidth: 4.2`, `stroke-dasharray: "8 6"`), `overlapsCenterText: false`, excluded from completion count (`disabledCorrect: 1` of `totalCorrect: 5`). |
| **1.3** Eraser / `Limpiar` (p.51 & p.78) | **MATCHED** | At both `390` and `1366`: `pencil → eraser → color swatch → draw` clears `aria-pressed` (`"false"`) and draws ink (`p.51: 1631→3263 / 2543→5086`, `p.78: 1311→2623 / 3242→6479`); `eraser → Limpiar → draw` clears ink (`0`), resets eraser (`"false"`), and draws immediately (`1631 / 2536 / 1315 / 3241`); reloading with eraser active reopens with `aria-pressed="false"` on all 4 runs. |
| **1.4** Libre default (Decision #3) | **MATCHED** | On pp.51, 55, 59 at both `390` and `1366`: `traceModes: ["drag", "draw"]`, `hasPuntosBtn: false` (no `"Puntos"` toggle anywhere). |
| **1.6** Syllable circles (pp.20, 48, 76, 84) | **MATCHED** | `deltaTop: 0`, `transformBefore: "none"`, `transformMid: "none"` across all 8 runs (`390` & `1366`). On p.76 wrong drag activates `.is-retrying` (`retrying: 1`) with `"Inténtalo otra vez"` retry message and no page shift (`transformAfterWrong: "none"`). `WorkbookPencilMark` handles red display + eraser wipe via `PENCIL_CONTRACT.redShowMs + PENCIL_CONTRACT.eraseMs` (`onRetry`). |
| **1.7** Progression prompts (pp.51, 55, 59, 76) & L21 J p.76 gate | **MATCHED** | Clicking locked `Siguiente` renders distinct `data-page-remaining-label` prompts on both `390` and `1366`: pp.51/55/59 (`Falta: traza la letra B/V/R` ×2, `Falta: escribe la letra b/v/r` ×2, `Falta: haz tu dibujo`); p.76 (`Falta: encierra "ja"`, `"je"`, `"ji"`, `"jo"`, `"ju"`). L21 J p.76 blocks at 29/30 (`blockedAt29: true`), accepts all 30 words (5 rows × 6), and after reload retains all `30` marks with `unlockedAfterReload: true`. |
| **1.9** Completion & Decision #5 `Listo` | **MATCHED** | Finishing L24 at 20/24 navigates to `/cartilla/lecciones` (`finalCelebrationOpened: false`), renders emerald ack banner (`"¡Terminaste la lección 24! Llevas 20 de 24 lecciones. Te faltan 4; sigue con las lecciones pendientes. Ir a la lección 20"`), and routes `Continuar lección 20` to `/cartilla/leccion/20`. Finishing L24 at 24/24 opens `Celebración final` (`finalCelebrationOpened: true`). Decision #5 `Listo` on p.78: blank disabled (`true`), whitespace disabled (`true`), 1 char `"a"` enabled (`true`). |
| **1.10** Interstitial removed (Decision #2) | **MATCHED** | Finishing L6 (with L1–L5 done) routes straight to `/cartilla/leccion/7` with `hasMilestoneModal: false` on both `390` and `1366`. |
| **Part 10** Regressions | **MATCHED** | Ñ p.48 (`Ñuco` & `puño` start uncircled `hasMark: false`, `0 de 5` on `ño`/`ñu`, `0 de 6` on `ña`/`ñe`/`ñi`), Y p.84 (`0 de 6` × 5 rows), B p.51, Z p.90 (`Mano alzada` present), `/cartilla/lecciones` (`24` cards), `/cartilla/teacher` (panel visible), `/cartilla/presentar/6` (Rotafolio renders). Zero `pageerror`. |

## 4. Not Verified

- GitHub Actions CI (billing-locked; ran locally).
- Live Vercel production URL (Draft PR only; not deployed).
- Magnified (`1.35×`) zoom sub-check in automated script (normal zoom verified on all 4 runs; magnified zoom was not triggered by button selector in this run).
- Waiting through the full ~7s `PENCIL_CONTRACT.redShowMs + PENCIL_CONTRACT.eraseMs` wrong-answer auto-erase duration on p.76 (checked through `5.8s`; verified code path at `WorkbookPencilMark.tsx:1227-1239`).
