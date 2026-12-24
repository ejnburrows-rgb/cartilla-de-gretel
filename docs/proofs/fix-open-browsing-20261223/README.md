# Proof Archive — `fix/open-browsing` (2026-12-23)

Rebases `PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` onto `main` (`cc792b81`) and fixes the `VITE_CRM_REVIEW` leak so signed-in real students stay sequentially gated under both the shipped default build (`VITE_CRM_REVIEW` unset/`"true"`) and `VITE_CRM_REVIEW=false`.

`INSTRUCTION_RECORDINGS_APPROVED` remains `false` (unchanged). `vercel.json` remains untouched.

## Summary of Results

| Scenario | Viewport | Before (`96731d0`, leak present) | After (`fix/open-browsing`) |
|---|---|---|---|
| Signed-in student, default build (`VITE_CRM_REVIEW` unset -> `"true"`) | `390×844` | **Leaked:** p.1 arrow `1 -> 2`, `Demo · L1` shown, lesson jumper shown, L21 opened p.75 | **Gated:** p.1 arrow locked, no `Demo · L1`, no lesson jumper, L21 redirected to `/cartilla/lecciones`, real session preserved |
| Signed-in student, default build (`VITE_CRM_REVIEW` unset -> `"true"`) | `1366×768` | **Leaked:** p.1 arrow `1 -> 2`, `Demo · L1` shown, lesson jumper shown, L21 opened p.75 | **Gated:** p.1 arrow locked, no `Demo · L1`, no lesson jumper, L21 redirected to `/cartilla/lecciones`, real session preserved |
| Signed-in student, gated build (`VITE_CRM_REVIEW=false`) | `390×844` & `1366×768` | — | **Gated:** p.1 arrow locked, no `Demo · L1`, no lesson jumper, L21 redirected to `/cartilla/lecciones`, real session preserved |
| Unsigned demo visitor, L21 unfinished p.75 -> p.76 -> p.77 -> back -> refresh -> `Terminar lección` | `390×844` & `1366×768` | — | **Works:** opens p.76, 1 circled word preserved after forward/back and refresh, zero credit (`{}`) on unfinished L21, advances to `/cartilla/leccion/22`, 0 instruction recordings requested |
| Unsigned demo visitor, L24 zero pages -> `Terminar lección` | `390×844` & `1366×768` | — | **Works:** zero credit (`{}`), returns to `/cartilla/lecciones` (`Llevas 0 de 24`) |
| Unsigned demo visitor, Rotafolio (`/cartilla/teacher/flipchart?lesson=21` & `/cartilla/presentar/21`) | `390×844` & `1366×768` | — | **Works:** opens freely |
| Explicit demo student (`Sofía Ramírez`, real student stored untouched in `localStorage`) | `390×844` & `1366×768` | — | **Works:** L21 `75 -> 76`, demo banner shown, real student session intact, `/cartilla/presentar/21` opens freely |
| Unsigned visitor, `VITE_CRM_REVIEW=false` | `390×844` & `1366×768` | — | **Works:** demo rule keeps p.1 arrow `1 -> 2` and L21 opens p.75 |

## Files
- Logs: `replay-before.json`, `replay-after-default.json`, `replay-after-gated.json`
- Script: `verify-open-browsing.mjs` (uses `docs/review-2026-12-23/scripts/lib.mjs`, synthetic data only, no live Supabase calls)
- Videos (WebM): `before-signed-in-default-{390,1366}.webm`, `after-signed-in-default-{390,1366}.webm`, `after-signed-in-gated-{390,1366}.webm`, `after-demo-visitor-l21-{390,1366}.webm`
- Screenshots (PNG): matching Before/After captures at `390×844` and `1366×768`.

Note: GitHub Actions is billing-locked; all unit tests, typecheck, merge-policy check, and Playwright replays ran locally on port `5172` with `/usr/bin/google-chrome`.
