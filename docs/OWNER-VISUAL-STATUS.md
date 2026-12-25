# OWNER VISUAL STATUS — LA CARTILLA DE GRETEL

## December 25, 2026 · Preview only

[Workbook](https://cartilla-de-gretel-82wvpub8c-ejn.vercel.app/prototypes/page-views) · [Tutor](https://cartilla-de-gretel-82wvpub8c-ejn.vercel.app/tutor) · [Tested build](https://github.com/ejnburrows-rgb/cartilla-de-gretel/commit/23b86bf73ff7d2a49e5f8d83d8fe379a9c3e10dd)

| Project | Verified | Open |
|---|---|---|
| Main and production | cc792b81 unchanged | Release withheld |
| Preview | Vercel READY, 2,340 tests passed, 2 expected failures | No physical-device certification |
| Tutor | 24 classrooms opened, 157/898 items report audio | Voice gaps, microphone and disconnected restart tests |
| Flipchart | Sheets 3–62 opened across all 24 lessons on 679af156 | Sheets 1–2 are catalogued under lesson 0 |

| Session checks | Outcome |
|---|---|
| Workbook | 9 pages × 2 modes × 7 sizes. Page 6 retained ink across navigation and rotation in 679af156. |
| Audio | 37/40 picture names mapped. Exact ojo, elote and caramelo missing. No substitutions. |
| Art | Compared 14 pairs. Larger aro, uniforme and elefante selected. Eleven designs retained. |
| Offline | 464/464 files, 71.9 MB and 24/24 lessons reported ready in the preview browser. |
| Editorial | Page 20 accepts mí in mío but excludes final má and mí in mamá and Mimí. Key preserved for review. |

## Preview only • December 24, 2026

| Project | Main | Production | Release |
|---|---|---|---|
| La Cartilla de Gretel | cc792b81 | cc792b81 | Unchanged |

| Review | Scope | Location | Evidence |
|---|---|---|---|
| Color workbook | Pages 1–6 and 20–22, two modes | preview/gretel-color-9-pages-20261224 | [First verified preview](https://cartilla-de-gretel-rkkbv2imh-ejn.vercel.app/prototypes/page-views) · scoring and navigation checked |
| Voice recovery | Five isolated vowels used for printed vowel models | Same preview branch | [Source windows and authorization](https://github.com/ejnburrows-rgb/cartilla-de-gretel/blob/803d851920a6a04c8d56725e38b6564cb248f330/docs/tutor/recording/ISOLATED-VOWELS.md) · 5 original blobs preserved |

Changes remain for preview only. No product release approval. Older snapshots follow.

**Repository:** `https://github.com/ejnburrows-rgb/cartilla-de-gretel`  
**Authoritative Execution Issue:** [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877)  
**Official Pencil Cursor Spec:** [PENCIL-CURSOR-SPEC.md](../PENCIL-CURSOR-SPEC.md) (Approved 2026-11-18, locked 2026-11-21)  
**Production URL (Live):** [https://cartilla-de-gretel-psi.vercel.app](https://cartilla-de-gretel-psi.vercel.app)  
**Production Alias:** [https://cartilla-de-gretel-ejn.vercel.app](https://cartilla-de-gretel-ejn.vercel.app)  
**Last Checked Date:** 2026-11-21  
**Canonical Main Branch:** `main` (`3c559eea` — PRs `#1316`, `#1317`, `#1318`, `#1319`)  
**Live Vercel Production:** `dpl_2mPdaWjZvBsypz61U6KCk5gej8Uh` (`READY`, `main` `3c559eea`, all 244/244 Vitest test files passed; `vercel.json` keeps `git.deploymentEnabled: false`).  
**Ledger Note:** `docs/COMPLETION_LEDGER.csv` does not exist on `main`; this document and `public/review/owner-decisions-locked-b.json` are the active status records.

---

## 1. Complete Repository & Release Map

```mermaid
flowchart TD
    SPEC["OFFICIAL SOURCE OF TRUTH (Locked in AGENTS.md §8a + verify:policy)<br/>Cursor: Nov 1 @image1 photo + seamless edge barrel (zero gap)<br/>Eraser: Macro rotated pink eraser + silver ferrule + same photo barrel (zero gap)<br/>Page 7: Full 16-picture 4x4 page (no 8+8 split)"]
    FC["TEACHER FLIP CHART — OWNER DECISION 'A FOR ALL'<br/>Candidate A (2000ms 5-stop top-spiral) Locked Default<br/>Review-only Candidate B via ?flip=b&sheets=4,5,6,7"]
    LIVE["main (3c559eea) = Live Vercel Production (READY)<br/>Verified live on Desktop 1366x768 & Phone 390x844"]

    SPEC --> LIVE
    FC --> LIVE
```

---

## 2. Official Pencil, Eraser & Layout Standard (Permanent Lock — Never Revert)

- **Cursor / Writing Pencil (`74ccee59` / `9b379ad2`):** Exact owner-selected photographic sharpened wooden pencil (`public/cartilla/images/ui/owner-pencil-tip.svg` + `OwnerPhotoPencilSvg.tsx`, `600×497`, transparent background, sharp graphite point at exact `(0, 0)` hotspot) with seamless photographic yellow barrel (`op-barrel-pat`, `overflow="visible"`) extending continuously past all Desktop (`1366×768`), Phone (`390×844`), and Projector (`1920×1080`) edges — zero gap.
- **Rotated Macro Eraser End (`OwnerPhotoEraserSvg`):** Same zoomed-in `600×497` macro close-up scale (`252×209` desktop / `168×139` mobile) and `45°` down-right orientation rotated onto **just the pink rubber eraser dome + brushed silver metallic ferrule** at exact `(0, 0)` hotspot, joined seamlessly to the same photographic yellow hexagonal barrel (`OWNER_PENCIL_BARREL_TILE_DATA_URI`, `overflow="visible"`) extending off the page/viewport edges with zero gap during wrong-answer rubbing (`3.5 s`, `12` pink crumbs) and manual canvas erasing. Small/skinny full pencils, `owner-eraser.svg`, `pencil-cursor.svg`, `HdSchoolEraser.tsx`, and `PinkEraserBlock` are permanently deleted and blocked by `pnpm verify:policy`.
- **Full Workbook Page 7:** All 16 pictures (4×4 grid) render together on one page with zero `8+8` split buttons (`pnpm verify:policy` enforces this).
- **Locked Option A Styles (Lessons 1–24):** Workbook `curl=a` corner lift (no specular highlight) and Teacher Flip Chart Candidate A (`2000 ms` top-bound spiral flip) are the sole production defaults.

---

## 3. Seven Product Areas Status

1. **Book Cover & Opening:** `DONE and live` (Verified on production `3c559eea`).
2. **Student Workbook (90 pages, Lessons 1–24):** `DONE and live` (Live on `3c559eea`: full 16-picture Page 7, locked `@image1` photo writing pencil + macro rotated pink eraser, Option A `curl=a` default, Desktop/Tablet/Mobile/Projector layout clearance, `page-turn-soft.mp3` + mute stop + rapid-tap audio fix; pages `86–87` remain permanently `SOURCE_BLOCKED`).
3. **Teacher Flip Chart (62 HD sheets):** `DONE and live` (Live on `3c559eea`: Candidate A `2000 ms` 5-stop top-spiral turn locked as production default; review-only Candidate B via `?flip=b&sheets=4,5,6,7` with per-sheet lesson labels).
4. **Artwork & Motion:** `WAITING` (90-page `/revision#art` circled audit showing replacement candidates alongside current art is `DONE and live`; waiting on owner's Nov 19 Windows PC artwork folder + rebuilding 3 stale `*-alive.svg` animations: `wb-p1/abeja`, `p006-elefante`, `vocal-a/abeja`; 3 Page 16 crops `pez`/`traje`/`arco` pending layout wiring).
5. **Gretel Voice & Tutor:** `WAITING` (`AUDIO_POLICY.allowTts: false`; Tutor `#1073` untouched; waiting on 59 human voice clips + 24 lesson narrations + 1 Gretel welcome MP4).
6. **Games & Activities (12 games):** `DONE and live` (11/12 live and working on desktop and phone; `Mariposas` untouched; `completar-palabras` stays `WAITING` on owner answer keys).
7. **Website & Publication:** `DONE and live` (`main` `3c559eea` = live Vercel `dpl_2mPdaWjZvBsypz61U6KCk5gej8Uh`, verified live on Desktop `1366×768` and Phone `390×844` with 0 errors and 0 horizontal overflow).

---

## 4. Next Milestones (Authoritative Queue on [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877))

1. **Rebuild 3 Stale Living-Motion Files:** Re-check coordinates and rebuild `wb-p1/abeja.svg`, `p006-elefante.png`, and `vocal-a/abeja.webp` via `scripts/living-motion/` and present on `/revision`.
2. **Integrate Owner Nov 19 PC Artwork Folder & Page 16 Crops (`pez`, `traje`, `arco`):** Place all replacement candidates on `/revision#art` for owner A/B approval before going live.
3. **Incorporate Owner Human Voice & Gretel Welcome Video Drops:** 59 human voice MP3s + 24 lesson narrations + 1 Gretel welcome MP4 loop (zero TTS).
