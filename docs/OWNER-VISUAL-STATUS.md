# OWNER VISUAL STATUS — LA CARTILLA DE GRETEL

**Repository:** `https://github.com/ejnburrows-rgb/cartilla-de-gretel`  
**Authoritative Execution Issue:** [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877)  
**Official Pencil Cursor Spec:** [PENCIL-CURSOR-SPEC.md](../PENCIL-CURSOR-SPEC.md) (Approved 2026-11-18, locked 2026-11-21)  
**Production URL (Live):** [https://cartilla-de-gretel-psi.vercel.app](https://cartilla-de-gretel-psi.vercel.app)  
**Production Alias:** [https://cartilla-de-gretel-ejn.vercel.app](https://cartilla-de-gretel-ejn.vercel.app)  
- **Last Checked Date:** 2026-12-17 (this session's code changes and viewport evidence; full release state not rechecked)
- **Canonical Main Branch:** `main` (`5e1c8378`; base of the current review change)
- **Latest Production Evidence:** The exact currently served revision is **NOT TESTED**. The older recorded value `3c559eea` is historical and does not prove today's production alignment. No deployment was made for this work.
- **Current Review Change:** [Commit `df2a2ba1`](https://github.com/ejnburrows-rgb/cartilla-de-gretel/commit/df2a2ba19cf00abf401b19f311d13978f43ec78f) on `fix/teacher-ojo-practice-20261217`; pushed, not merged.
- **Branch Check:** `main` and the active review branch are known. Other active-development, awaiting-review, approved, blocked, and obsolete branch groups are `NOT TESTED`; GitHub returned 100 branch records and 93 open pull requests, not a complete inventory.
- **Authoritative Status Record:** [Issue #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877); this document mirrors verified facts, not historical assumptions.

---

## 1. Complete Repository & Release Map

```text
PROJECT → main 5e1c8378 → Workbook | Flip Chart | art/audio | games | website
          └─ review branch df2a2ba1 (pushed; not merged)
Active review: `fix/teacher-ojo-practice-20261217`; other branch purposes/statuses: NOT TESTED
Other groups (active development, awaiting review, approved, blocked, obsolete): NOT TESTED; 100 branch records/93 open PRs returned, not a complete inventory
⚠ Production alignment: NOT TESTED. The last recorded revision `3c559eea` predates `main` `5e1c8378`; the exact currently served revision is unknown.
```

**BOARD 2 — This session's work map**

```text
Request → teacher guidance + approved “ojo” label/art + practice text contrast
        → isolated review branch → focused tests and worker checks passed
        → mobile/desktop screenshots and #877 checkpoint saved
        → merge/deployment: not performed; full live-site behavior NOT TESTED
```

- **Proof:** [#877 checkpoint](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877#issuecomment-7807437460) · practice screenshots [mobile 390×844](https://github.com/ejnburrows-rgb/cartilla-de-gretel/blob/fix/teacher-ojo-practice-20261217/docs/proofs/practice-ojo-mobile-final-390x844.png) and [desktop 1366×768](https://github.com/ejnburrows-rgb/cartilla-de-gretel/blob/fix/teacher-ojo-practice-20261217/docs/proofs/practice-ojo-desktop-1366x768.png) · teacher copy [regression test](https://github.com/ejnburrows-rgb/cartilla-de-gretel/blob/fix/teacher-ojo-practice-20261217/src/lib/__tests__/gretel-teacher-kb.test.ts) and [resource-order test](https://github.com/ejnburrows-rgb/cartilla-de-gretel/blob/fix/teacher-ojo-practice-20261217/src/content/teacher-resources.test.ts). Teacher-guidance screenshots were inspected in chat, but are not included in the published proof files.

---

## 2. Official Pencil, Eraser & Layout Standard (Permanent Lock — Never Revert)

- **Cursor / Writing Pencil (`74ccee59` / `9b379ad2`):** Exact owner-selected photographic sharpened wooden pencil (`public/cartilla/images/ui/owner-pencil-tip.svg` + `OwnerPhotoPencilSvg.tsx`, `600×497`, transparent background, sharp graphite point at exact `(0, 0)` hotspot) with seamless photographic yellow barrel (`op-barrel-pat`, `overflow="visible"`) extending continuously past all Desktop (`1366×768`), Phone (`390×844`), and Projector (`1920×1080`) edges — zero gap.
- **Rotated Macro Eraser End (`OwnerPhotoEraserSvg`):** Same zoomed-in `600×497` macro close-up scale (`252×209` desktop / `168×139` mobile) and `45°` down-right orientation rotated onto **just the pink rubber eraser dome + brushed silver metallic ferrule** at exact `(0, 0)` hotspot, joined seamlessly to the same photographic yellow hexagonal barrel (`OWNER_PENCIL_BARREL_TILE_DATA_URI`, `overflow="visible"`) extending off the page/viewport edges with zero gap during wrong-answer rubbing (`3.5 s`, `12` pink crumbs) and manual canvas erasing. Small/skinny full pencils, `owner-eraser.svg`, `pencil-cursor.svg`, `HdSchoolEraser.tsx`, and `PinkEraserBlock` are permanently deleted and blocked by `pnpm verify:policy`.
- **Full Workbook Page 7:** All 16 pictures (4×4 grid) render together on one page with zero `8+8` split buttons (`pnpm verify:policy` enforces this).
- **Locked Option A Styles (Lessons 1–24):** Workbook `curl=a` corner lift (no specular highlight) and Teacher Flip Chart Candidate A (`2000 ms` top-bound spiral flip) are the sole production defaults.

---

## 3. Seven Product Areas Status

1. **Book Cover & Opening:** `NOT TESTED` in this session; no changes.
2. **Student Workbook:** `DONE but not live` — the two approved single-eye positions use the owner-approved `ojo` label and `ojo.png`. Pages `86–87` remain excluded. Broader workbook behavior was not retested.
3. **Teacher Flip Chart:** `NOT TESTED` in this session; no changes.
4. **Artwork & Motion:** `NOT TESTED` beyond the approved `ojo.png` reference; broader page-by-page fidelity and motion were not checked.
5. **Gretel Voice & Tutor:** `DONE but not live` for the teacher-guidance text only — the methodology now follows the lesson sequence and Payaso Chano lists M, P, S. Live voice and Tutor behavior are `NOT TESTED`.
6. **Games & Activities:** `DONE but not live` for practice text contrast. The mobile screenshot shows game controls partly clipped at the right edge; this separate layout issue was left out of scope. Full gameplay is `NOT TESTED`.
7. **Website & Publication:** `WAITING` — the review branch is pushed but not merged or deployed. Exact production revision and current live behavior are `NOT TESTED`.

---

## 4. Next Milestones (Authoritative Queue on [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877))

1. Obtain independent technical review of the exact review-branch commit before considering integration.
2. Keep the requested corrections unmerged and undeployed until the owner separately authorizes those actions.
3. Continue the remaining product acceptance checks from current #877 evidence; use live screenshots or recordings before changing any area to `DONE and live`.
