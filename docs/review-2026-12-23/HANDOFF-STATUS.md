# Handoff status

Every "Current status" line from the handoff, filled in on December 23, 2026. Evidence paths are inside `docs/review-2026-12-23/`.

## Header

| Line | Value |
|---|---|
| Main | `20cd250b62f9982e49e1677b4d74f03df52b62cc` |
| Production | `20cd250b62f9982e49e1677b4d74f03df52b62cc`, from GitHub's deployment record `8714439631`; not opened in a browser |
| Live compared with main | LIVE = MAIN |
| `vercel.json` deploymentEnabled | `true`: a merge publishes by itself. The repo's own policy check says it must be off, so that check fails on main and here |
| GitHub checks | Not running: "The job was not started because your account is locked due to a billing issue." [Run 50702878454](https://github.com/ejnburrows-rgb/cartilla-de-gretel/actions/runs/50702878454) |
| Branch | `arena/17b886db-cartilla-de-gretel`. The handoff asked for `review/dec23-fixes-<agent>`; this workspace is locked to one branch name |
| Draft PR | https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1337 |

## Section 2: defects

| Defect | Current status | Commit | Evidence |
|---|---|---|---|
| 2.1 Disappearing pencil lines | Fixed on this branch, not live | `1f892754` | `evidence/2.1-lines/` |
| 2.2 Limpiar leaves the eraser on | Fixed on this branch, not live | `66246ef9` | `evidence/2.2-limpiar/` |
| 2.3 Circles cut letters | Confirmed. Mockup only, no app change. Waiting for the owner | – | `evidence/2.3-circle-mockup/` |
| 2.4 Celebración final too early | Fixed on this branch, not live | `cd401e17` | `evidence/2.4-celebration/` |
| 2.5 Unearned credit | Confirmed on today's code: Lesson 21 unfinished and Lesson 24 with zero pages were both credited. #1325 stops it. Not fixed here, because the handoff assigns it to #1325 | – | `evidence/3-pr1325/` |
| 2.6 Demo panel cannot be closed | Fixed on this branch, not live | `82736499` | `evidence/2.6-demo-panel/` |
| 2.7 Lesson 18 title | Fixed on this branch, not live | `6a286102` | `evidence/2.7-title/` |

## Section 3: #1325 and `07a743b9`

| Line | Current status |
|---|---|
| Rebases onto main | Yes, 7 of 7 commits, no conflicts. Done on a private copy |
| Visitor opens Lesson 21 page 76 unfinished | Yes: `evidence/3-pr1325/pr1325-visitor-390.webm` |
| Work survives back and refresh | Yes, same recording |
| Signed-in stays gated | **Only with `VITE_CRM_REVIEW=false`** (`signed-in-stays-gated-390.webm`). With the shipped setting the pages open (`signed-in-shipped-setting-390.webm`) |
| Production setting | The code says production never sets it (`vite.config.ts:98`), which means open for every visitor. The hosting account was not readable |
| 45 instruction recordings | Still off; none requested during the visitor journey |
| Together with this branch | Two small conflicts and one test line, solved on a throwaway copy: `evidence/3-pr1325/README.md` |
| `07a743b9` | Branch `work/freepages-20261222`, by `ejnrcgplm`, December 22, 2026 14:21 −05:00, no PR, [preview](https://cartilla-de-gretel-jchms5nh0-ejns-projects-1b938dd2.vercel.app) not opened. Credit at `src/routes/cartilla/-leccion-view.tsx:247`, already on main. Not reachable from live. Not used |

## Section 4: words and frames

| Line | Current status | Evidence |
|---|---|---|
| Page 53 as three words | Fixed, plus pages 29, 33, 37, 45. Commit `08f54f0c` | `evidence/4-link-words/` |
| Empty frames, pages 77 and 81 | Fixed, plus pages 65, 69, 85, 89; page 57 unchanged. Commit `62e00629` | `evidence/4-empty-frames/` |
| Page 81 "El" accent | Not changed. Owner decides | – |
| Pages 33, 36, 78, 90 | Not changed (`src/data/page-layouts.json` is untouched) | – |

## Section 5: sound

| Line | Current status |
|---|---|
| Page 14 iguana example | Confirmed silent; page 13 plays. The other three example pictures are silent too: `evidence/5-picture-sounds/README.md` |
| Listening list | All 11 files exist and are linked. Nobody listened to them here. Owner to listen |

## Sections 6 to 8

| Line | Current status |
|---|---|
| Any observation reclassified? | None turned out wrong. Four are wider than reported: see "Changes to what the review said" in `REPORT.md` |
| Infrastructure | Billing lock still stops GitHub checks. Automatic publishing is on. Vercel makes a preview for each push; this branch made no production build. The second project, `cartilla-miro-sync`, fails on main too |
| Not-inspected list | Still not inspected: live site, real devices, pinch-zoom, speech recognition, tablet and projector, Linear P-EMI-1 (not connected), items 1.5, 2.2, 3.1, 3.2, 4.1. Production page-access setting: read from code only |

## Tests

| Check | Result |
|---|---|
| Full test suite | 2,340 passed, 2 expected to fail, 0 failed (main: 2,315 passed) |
| New browser checks | 24 passed, 0 failed |
| Existing browser checks on the same screens | 13 passed, 10 failed; the same 10 fail on untouched main here (`evidence/existing-browser-tests-vs-main.txt`) |
| Type check | No errors |
| Repo policy check | Fails only on automatic publishing being on, same as main |

## Section 11

The full requirement table is in `REPORT.md`. The numbered list 1.1–4.6 was not fully available when it was written, so items without their text are marked ⚪, not guessed.
