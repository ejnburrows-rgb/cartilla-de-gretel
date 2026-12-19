# Agent handoffs: Gretel Tutor demo

There is one branch for all work: `feat/gretel-tutor-l1-3` ([PR #1073](https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1073)). **Do not create other branches.** Pull before you start, commit small, and push often. Everything you produce goes into this repo so every other agent can see it. Leave nothing only on a local machine. Keep the repo tidy: update existing docs and proof folders instead of adding new ones.

Private voice masters and children's recordings never go into Git.

Status labels for Emilio: DONE and live / DONE but not live / WAITING / NOT TESTED.

---

## 1. Codex: Gretel's board performance (writing and erasing)

**Owner complaint:** "Image quality is trash. When she is writing or erasing, she gets disfigured."

**Current state** ([board review](../proofs/tutor-board-2026-11-28/README.md)):
- The filmed pickup, wipe and return use `classroom-review/board-performance-v1.webm`, with the felt tracked in `board-performance-v1.felt.json`. The face comparison matches the source pixel for pixel, and no chalk is left on the board on return.
- **WAITING:** a clean filmed chalk stroke and underline. In the current film the letter and underline appear as held examples, and the chalk tip is visibly apart from them. Small phone tiles also make the chalk hard to read.

**Source footage:** the two clean Google Flow takes are in [`board-flow-refs/source/`](board-flow-refs/source/). Reference plates and the e/ma motion guides are in [`board-flow-refs/`](board-flow-refs/). The shot list and prompts are in [GOOGLE-FLOW-PRODUCTION-KIT.md](GOOGLE-FLOW-PRODUCTION-KIT.md).

**Root causes of the earlier disfigurement.** Never reintroduce any of these:
1. Source clips with a baked "a", a baked underline and chalk dust.
2. Painting slate over bright pixels inside a fixed box. It ate holes in her hand and stamped green squares on the board.
3. A geometry mesh that reached her face and warped her nose, chin and hair.
4. Bending one still frame to fake the writing hand.

**Do next:**
1. Generate the writing takes in Google Flow, following the production kit.
   - Use first-frame/last-frame conditioning from the reference plates.
   - Every prompt needs: torso-up medium shot, locked camera, **no letters on the board**, painted storybook style, the same Gretel (red bow, orange-striped sleeves, blue embroidered pinafore, warm window light).
   - Use image generation only to repair or extend plates. Reject any frame with a warped face, extra fingers or a changed costume.
2. Track the chalk tip frame by frame, the same way the felt is tracked (see `classroom-chalk-track.ts`). Reveal the code-drawn lesson letter exactly under the tip, for every target in all 24 lessons, with correct accents.
3. Make the chalk readable on phone tiles. Gretel stays torso-up in Llamada, Dividida, Rotafolio picture-in-picture (movable and resizable) and Práctica.
4. Prove it from real app playback, not the source clips:
   - Lesson 4 `e` and Lesson 7 `ma`, at desktop and phone size, in all 4 layouts.
   - Run `scripts/verify-tutor-board-layouts.mjs`, `verify-tutor-exchange.mjs` and `verify-tutor-vowels.mjs`, plus the build.
   - Make desktop and labelled simulated-phone recordings with sound, both starting at the Demo selection.
   - Update the existing board review folder rather than creating a new one.

**Never:** merge, deploy to production, spend money, use synthetic voice, change the approved recordings or lip-sync timing, edit `OwnerPhotoPencilSvg.tsx` / `WorkbookPencilMark.tsx`, or use the rejected audio and art listed in the deduplicated takes list.

---

## 2. Parallel polish run (several agents on this same branch)

Each agent owns only its files. If you need a change in another lane's file, post the patch in #877 instead of editing it. Before every push: `git pull --rebase`, then `pnpm verify:policy`, `pnpm typecheck`, `pnpm test` and the lane's specs. Run Playwright with `PLAYWRIGHT_OPEN_ACCESS_ONLY=1 ... --project=chromium`.

**All 24 lessons stay unlocked in Demo Mode.** Children can turn pages forward and back without finishing activities. Never add a completion gate.

**Measured on 2026-11-28, on `e1a6d039` before the board commits. Re-run on the current head first.**
- `verify-tutor-pages.mjs` passed. All 150 pages with source files (88 Workbook + 62 Flip Chart) open with navigation on desktop and phone. WB-086/087 are missing from the source PDF and are skipped. Never invent them.
- 25 specs passed: page-turn frames, tablet drag and spring-back, projector hand modes, route health, and audio preflight.
- 5 specs failed:

| Lane | Failing spec |
|---|---|
| Workbook | `lesson-page-turn-proof.spec.ts:14`: corner tap, buttons and keyboard turns at 1280×900 |
| Workbook | `lesson-page-turn-proof.spec.ts:183`: a reduced-motion drag leaves the page unchanged (stayed on page 1) |
| Flip Chart | `flipchart-corner-flip.spec.ts:144`: Lesson 3 `easelZoom` is false where the test expects true, but the test title says "zero zoom". Check the approved spec before changing the code or the test. |
| Accessibility | `accessibility-preflight.spec.ts:90`: welcome screen and keyboard reachability |
| Accessibility | `accessibility-preflight.spec.ts:227`: progress and report controls focus |

**Lanes and owned files:**
1. **Accessibility:** shared UI, focus and ARIA outside the Tutor board. Keyboard access everywhere, Spanish accessible names, page numbers announced on turn, WCAG AA contrast, touch targets of at least 44 px, and reduced motion. Add axe checks for `/cartilla/lecciones`, `/cartilla/cuaderno`, `/cartilla/presentar/7` and `/tutor/4`.
2. **Workbook:** book and page-turn components. Next and back by button, key, corner and swipe. Resume returns to the last page. The page-curl sound (`page-turn.mp3`, `page-turn-soft.mp3`) plays once per turn, mute works, and double-clicks don't stack sounds.
3. **Flip Chart:** presenter components. All 62 sheets in both hand modes, on the projector, tablet and phone. The turn sound plays once. Lesson 3 keeps the approved 2000 ms turn.
4. **Tutor layout (not the board):** `TutorCallShell.tsx`, `TutorTargetWord.tsx`, `TutorPracticeHost.tsx`. No word is ever cut off, at any viewport, with the transcript open or closed. Friendly Spanish messages when the mic or camera is denied. Exit and resume work.
5. **Audio and offline:** `vite-tutor-pack.ts` and the service worker. Zero audio 404s. Lesson 4 works offline with the server stopped. Don't change any recording.
6. **Asset hygiene:** list the unapproved `*-candidates/` folders that ship under `public/`. Move them out only after Emilio approves.
7. **Integrator (last):** re-run everything on the branch head. Record desktop and simulated-phone walkthroughs with sound. Give Emilio one plain-English summary, plus what is WAITING on him: audio approvals, Workbook 86–87, the privacy decision, a preview build, and production approval.
