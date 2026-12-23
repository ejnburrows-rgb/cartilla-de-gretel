# #1325 replay (open pages for the Demo, no unearned credit)

Checked on a private local copy: #1325 head `af459ceb`, all 7 commits rebased onto main `20cd250b` with no conflicts. The real #1325 branch was not touched.

| Check | Today's code | #1325 |
|---|---|---|
| Visitor opens Lesson 21 page 76 with page 75 unfinished | arrow locked on page 75 | opens |
| Work kept after going forward, back, then refresh | not reachable | 1 circled word still there, still on page 76 |
| Práctica → Terminar lección, Lesson 21 unfinished | **Lesson 21 credited** | no credit; moves on to Lesson 22 |
| Práctica → Terminar lección, Lesson 24 with zero pages | **Lesson 24 credited** | no credit; returns to Mis lecciones |
| Signed-in child, sign-in switched on (`VITE_CRM_REVIEW=false`) | – | gated: page 1 arrow locked, Lesson 21 sends back to Mis lecciones |
| Signed-in child, **shipped setting** (`VITE_CRM_REVIEW=true`) | – | **pages open** |
| Not signed in, sign-in switched on | – | pages open (this is the Demo rule) |

**Why the shipped setting matters.** `vite.config.ts:98` says "Production never sets the variable", and line 100 then defaults it to "true". With "true", `src/lib/student-session.ts:27` never treats anyone as signed in. So if #1325 goes live as it is, every visitor gets open pages, not only a Demo visitor. The value in the hosting account could not be read from here.

Instruction recordings: none requested on the visitor journey (`replay.json`, `instructionRecordingsRequested` empty); the switch stays off in code.

**Joining it with this branch:** two small conflicts, both in `src/routes/cartilla/-leccion-view.tsx` (the import lines, and the order of two checks in `goNext`: #1325's page check goes first, then this branch's celebration check). One line is also needed in the #1325 test file (`isLessonCompleted` in its stand-in). With that, on a throwaway copy: type check clean, 1,882 of 1,883 tests passed on the first run, the one failure was that missing line and passes with it; 12 of 12 browser checks (final celebration, Limpiar, Demo panel) passed. Worked example: `combined-with-this-branch.diff.txt`.

Recordings (made-up child, no real service contacted): `today-visitor-390.webm`, `pr1325-visitor-390.webm`, `pr1325-visitor-1366.webm`, `signed-in-stays-gated-390.webm`, `signed-in-shipped-setting-390.webm`. Repeat with `scripts/2.5-pr1325-replay.mjs`.
