# Dec 22/23 review: report

Checked December 23, 2026 against main `20cd250b`. Nothing here is live. **Merging to main publishes by itself**, so the merge is the owner's yes.

**Bottom line.** The seven approved fixes are done on this branch, each with before and after pictures and a test that failed before the fix. The unearned lesson credit is real on today's code; #1325 (open pages for the Demo) fixes it, but with the shipped setting #1325 also opens every page for every visitor, so it needs one owner decision first. The circle redesign, the silent example pictures and the wording questions are untouched and wait for the owner.

**Status colours:** 🟢 fixed on this branch with committed proof, not live · 🔴 confirmed problem, not fixed · 🟡 partly checked · 🔵 waiting for the owner · ⚪ not checked

## Requirement table

Paths are inside `docs/review-2026-12-23/evidence/`.

| Item | Requirement | Status | Evidence | Owner decision | Remaining |
|---|---|---|---|---|---|
| 1.1–1.2 | Match lines stay after the finger lifts (pages 11, 14, 17; page 8 as the control) | 🟢 | `2.1-lines/` | Yes to publish | Merge |
| 1.3 | Limpiar gives the pencil back (pages 51, 78) | 🟢 | `2.2-limpiar/` | Yes to publish | Merge |
| 1.4 | Item text not available, see note 1 | ⚪ | – | – | Send the item text |
| 1.5 | Listed in the handoff as not inspected; item text not available | ⚪ | – | – | Send the item text |
| 1.6 | Syllable circles cut through letters (pages 20, 48, 76, 84) | 🔵 | `2.3-circle-mockup/` | **Approve the mockup or not** | Build only after a yes |
| 1.7, 1.8 | Item text not available | ⚪ | – | – | Send the item text |
| 1.9 | Celebración final only at 24 of 24 | 🟢 | `2.4-celebration/` | Yes to publish | Merge |
| 2.1–2.x | Item text not available (2.2 was listed as not inspected) | ⚪ | – | – | Send the item text |
| 3.1–3.x | Item text not available (3.1 and 3.2 were listed as not inspected) | ⚪ | – | – | Send the item text |
| 4.1, 4.2 | Item text not available (4.1 was listed as not inspected) | ⚪ | – | – | Send the item text |
| 4.3 | Lesson 18 no longer repeats the Lesson 17 title | 🟢 | `2.7-title/` | Yes to publish. The Lesson 18 tile still shows a big "RR", because every tile uses capitals. Keep it? | Merge |
| 4.4–4.6 | Item text not available | ⚪ | – | – | Send the item text |
| Demo panel | Cerrar can be pressed at 360, 390 and 430 | 🟢 | `2.6-demo-panel/` | Yes to publish | Merge |
| Unearned credit | No lesson credit without the work | 🔴 on today's code, fixed inside #1325 | `3-pr1325/` | How #1325 goes live (question 1) | Merge #1325 after the decision |
| Page 53 words | "alto", "con", "bueno" one by one; same on 29, 33, 37, 45 | 🟢 | `4-link-words/` | Yes to publish | Merge |
| Empty frames | No empty yellow frame (pages 77, 81, and also 65, 69, 85, 89) | 🟢 | `4-empty-frames/` | Yes to publish. The printed book has an empty box there; hiding it follows page 57 | Merge |
| Page 14 iguana | Example picture says nothing | 🔴 confirmed | `5-picture-sounds/` | May I make example and answered pictures speak? | Small code fix after a yes |
| Page 81 "El" accent | Follow the print or correct it | 🔵 | – | Owner | – |
| Pages 33, 36, 78, 90 | Must stay as they are | 🟢 unchanged | the branch does not touch `src/data/page-layouts.json` | – | – |

**Note 1.** While finishing I had the handoff's detailed sections but no longer its numbered list 1.1–4.6. I did not guess what those items say. The topics I do have without a number are under "Owner questions".

## What each fix changed

| Fix | Before | After | Test: before → after |
|---|---|---|---|
| Match lines | Perfectly straight lines were 0–4% visible after release; the answer still saved | 100% visible on all four pages, both sizes, normal and Ampliar, and after a refresh. Slanted lines are identical. No slowdown measured | unit 1 failed → passed; browser 12 failed → 12 passed |
| Limpiar | The eraser stayed on and the next stroke drew nothing; on page 51 it survived a refresh | Pencil is back at once and after a refresh. Covers every drawing and writing box | unit 2 failed → passed; browser 4 failed → 4 passed |
| Celebración final | Opened at 1 of 24 and at 20 of 24. A child who finished another lesson last never saw it | Opens only at 24 of 24, whichever lesson is last | unit 2 failed → passed; browser 3 failed → 4 passed |
| Demo panel | Part of Cerrar that can be pressed: 360 100%, **390 0%**, 430 33%, laptop 100%. At 390 and 430 the press turned the page back | 100% at all four sizes, no page turn, arrows work | browser 2 failed → 4 passed |
| Lesson 18 title | "La consonante Rr" twice; the book bar read "RRrr" | "La consonante rr" in the lesson menu, practice, flipchart and review | unit 1 failed → passed |
| Link words | One pill, "alto con bueno" | One pill per printed word; pages with one word are identical | unit 5 failed → 11 passed |
| Empty frames | Six pages with an empty yellow frame | None | unit 6 failed → 7 passed |

## Changes to what the review said

- **Match lines:** also true for the example line on page 14, not only the child's lines.
- **Limpiar:** affected every drawing and writing box, not only pages 51 and 78.
- **Celebración final:** also failed the other way, by not opening for a child who finished in another order.
- **Iguana on page 14:** the recording is fine to play. The example pictures on pages 8, 11 and 17 are silent as well, and any picture goes silent once it is answered.
- No reported defect turned out to be wrong.

## Risk of doing the same work twice

| PR | What it is | Overlap with this branch |
|---|---|---|
| #1325 | Open pages for the Demo, no unearned credit | Rebases onto main cleanly. **Conflicts with this branch in two small places** in `-leccion-view.tsx`, and one line in its own test. Solved and tested on a throwaway copy: `3-pr1325/README.md` |
| #1299 (and the older #1258) | Faster picture lookup while drawing lines | Same file as the match-line fix, different change. It already conflicts with main |
| #1309–#1319 | The November pencil and eraser work, the 16-picture page 7, two games | All merged and live. Not repeated here |
| `07a743b9` | The change the owner did not order | Not live, not used |

## Friday, December 25

**Ready for a yes:** this branch (seven fixes).
**Needs one answer first:** #1325, question 1 below.
**Best order:** this branch first, then #1325 with the solved conflicts.
**Can only be done by the owner:** clear the GitHub billing lock (no automatic checks run until then); open the preview on a real phone; listen to `iguana.mp3`.

## Owner questions

1. **#1325:** should every visitor be able to open every page? With the shipped setting the app treats everyone as a visitor, signed-in children included. If the answer is "Demo only", #1325 needs a change before it merges.
2. **Circles:** approve the mockup? The circled syllable moves slightly away from the rest of the word.
3. **Silent pictures:** should the example picture and already answered pictures speak when tapped?
4. **Iguana:** please listen to the recording yourself, plus cubo, tipi, zorro, yate, gaveta, aguja, globo, oreja, yayita, rana.
5. **Lesson 18 tile:** keep the big "RR", or "rr" like the book?
6. Still open from the handoff, nothing changed: the accent on "El" (page 81), the extra "le" in the page 33 poem, elote or maíz, removing "punto", the transition text, the letter name or sound rule, what "Listo" means, the Lesson 11 page 36 blanks, the "Día" split, and whether merges should keep publishing by themselves.

## Found along the way, not fixed

- Page 11 abrigo is silent; its recording exists but this picture is not linked to it. Page 17 oso is silent when tapped during a blink. Details: `5-picture-sounds/README.md`.
- The coloring blocks have the same Limpiar gap: clearing does not give the pencil back (`src/cartilla/interactions/usePaintCanvas.ts`, `clearAll`). Read in the code, not tested on screen.
- `src/components/cartilla/TraceLetterToPicture.tsx:166` uses the same shadow that hid the straight lines. Read in the code, not seen failing.
- The second Vercel project, `cartilla-miro-sync`, fails to build on main too. This branch did not cause it.

## Not checked

| Item | Why |
|---|---|
| The live site and the Vercel previews | This workspace cannot reach `vercel.app`. All pictures come from the same code running here |
| Real phones, tablet, projector, pinch-zoom | Only phone-size and laptop-size browser windows |
| Speech recognition | Switched off in these tests; the test browser crashes with it on |
| How any recording sounds | Needs a person |
| Linear P-EMI-1 | Linear is not connected here |
| The hosting account's settings | Not readable from here. The code says production never sets the page-access setting (`vite.config.ts:98`) |
| Items 1.5, 2.2, 3.1, 3.2, 4.1 | Still not inspected |

## Tests

Full suite: 2,340 passed, 2 expected to fail, 0 failed (main: 2,315 passed). New browser checks: 24 passed. Ten existing browser checks fail here, and the same ten fail on untouched main in this workspace. Details: `final-tests.txt` and `existing-browser-tests-vs-main.txt`.
