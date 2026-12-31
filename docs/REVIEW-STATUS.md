# La Cartilla de Gretel — Phase 0 Live Check (`REVIEW-STATUS.md`)

**Date:** December 23, 2026  
**Scope:** Read-only live verification of `main`, live production, all 7 fixes from `PR #1337 ("Dec 22/23 review — evidence + fixes")`, open bugs (`1.1`, `1.3`, `1.6`, `1.9`, `2.1`), `PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` browser replays, printed Flip Chart page 33 ("Sube la bola"), and full alignment table (`1.1–4.6`).  
**Baseline checked:** `main` at `cc792b8116eaf790aea849e8b7f25b0ced28a0fb` (clean working tree; zero app code changed in Phase 0). All installs, builds, and replays ran in isolated temp folders. Out-of-scope items (5 games and Tutor `PR #1073 ("Gretel Tutor centered call and board writing")`) were not touched.  
**Authoritative media proofs:** [`docs/proofs/phase0-20261223/`](proofs/phase0-20261223/) (22 WebM videos, 127 PNG screenshots, 1 full JPG scan, 3 JSON logs).

> **Standing #877 rule (Dec 23):** Post every status, question, and proof link as a comment on [GitHub issue #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877). Do not wait for chat replies. Check #877 for answers before each session. Decisions are only valid if they appear as a comment from `ejnburrows-rgb`.

> **Important CI notice:** GitHub Actions is **billing-locked** — automated PR checks cannot start on GitHub (`51370223628`, `51369585149`). Every test, build, and browser replay in Phase 0 ran **locally** against real browsers and the live site.  
> **Important publishing notice:** `vercel.json` has `git.deploymentEnabled: true`, so **merging any PR to `main` auto-publishes**. Keep changes unmerged until the owner says `"deploy it"` for an exact PR.

## Visual Status Map

```mermaid
flowchart TD
    MAIN["GitHub main (cc792b81)<br/>Includes PR #1337 (Dec 22/23 fixes)"] --> LIVE["Live site (LIVE = MAIN)<br/>All 7 PR #1337 fixes verified"]
    LIVE --> OK["Verified working live:<br/>Lines pp.11/14/17 • Limpiar pp.51/78<br/>24/24 celebration • Demo Cerrar<br/>L18 'rr' title • Link words • No empty frames"]
    LIVE --> OPEN["Confirmed open bugs:<br/>1.6 Page shift + circles cut letters<br/>1.9 L24 unearned credit + Continuar target<br/>2.1 Example & answered pictures silent"]
    PR1325["PR #1325 (open browsing)<br/>Owner chose: Demo only (fix VITE_CRM_REVIEW leak)"] --> GATE["Phase 0 Owner Gate<br/>Draft PR on review/phase0-20261223"]
    OPEN --> GATE
    OK --> GATE
    GATE --> W["Phase 1–4 Workers (W1–W5)<br/>Not started until owner replies 'go' on #877"]
```

---

## Summary (`WORKS` / `DOES NOT WORK` / `NOT VERIFIED`)

### WORKS
- **`LIVE = MAIN` (`cc792b81`):** Deployment `8798711398` (`https://cartilla-de-gretel-rh20ugxim-ejn.vercel.app`) and legacy alias `https://cartilla-de-gretel-psi.vercel.app` serve `index.LfCFIgQe.js` (MD5 `1a68dbe880fdcf62ba74a14a86724b6d`), **byte-for-byte identical** to a clean local build of `origin/main` (`cc792b8116eaf790aea849e8b7f25b0ced28a0fb`). Primary live URL `https://cartilla-de-gretel.vercel.app` serves `index.CDJmMtar.js` (same exact `243,912` bytes; all 5 compared chunks are byte-length and normalized-code identical; all 7 `PR #1337 ("Dec 22/23 review — evidence + fixes")` fixes verified live).
- **All 7 `PR #1337 ("Dec 22/23 review — evidence + fixes")` fixes are LIVE and verified** at `390×844` and `1366×768` (plus `360×800` and `430×932` for Demo panel `Cerrar ×`) on `https://cartilla-de-gretel.vercel.app`:
  1. Match lines pp. 11, 14, 17 stay 100% visible after release and survive refresh (`filterUnits="userSpaceOnUse"`).
  2. Limpiar pp. 51 and 78 clears the canvas and returns the pencil immediately (`aria-pressed="false"`, next stroke draws).
  3. Celebración final opens only at 24 of 24 (not L24 alone, not 20/24; works even when Lesson 5 is completed last).
  4. Demo panel `Cerrar ×` is 100% pressable, uncovered, closes the panel, and does not turn the page at `360`, `390`, `430`, and `1366`.
  5. Lesson 18 title is `"La consonante rr"` (distinct from Lesson 17 `"La consonante Rr"`) on lesson menu, practice title, Rotafolio selector (`/cartilla/teacher/flipchart?lesson=18`), and projector (`/cartilla/presentar/18`).
  6. Link words pp. 29, 33, 37, 45, 53 render one golden pill per printed word (e.g. `alto`, `con`, `bueno` on p. 53).
  7. Empty yellow frames on pp. 65, 69, 77, 81, 85, 89 are gone (`pillCount: 0`, `wrapperCount: 0`).
- **Open bug 1.3 (`pencil → eraser → pick color → draw`) works on p. 51 (`DibujaHost`) and p. 78 (`WorkbookWritingResponse`)** in normal view at both `390×844` and `1366×768`: clicking a color swatch resets `erasing=false` and draws immediately.
- **Audio files exist and return HTTP 200 live:** `iguana.mp3`, `unicornio.mp3`, `urraca.mp3`, and `uniforme.mp3` all live in `public/audio/voz/vocabulario/` and return HTTP 200 on `https://cartilla-de-gretel.vercel.app`. Tapping unanswered cards plays the matching MP3 (`p.1` uniforme, `p.13` iguana, `p.16` unicornio/uniforme, `p.17` unicornio/uniforme, Flip Chart L6 `urraca` at 390px).
- **`unicornio` is NOT cross-wired to quarantined `yegua.webp`:** Both `public/cartilla/art/faithful/vocal-u/unicornio.webp` and `public/cartilla/art/optimized/flipchart-native/p008-unicornio.png` visually depict a yellow unicorn with purple mane/tail and horn. `leccion-22-y/yegua.webp` is absent on disk and listed in `public/cartilla/art/faithful/quarantine.json:639`.
- **Printed Flip Chart page 33 ("Sube la bola") verified:** Real scan is `public/cartilla/art/hd/flipchart/page-035.jpg` (printed `"33"` bottom-right). Stanza 1 line 2 says `"la bola a la nube dio."` (no `"le"`); stanza 2 line 6 says **`"la bola a la nube le dio."`** (prints `"le"`). **Owner decided Dec 23: keep as printed; do not change.**
- **`PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` replays pass identically at head (`af459ceb`) and rebased onto `cc792b81`** (with the 2 conflict resolutions in `-leccion-view.tsx` + `isLessonCompleted` mock fix; 36/36 targeted unit tests pass):
  - Unsigned demo visitor opens Lesson 21 p. 76 with unfinished rows (`75 -> 76`, 390 & 1366).
  - Circled words survive forward/back (`76 -> 77 -> 76`) and browser refresh (2 words still circled on p. 76).
  - Unearned credit is prevented on unfinished Lesson 21 (`creditAfterTerminar: {}`) and Lesson 24 with zero pages (`credit: {}`).
  - Signed-in student stays gated when `VITE_CRM_REVIEW=false` (`1: arrow locked`, L21 redirects to `/cartilla/lecciones`).

### DOES NOT WORK
- **Bug 1.6 (Page shift + syllable circles cutting letters on pp. 20, 48, 76, 84) — CONFIRMED LIVE:** Answering a syllable word triggers an automatic zoom/pan that shifts the page **~196–207 px** (`firstWordTop` jumps from `195 → 393 px` at `390×844` and `148 → 355 px` at `1366×768`) and clips the left column off-screen on phone ([`bug1-6-p76-390.png`](proofs/phase0-20261223/open-bugs/bug1-6-p76-390.png)). Green ovals cut straight through letters (`jabón`, `jamás`, `mami`, `maña`, `yate`).
- **Bug 1.9 (Unearned credit + `Continuar lección 24` at 20/24) — CONFIRMED LIVE on `main`:** Opening Lesson 24 p. 90 → Práctica (`Repaso final`, showing **`0 de 8 completados`**) → clicking `Terminar lección` awards credit for Lesson 24 without completing the pages (no final celebration modal at 20/24, which IS fixed by `PR #1337 ("Dec 22/23 review — evidence + fixes")`, but credit still gets written). On `/cartilla/lecciones`, the badge reads `Llevas 20 de 24` and **`Continuar lección 24`** routes back to `/cartilla/leccion/24` instead of the first unfinished lesson. Fixed in `PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` for unearned credit, not yet merged.
- **Bug 2.1 (Example & answered pictures silent) — CONFIRMED LIVE:** On p. 14 (`iguana` example), tapping does nothing (silent) at both `390×844` and `1366×768` because `DirectPencilConnector` renders example/answered cards with `disabled={isMarked}` (`src/cartilla/interactions/PencilConnector.tsx:1076`). Same for any picture once answered (`p.1`, `p.13`, `p.16` `PictureAudioHost` disabled).
- **`PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` under shipped default `VITE_CRM_REVIEW=true`:** A signed-in student is **NOT gated** (`1 -> 2`, L21 opens p. 75) because `vite.config.ts:99-101` defaults `VITE_CRM_REVIEW` to `"true"`, which treats every visitor as unsigned. **Owner confirmed Dec 23: fix the `VITE_CRM_REVIEW` leak so signed-in students stay gated — Demo only.**
- **Secondary Vercel project `cartilla-miro-sync`:** Production deployment `8798724694` (`cc792b81`) reports `failure` on GitHub Deployments API.
- **GitHub Actions CI:** Billing-locked; no automated PR checks run on GitHub.
- **Remaining Limpiar gap in coloring blocks (code-confirmed):** `usePaintCanvas.ts:404` (`clearAll()`) does not reset `tool` to `"brush"` and `paintTool` is persisted via `useActivityState` (`usePaintCanvas.ts:110`).
- **Remaining straight-line shadow risk (code-confirmed):** `src/components/cartilla/TraceLetterToPicture.tsx:166` still uses object-bounding-box SVG filter units instead of `userSpaceOnUse`.
- **Example line stroke thickness (1.1):** Dashed example lines on E/I/U (pp. 11, 14, 17) are rendered at `strokeWidth={3}` while user-drawn lines are `strokeWidth={4.8}` (`src/cartilla/interactions/PencilConnector.tsx:737`).

### NOT VERIFIED
- **Live chunk hash difference between `cartilla-de-gretel.vercel.app` (`index.CDJmMtar.js`) and deployment `8798711398` (`index.LfCFIgQe.js`):** Normalized code and byte lengths match across all checked chunks and all 7 fixes work live, but we cannot read Vercel dashboard build logs to explain why the primary alias served a different Rollup hash build of the same `243,912`-byte entry bundle (4-byte minified var-name shift in `client.js`).
- **Production `VITE_CRM_REVIEW` env var in Vercel dashboard:** Read from code default (`vite.config.ts:99-101`) only; hosting account settings cannot be accessed here.
- **Audio playback quality (human ear):** HTTP 200 and `HTMLMediaElement.play()` start events were verified, not how `iguana.mp3`, `unicornio.mp3`, `urraca.mp3`, `uniforme.mp3` (or the 11-word owner listening list) actually sound.
- **Real physical phones, tablets, projector, pinch-zoom, and speech recognition:** Tested in headless Google Chrome at `360/390/430/1366` viewports with `SpeechRecognition` stubbed off.
- **Zoom (`Ampliar área de trabajo`) tool-switch check on pp. 51 & 78 (`1.3`):** No matching `Ampliar` button appeared on pp. 51/78 (`zoomResult: null`).
- **Second `uniforme` element on p. 16 at `1366×768` (`2.1`):** Returned silent on click (likely duplicate/hidden overlay or transition timing; first `uniforme` played `uniforme.mp3`).
- **`urraca` tap on Flip Chart L6 at `1366×768`:** Verified playing `urraca.mp3` at `390×844` only; `1366×768` tap was not separately recorded.

---

## 1. Main SHA & Production Match

| Check | Result | Proof |
|---|---|---|
| `origin/main` SHA | `cc792b8116eaf790aea849e8b7f25b0ced28a0fb` (merge of `PR #1337 ("Dec 22/23 review — evidence + fixes")`, Dec 23 17:29:22Z) | `git ls-remote origin refs/heads/main` |
| GitHub Production deployment (`cartilla-de-gretel`) | `8798711398` — `state: success` at `2026-12-23T17:39:00Z` for `cc792b81` | `gh api .../deployments/8798711398/statuses` |
| GitHub Production deployment (`cartilla-miro-sync`) | `8798724694` — `state: failure` at `2026-12-23T17:39:33Z` for `cc792b81` | `gh api .../deployments/8798724694/statuses` |
| Local build of `cc792b81` (isolated temp copy) | `/assets/index.LfCFIgQe.js` (`243,912` bytes, MD5 `1a68dbe880fdcf62ba74a14a86724b6d`) | `pnpm build` (40.23s) |
| `https://cartilla-de-gretel-rh20ugxim-ejn.vercel.app` | `/assets/index.LfCFIgQe.js` (`243,912` bytes, MD5 `1a68dbe880fdcf62ba74a14a86724b6d`) | **EXACT MATCH = MAIN** |
| `https://cartilla-de-gretel-psi.vercel.app` | `/assets/index.LfCFIgQe.js` (`243,912` bytes, MD5 `1a68dbe880fdcf62ba74a14a86724b6d`) | **EXACT MATCH = MAIN** |
| `https://cartilla-de-gretel.vercel.app` (primary live) | `/assets/index.CDJmMtar.js` (`243,912` bytes, MD5 `473434ca4a7bb713bb4169e11f94713f`) | **LIVE = MAIN** (normalized code identical on `DemoControlCenter`, `FaithfulPageRenderer`, `NativeLessonViewer`, `leccion._n.lazy`, `lecciones`; all 7 fixes verified live; Rollup hashes differ from `8798711398`) |
| `/build-version.txt` | `v3-pinned-filter+filename 2026-05-23T02:53Z commit-91f10629` | Stale static file committed in `public/build-version.txt` (not a build-time stamp) |
| GitHub Actions | Billing-locked — runs fail to start (`51370223628`, `51369585149`) | `gh api .../actions/runs` — all checks run locally |

**Verdict:** **`LIVE = MAIN`** (`cc792b81`), with a transparent note that `cartilla-de-gretel.vercel.app` serves a differently hashed build (`index.CDJmMtar.js`) of the same byte-size and normalized code as deployment `8798711398` (`index.LfCFIgQe.js`).

---

## 2. Verification of the 7 `PR #1337 ("Dec 22/23 review — evidence + fixes")` Fixes (Live on `https://cartilla-de-gretel.vercel.app`)

| Fix | Status | 390×844 | 1366×768 | Extra widths / Details | Proof files (`proofs/phase0-20261223/live-fixes/`) |
|---|---|---|---|---|---|
| Match lines pp. 11, 14, 17 stay after release (incl. E/I/U) | **WORKS** | p.11: 4/4 lines (user 100%, ex 88%); p.14: 5/5 (user 100%, ex 93%); p.17: 5/5 (user 100%, ex 88%). All survive refresh. | p.11: 4/4 (user 100%, ex 77%); p.14: 5/5 (user 100%, ex 71%); p.17: 5/5 (user 100%, ex 77%). All survive refresh. | `filterUnits="userSpaceOnUse"`. Dashed example lines are `sw=3` vs user `sw=4.8` (`PencilConnector.tsx:737`). | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`match-p{11,14,17}-{390,1366}.png`, `live-fixes.json`) |
| Limpiar pp. 51 & 78 returns pencil immediately | **WORKS** | p.51: `7203 → 0 → 7199 px`, `aria-pressed="false"`; p.78: `4890 → 0 → 4893 px`, `false`. | p.51: `2956 → 0 → 2956 px`, `false`; p.78: `3394 → 0 → 3379 px`, `false`. | Fixed in `DibujaHost.tsx` & `WorkbookWritingResponse.tsx`. Separate `usePaintCanvas.ts:404` gap remains (see §3). | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`limpiar-p{51,78}-{390,1366}.png`, `live-fixes.json`) |
| Celebración final only at 24/24 | **WORKS** | L24 alone: `false`; 20/24: `false`; 24/24 (L24 last): `true`; 24/24 (L5 last): `true`. | Same: `false`, `false`, `true`, `true`. | Checked via `/cartilla/leccion/$n?modo=review` → `Terminar lección`. | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`celebration-case{1..4}-{390,1366}.png`, `live-fixes.json`) |
| Demo panel `Cerrar ×` reachable on phones | **WORKS** | 100% pressable, `coveredBy: []`, closed, stayed on p.11. | 100% pressable, closed, stayed on p.11. | Also verified **360×800** (100%, closed) and **430×932** (100%, closed). | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`demo-panel-{360,390,430,1366}-{open,closed}.png`, `live-fixes.json`) |
| Lesson 18 title `"La consonante rr"` (vs L17 `"Rr"`) | **WORKS** | Menu, L18 practice, Rotafolio selector (`/cartilla/teacher/flipchart?lesson=18`), projector (`/cartilla/presentar/18`) all show `"La consonante rr"`. | Identical across all 4 views. | Menu tile graphic still shows uppercase `"RR"` (owner decision noted in `REPORT.md`). | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`title-{list,lesson18,practice,presentar18,flipchart}-{390,1366}.png`, [`teacher-flipchart-L18-selector-390.png`](proofs/phase0-20261223/open-bugs/teacher-flipchart-L18-selector-390.png)) |
| Link words pp. 29, 33, 37, 45, 53 one pill per word | **WORKS** | p.29: 7 pills; p.33: `tiene`, `patio`, `no`; p.37: `son`, `están`; p.45: `esa`, `a`; p.53: `alto`, `con`, `bueno`. | Identical counts and texts. | Uses `split(/\s{2,}/)` in `FaithfulPageRenderer.tsx`. | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`p{29,33,37,45,53}-{390,1366}.png`, `live-fixes.json`) |
| Empty yellow frames pp. 65, 69, 77, 81, 85, 89 gone | **WORKS** | All 6 pages: `pillCount: 0`, `emptyPills: 0`, `wrapperCount: 0`. | Identical: all 0. | Confirmed visually on `p77-390.png` and others. | [`live-fixes/`](proofs/phase0-20261223/live-fixes/) (`p{65,69,77,81,85,89}-{390,1366}.png`, `live-fixes.json`) |

### Key Live Screenshots (Verified Fixes)

![Match lines live on page 14 (phone 390x844)](proofs/phase0-20261223/live-fixes/match-p14-390.png)

![Limpiar restores pencil on page 51 (phone 390x844)](proofs/phase0-20261223/live-fixes/limpiar-p51-390.png)

![Demo panel Cerrar uncovered on phone (390x844)](proofs/phase0-20261223/live-fixes/demo-panel-390-open.png)

![Page 53 link words split into three pills (390x844)](proofs/phase0-20261223/live-fixes/p53-390.png)

![Lesson 18 projector title La consonante rr (desktop 1366x768)](proofs/phase0-20261223/live-fixes/title-presentar18-1366.png)

---

## 3. Open Bug Reproductions (Live on `https://cartilla-de-gretel.vercel.app`)

All screenshots, WebM recordings, and JSON logs are in [`docs/proofs/phase0-20261223/open-bugs/`](proofs/phase0-20261223/open-bugs/) (log: [`open-bugs.json`](proofs/phase0-20261223/open-bugs/open-bugs.json)):

| Bug | Live Verdict | Findings | WebM & Screenshot Proofs |
|---|---|---|---|
| **1.1 E/I/U** (line disappears on release on E, too thin on U) | **Disappear: FIXED LIVE / Thickness: STILL THIN (example only)** | `PR #1337 ("Dec 22/23 review — evidence + fixes")` fixed disappearing straight lines on pp. 11 (E), 14 (I), 17 (U): all user-drawn lines stay `opacity: 1`, `strokeWidth: 4.8px`, 100% visible. Dashed **example** lines (`escalera`, `iguana`, `uña`) remain thinner at **`strokeWidth: 3px`** (`PencilConnector.tsx:737`). | [`bug1-1-eiu-390.webm`](proofs/phase0-20261223/open-bugs/bug1-1-eiu-390.webm), [`bug1-1-eiu-1366.webm`](proofs/phase0-20261223/open-bugs/bug1-1-eiu-1366.webm), `bug1-1-p{11,14,17}-{390,1366}.png` |
| **1.3 pencil → eraser → pick color → draw** | **WORKS on p.51 & p.78 normal; GAP in `usePaintCanvas.ts`** | Picking `#E85D4C` after `Borrador de goma` sets `aria-pressed="false"` and immediately draws (p.51 `6203 px`, p.78 `4181 px` at 390; p.51 `2573 px`, p.78 `2903 px` at 1366). Zoom button (`Ampliar`) was not present on pp. 51/78. **Code gap:** `usePaintCanvas.ts:404` (`clearAll()`) does not call `setTool("brush")` and persists `paintTool` (`:110`). | [`bug1-3-tool-switch-390.webm`](proofs/phase0-20261223/open-bugs/bug1-3-tool-switch-390.webm), [`bug1-3-tool-switch-1366.webm`](proofs/phase0-20261223/open-bugs/bug1-3-tool-switch-1366.webm), `bug1-3-p{51,78}-normal-{390,1366}.png` |
| **1.6 page shifts after each syllable answer + circles cover letters (pp. 20, 48, 76, 84)** | **DOES NOT WORK (confirmed live)** | Answering a syllable word triggers auto-zoom/shift: `window.scrollY` stays `0`, while `.native-syllable__word` shifts **`+196–199 px` on phone** (`fwTop: 195 → 393/394`, `vTop: 142 → 312/314`) and **`+199–207 px` on desktop** (`fwTop: 148 → 347/355`, `vTop: 74 → 238/245`), clipping the left column off-screen on phone ([`bug1-6-p76-390.png`](proofs/phase0-20261223/open-bugs/bug1-6-p76-390.png)). Green ovals visibly cut right through letters (`jabón`, `jamás`). | [`bug1-6-syllable-shift-390.webm`](proofs/phase0-20261223/open-bugs/bug1-6-syllable-shift-390.webm), [`bug1-6-syllable-shift-1366.webm`](proofs/phase0-20261223/open-bugs/bug1-6-syllable-shift-1366.webm), `bug1-6-p{20,48,76,84}-{390,1366}.png` |
| **1.9 celebration/dashboard at 20/24 (L24 p.90)** | **Celebration: FIXED / Unearned credit & Continuar: DOES NOT WORK** | On L24 p. 90 `Práctica` (`Repaso final`), `0 de 8 completados` is shown (`bug1-9-repaso-final-390.png`). Pressing `Terminar lección` does **not** open final celebration (fixed by `PR #1337 ("Dec 22/23 review — evidence + fixes")`), **but still credits Lesson 24** (`Llevas 20 de 24`). Dashboard button says **`Continuar lección 24`** and lands on `/cartilla/leccion/24` (the completed last-opened lesson) instead of the first unfinished lesson. | [`bug1-9-20of24-390.webm`](proofs/phase0-20261223/open-bugs/bug1-9-20of24-390.webm), [`bug1-9-20of24-1366.webm`](proofs/phase0-20261223/open-bugs/bug1-9-20of24-1366.webm), `bug1-9-{l24-p90,repaso-final,after-terminar,dashboard,continuar-lands}-{390,1366}.png` |
| **2.1 tap iguana, unicornio, urraca, uniforme** | **PARTIAL — example & answered cards SILENT** | All 4 MP3s exist in `public/audio/voz/vocabulario/` (`HTTP 200` live) and are mapped in `src/content/picture-name-recordings.json`. **Played:** `p.1` `uniforme.svg → uniforme.mp3`, `p.13` `iguana.webp → iguana.mp3`, `p.16/p.17` `unicornio.webp → unicornio.mp3` & `traje.webp → uniforme.mp3`, Flip Chart L6 `p008-urraca.png → urraca.mp3` (390px). **Silent:** `p.14` `iguana` **example** (`DirectPencilConnector`, `disabled={isMarked}` at `PencilConnector.tsx:1076`), plus any picture once marked/answered (`PictureAudioHost disabled=true`). **Artwork check:** `unicornio.webp` and `p008-unicornio.png` both depict the yellow unicorn — **not** cross-wired to quarantined `yegua.webp` (`quarantine.json:639`, absent on disk). Note `vocal-u/unicornio.webp` crops hooves slightly; `p008-unicornio.png` is complete and flipped. | [`bug2-1-picture-taps-390.webm`](proofs/phase0-20261223/open-bugs/bug2-1-picture-taps-390.webm), [`bug2-1-picture-taps-1366.webm`](proofs/phase0-20261223/open-bugs/bug2-1-picture-taps-1366.webm), `bug2-1-p1-uniforme-{390,1366}.png`, `bug2-1-p{13,14}-iguana-{390,1366}.png`, `bug2-1-p{16,17}-{unicornio,uniforme}-{390,1366}.png`, `bug2-1-flipchart-L6-{390,1366}.png` |

### Key Open-Bug Screenshots (Live)

![Bug 1.6 live on page 76: page shifts ~200px clipping left column and ovals cut letters (phone 390x844)](proofs/phase0-20261223/open-bugs/bug1-6-p76-390.png)

![Bug 1.9 live dashboard at 20 of 24 with Continuar lección 24 (phone 390x844)](proofs/phase0-20261223/open-bugs/bug1-9-dashboard-390.png)

---

## 4. Browser Replay of `PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")`

Tested **both** exact `PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` head (`af459ceb5ef2239f97929321878590fcf74976ed`, branch `work/audio-interactions`) **and** rebased onto `cc792b81` using the two documented conflict resolutions in `src/routes/cartilla/-leccion-view.tsx` (imports + `demoSkippedRef.current` before `getCompletionCinematic`) plus `isLessonCompleted: () => false` mock in `src/routes/cartilla/__tests__/learner-resume-isolation.test.tsx`.  
- Targeted unit tests on rebased copy: **4 files, 36 tests passed, 0 failed**.
- Instruction recordings requested during replay: **`[]` (none)** — `INSTRUCTION_RECORDINGS_APPROVED = false` remains off.
- Saved proofs under [`docs/proofs/phase0-20261223/pr1325-replay/`](proofs/phase0-20261223/pr1325-replay/) (log: [`replay-all.json`](proofs/phase0-20261223/pr1325-replay/replay-all.json), 12 WebM videos, PNG screenshots).

> **Owner decision (Dec 23): Demo only — fix the `VITE_CRM_REVIEW` leak so signed-in students stay gated.** Under the shipped build default (`VITE_CRM_REVIEW=true` in `vite.config.ts:99-101`), `PR #1325 ("demo-only open Workbook navigation + owner instruction recordings")` opens every page for **every visitor** (signed-in students included). W2 must fix this leak before `PR #1325` can be merged.

| Check | Head `af459ceb` | Rebased onto `cc792b81` | Proof |
|---|---|---|---|
| (a) Unsigned demo user opens L21 J p. 76 with unfinished rows (`390` & `1366`) | **WORKS** (`75 -> 76`) | **WORKS** (`75 -> 76`) | [`pr1325-replay/`](proofs/phase0-20261223/pr1325-replay/) (`{head,rebased}-visitor-L21-{390,1366}.webm`, `*-visitor-p76-{390,1366}.png`) |
| (b) Signed-in student under `VITE_CRM_REVIEW=false` (real login active) | **WORKS — stays gated** (`1: arrow locked`, L21 → `/cartilla/lecciones`) | **WORKS — stays gated** (`1: arrow locked`, L21 → `/cartilla/lecciones`) | [`pr1325-replay/`](proofs/phase0-20261223/pr1325-replay/) (`{head,rebased}-signed-in-gated-false-390.webm`, `*-L1-390.png`, `*-L21-390.png`) |
| (b) Signed-in student under **shipped default `VITE_CRM_REVIEW=true`** | **DOES NOT WORK — opens pages** (`1 -> 2`, L21 opens p. 75) | **DOES NOT WORK — opens pages** (`1 -> 2`, L21 opens p. 75) | [`pr1325-replay/`](proofs/phase0-20261223/pr1325-replay/) (`{head,rebased}-signed-in-shipped-true-390.webm`, `*-L1-390.png`, `*-L21-390.png`) |
| (c) Progress survives forward/back + browser refresh (`390` & `1366`) | **WORKS** (2 words circled → `76 -> 77 -> 76` → reload → p. 76, 2 words) | **WORKS** (2 words circled → `76 -> 77 -> 76` → reload → p. 76, 2 words) | [`pr1325-replay/`](proofs/phase0-20261223/pr1325-replay/) (`{head,rebased}-visitor-L21-{390,1366}.webm`, `*-visitor-p76-{390,1366}.png`) |
| (d) No unearned credit on unfinished L21 / zero-page L24 | **WORKS** (`credit: {}` on both; L21 → `/cartilla/leccion/22`, L24 → `/cartilla/lecciones`) | **WORKS** (`credit: {}` on both; L21 → `/cartilla/leccion/22`, L24 → `/cartilla/lecciones`) | [`pr1325-replay/`](proofs/phase0-20261223/pr1325-replay/) (`{head,rebased}-L24-zero-pages-390.webm`, `*-visitor-after-terminar-{390,1366}.png`) |

---

## 5. Printed Flip Chart Page 33 — Poem "Sube la bola"

- **Path correction:** `public/cartilla/art/hd/flipchart/page-033.jpg` is printed page 31 (Bb vocabulary). The actual printed Flip Chart page 33 is **`public/cartilla/art/hd/flipchart/page-035.jpg`** (printed **`33`** visible in the bottom-right corner).
- **Exact printed text verified visually:**
  - Stanza 1, line 2: **`la bola a la nube dio.`** (**NO `"le"`**)
  - Stanza 2, line 6: **`la bola a la nube le dio.`** (**HAS `"le"`**)
- **Owner decision (Dec 23):** **Keep as printed. Do not change.**
- **Proof copies:** [`b-page-33-full.jpg`](proofs/phase0-20261223/b-page-33-full.jpg) and [`b-page-33-poem-crop.png`](proofs/phase0-20261223/b-page-33-poem-crop.png).

![Printed Flip Chart page 33 scan — Sube la bola poem](proofs/phase0-20261223/b-page-33-poem-crop.png)

---

## 6. Complete Alignment Table (`1.1` through `4.6`)

Status vocabulary: `fixed-live` / `fixed-not-deployed` / `in-progress` / `claimed-unproven` / `not-started`.

| Item | Summary | STATUS | EVIDENCE | What would prove it |
|---|---|---|---|---|
| **1.1** | Line persistence (E, I, U) & stroke thickness | `fixed-live` (disappear on pp. 11/14/17); `not-started` (example 3px vs 4.8px + `TraceLetterToPicture.tsx:166`) | Live `match-p{11,14,17}-{390,1366}.png`, `bug1-1-eiu-{390,1366}.webm`, `PencilConnector.tsx:737` | Match example line width if desired + patch `TraceLetterToPicture.tsx:166`; verify E/I/U leave-and-return |
| **1.2** | Example line (I) clearly visible, distinct, excluded from count | `not-started` (line visible now; center `Ii` crowded & example silent) | Live `match-p14-390.png` (dashed green line visible, `Ii` covered by center dot; example disabled at `PencilConnector.tsx:1076`) | Screenshot of p. 14 showing legible `Ii`, distinct example line, excluded from count |
| **1.3** | Pencil/eraser state (`eraser → color → draw` & `Limpiar → draw`) | `fixed-live` (pp. 51/78 normal); `not-started` (`usePaintCanvas.ts:110,404` clearAll + zoom check) | `limpiar-p{51,78}-{390,1366}.png`, `bug1-3-tool-switch-{390,1366}.webm`, `usePaintCanvas.ts:110,404` | Fix `clearAll()` + `paintTool` persistence in `usePaintCanvas.ts`; test drawing/writing pages at normal + magnified zoom |
| **1.4** | Writing mode: `"libre"` default; remove `"Puntos"` | `not-started` (**Owner decided Dec 23: remove `"Puntos"`, `"libre"` default everywhere** — ready for W1) | `WorkbookLetterTrace.tsx:80-84,518-525`, `useLetterTraceInput.ts:40`, owner reply Dec 23 | Remove `"Puntos"` mode/toggle, enforce `"libre"` default everywhere, screenshot tracing + writing pages |
| **1.5** | Stroke direction audit letter-by-letter vs printed book | `not-started` (report differences, fix only on owner yes) | Not yet audited | Letter-by-letter comparison table against printed book scans |
| **1.6** | Syllable circle doesn't cover letters + stop page shift after answer | `not-started` (live confirmed: ~196–207 px shift clipping left column + ovals cut letters) | Live `bug1-6-syllable-shift-{390,1366}.webm`, `bug1-6-p{20,48,76,84}-{390,1366}.png` | <5 px shift after answers, 0% letter overlap, wrong answers still turn red & clear |
| **1.7** | Progression prompts beside/inside activity (B p.51, V p.55, R p.59, J p.76) | `not-started` | Not yet implemented | J p. 76 blocks with 1 unfinished word, unlocks at 6/6 on all 5 rows, survives back + refresh |
| **1.8** | Open browsing: any Workbook/Rotafolio page opens without finishing prior | `in-progress` (`PR #1325 ("demo-only open Workbook navigation")`, rebased onto `cc792b81`; **Owner decided Demo only — fix `VITE_CRM_REVIEW` leak**) | `pr1325-replay/replay-all.json`, `vite.config.ts:99-101` (`VITE_CRM_REVIEW="true"` bypass) | W2 fixes `VITE_CRM_REVIEW` leak so signed-in students stay gated even under shipped defaults; recording of open + back + refresh |
| **1.9** | Lesson vs book completion (20/24 vs 24/24 + `Continuar` target) | `fixed-live` (24/24 celebration); `in-progress` (credit in `PR #1325 ("demo-only open Workbook navigation")`); `not-started` (20/24 prompt + `Continuar lección 24` redirect + Decision #5) | `celebration-case{1..4}-{390,1366}.png`, `bug1-9-20of24-{390,1366}.webm`, `bug1-9-dashboard-390.png` | Test 20/24 (acknowledges lesson, points to unfinished) & 24/24 (book-wide celebration) |
| **1.10** | Transition text (`"Llegaste a..."` / `"Terminaste..."` / remove screen) | `not-started` (**Owner decided Dec 23: Remove transition screen** — ready for W1) | Owner reply in chat (Dec 23) | Recording confirming transition interstitial is gone and lesson opens directly |
| **2.1** | Target vocab audio (`iguana`, `unicornio`, `urraca`, `uniforme`) + `maíz`/`elote` | `not-started` (all 4 MP3s HTTP 200 & `unicornio` art clean, not `yegua.webp`; example/answered silent + `abrigo`/`oso` unmapped) | `bug2-1-picture-taps-{390,1366}.webm`, `PencilConnector.tsx:1076`, `picture-vocabulary.json:34,973` | Full picture→audio mapping table, fix example/answered silence, owner listening check, Decision #6 |
| **2.2** | Letter name vs phoneme tracing sound rule | `not-started` (waiting on Owner Decision #4 on #877) | `WorkbookLetterTrace.tsx:128,143,186,203,239` (plays piano chime per dot/checkpoint, no letter voice yet) | Owner rule recorded on #877; audio recording verifying strokes don't spam sound |
| **2.3** | Answer position (L21 J p. 78 correct syllable always first vs L24 p. 90) | `not-started` | Not yet audited in data files | Audit table of correct index across all pages + varied stable positions on J p. 78 |
| **2.4** | Source checks (p. 81 `"El vive"`, L11 p. 36 blanks, `"Día"`, wording, Pepe/Mapi) | `not-started` (report first, fix only on owner yes) | Not yet compared against all printed scans | Side-by-side scan comparison report for owner sign-off (Decisions #8–#10) |
| **3.1** | Enlarge syllables, words, sentences, frequent-use words (incl. L21 J p. 76) | `not-started` | Live `bug1-6-p76-390.png` (current small sizing) | Before/after 390 & 1366 screenshots + circle alignment verified on accented/mid-word syllables |
| **3.2** | Enlarge `"haz un dibujo"` frame & sentence-writing area | `not-started` | Not yet measured vs source pages | Before/after screenshots matched against printed source page proportions |
| **3.3** | High-frequency words (L15 B p. 53 split) & empty chip (L22 C p. 81) | `fixed-live` (`PR #1337 ("Dec 22/23 review — evidence + fixes")`) | Live `p53-390.png` (`alto`, `con`, `bueno`), `p81-390.png` (0 empty chips/frames) | Already verified live; W4 re-verifies after resize |
| **3.4** | Same proportions/orientation every page; PC, laptop, tablet QA | `not-started` | Not yet audited across all viewports | QA matrix across phone, tablet, laptop, PC |
| **4.1** | Rotafolio Mm emphasis (`m` red, vowel black) + O, I, L5 title check | `not-started` | Not yet inspected at projected size | Side-by-side scan vs live projected screenshot for Mm, O, I, L5 `"La niña llorona"` |
| **4.2** | `"Modo demo activo"` overlay covers last row of examples in Rotafolio | `fixed-live` (Workbook phone `Cerrar ×`); `not-started` (Rotafolio projection controls) | Live `demo-panel-390-open.png` (Workbook only); Rotafolio projection not yet moved | Rotafolio projection screenshot showing controls outside/collapsed, last row unobstructed |
| **4.3** | R vs rr titles (L17 `"Rr"` vs L18 `"rr"`) in selector, projector, practice | `fixed-live` | Live `title-{list,lesson18,practice,presentar18}-{390,1366}.png`, `teacher-flipchart-L18-selector-{390,1366}.png` | Verified live on all 4 views (optional owner note on uppercase `"RR"` menu tile) |
| **4.4** | B poem `"Sube la bola"` (`"le"` check vs printed p. 33) | `fixed-live` (**verified matches printed book; Owner decided Dec 23: keep as printed, do not change**) | [`b-page-33-poem-crop.png`](proofs/phase0-20261223/b-page-33-poem-crop.png) (`page-035.jpg`, printed p. 33: stanza 1 no `"le"`, stanza 2 HAS `"le"`) | Verify line breaks against approved recording only when recording exists |
| **4.5** | Poem audio (`"audio: pendiente"`) + real teacher/student playback | `not-started` | Not yet tested in connected class | Playback test recording + letter-name/sound cue check while keeping texts readable |
| **4.6** | Poem assignment in connected class + one-click student access | `not-started` | Not yet tested in connected class | Connected-class assignment replay + click-count report for child access |

---

## 7. Owner Decisions Recorded & Queue

**Standing rule (Dec 23):**
- Every status, question, and proof link is posted as a comment on [GitHub issue #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877).
- Do not wait for chat replies. Check #877 for answers before each session.
- Decisions are only valid if posted as a comment from `ejnburrows-rgb`.

**Already decided (Dec 23):**
- **#1 Open browsing (`PR #1325 ("demo-only open Workbook navigation")`):** **Demo only.** Fix the `VITE_CRM_REVIEW` leak so signed-in students stay gated.
- **#2 Transition screen:** **Remove it.**
- **#3 `"Puntos"` (tap-the-dots) mode:** **Remove.** `"Libre"` default everywhere.
- **#7 Poem `"Sube la bola"` `"le"` (stanza 2 line 6):** **Keep as printed. Do not change.**

**Next decision (asked on #877):**
- **#4 Letter name vs phoneme tracing rule:** Should tracing play the letter **sound (phoneme)** or **letter name**, and how often? *(Recommendation: play the letter sound once when the child finishes tracing the full letter — never on every stroke — and keep the letter name separate on the Rotafolio/header. Note: currently `WorkbookLetterTrace.tsx` only plays piano chimes on each checkpoint/dot, not Gretel voice.)*

**Remaining queue (posted one at a time on #877 after Phase 0 gate):**
- **#5** What `"Listo"` attests to in free writing (blocks 1.9)
- **#6** `maíz` vs `elote` (blocks 2.1)
- **#8–#10** Source checks: p. 81 `"El vive"` accent, L11 p. 36 blanks, `"Día"` split (after W3 scan report)
- **#11** Stroke direction differences (after W1 scan report)
- **#12** `"deploy it"` per PR (after W6 verification)
- **Repo / infra reminders:** Clear GitHub Actions billing lock so automated checks resume; decide whether `vercel.json` should keep auto-publishing on merge (`git.deploymentEnabled: true`); listen to the 11 recorded vocabulary words (`iguana`, `cubo`, `tipi`, `zorro`, `yate`, `gaveta`, `aguja`, `globo`, `oreja`, `yayita`, `rana`); confirm whether Lesson 18 menu tile stays uppercase `"RR"` and whether dashed E/I/U example lines thicken from `3px` to `4.8px`.
