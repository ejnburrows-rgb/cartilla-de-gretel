# Phase 0 — facts, checked Dec 23, 2026

Every line below was read from Git, GitHub or the code on this date. Anything that could not be checked says so.

## Header block

| Fact | Value | How it was checked |
|---|---|---|
| Main | `20cd250b62f9982e49e1677b4d74f03df52b62cc` ("remove remaining browser TTS fallback", PR #1336: the last clean-up that removed the computer voice) | `git rev-parse origin/main` |
| Production | `20cd250b62f9982e49e1677b4d74f03df52b62cc` | GitHub deployment record `8714439631`, 2026-12-21 00:53 UTC, state "success" |
| Live compared with main | **LIVE = MAIN, by deployment record only.** The live site itself was not opened; this workspace cannot reach `vercel.app` | see "Not checked" below |
| Automatic publishing | `vercel.json` → `git.deploymentEnabled: true`. **A merge to main publishes by itself.** `docs/OWNER-VISUAL-STATUS.md` still says `false` and is out of date | `vercel.json` |
| GitHub checks | **Not running.** "The job was not started because your account is locked due to a billing issue." | [run 50702878454](https://github.com/ejnburrows-rgb/cartilla-de-gretel/actions/runs/50702878454), Dec 21. This was still the newest run on Dec 23 before this branch was pushed |
| Branch | `arena/17b886db-cartilla-de-gretel` | The handoff asked for `review/dec23-fixes-<agent>`. This workspace is locked to one pre-named branch, so the name differs. It is still one new branch, cut from current main |
| Draft PR | https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1337 | |

## Tests on untouched main

`pnpm exec vitest run` at `20cd250b`: **243 test files passed, 2,315 tests passed, 2 "expected to fail", 0 failed.**

## The commit the owner did not order: `07a743b9`

| Question | Answer |
|---|---|
| Full SHA | `07a743b9fa24ecd1aaaf16a1ac677a9c89878cde` |
| Branch | `work/freepages-20261222`, one commit on top of main |
| Author and date | `ejnrcgplm <ejnrcg@yahoo.com>`, 2026-12-22 14:21:04 −05:00 |
| Pull request | none |
| Preview | `https://cartilla-de-gretel-jchms5nh0-ejns-projects-1b938dd2.vercel.app` (not opened from here) |
| Where it gives credit | `src/routes/cartilla/-leccion-view.tsx:247`, `markLessonCompleted(n)`. Line 359 adds `gated={false}`, so the last page can be finished with no work done |
| Is it in the live version? | **No.** `git merge-base --is-ancestor 07a743b9 20cd250b` says it is not reachable |

The credit line at 247 is **already on main**; `07a743b9` did not add it. It removed the page gate in front of it.

This branch does not use `07a743b9`.

## The open-pages work: PR #1325

"Open every Workbook page in the demo, plus the instruction recordings."

| Question | Answer |
|---|---|
| Head | `af459ceb5ef2239f97929321878590fcf74976ed`, branch `work/audio-interactions` |
| Size | 7 commits, 118 files, +23,233 −56 |
| Behind main | 8 commits |
| **Does it rebase onto `20cd250b`?** | **Yes: all 7 commits, no conflicts.** Done in a throwaway folder; the real branch was not touched |
| Instruction recordings | Off: `src/lib/instruction-audio.ts`, `INSTRUCTION_RECORDINGS_APPROVED = false` |

**The demo-only limit needs a decision before #1325 merges.** Its rule for "this is the demo" is `isDemoSkipEnabled() && !getStudentSession()`. In a normal build:

- `isDemoSkipEnabled()` is true for everyone unless that browser saved the opposite (`src/lib/lesson-progress.ts`).
- `getStudentSession()` always returns "nobody signed in" while `VITE_CRM_REVIEW` is `"true"` (`src/lib/student-session.ts`), and the build sets it to `"true"` by default (`vite.config.ts:99`).

So with default settings, #1325 opens the pages for **every visitor**. The "signed-in students stay gated" half only works if production sets `VITE_CRM_REVIEW=false`. That Vercel setting cannot be read from here.

## Other work that touches the same places

| PR | What it is | State | Overlap |
|---|---|---|---|
| #1299 | Faster picture lookup while drawing match lines | open, draft, has conflicts with main | Same file as the disappearing-line fix (`PencilConnector.tsx`). It does not touch the shadow, so it is not a duplicate |
| #1258 | An earlier version of the same speed-up | open, has conflicts | Same file, not a duplicate |
| #1070 | One marking feel across the workbook tools | open, draft | Same family of files |
| #1329 | Teacher "ojo" practice fix | open, draft | Not an overlap with these fixes |
| #1309 to #1319 | The November pencil and eraser rounds, the Lesson 3 page 7 grid, and the two games | **all merged and live** | Must not be redone. #1311 is the origin of the current solid pencil stroke |

## Not checked

- The live site and the Vercel previews (no network route from this workspace).
- Production environment settings, including `VITE_CRM_REVIEW`.
- Linear P-EMI-1 (Linear is not connected to this workspace).
