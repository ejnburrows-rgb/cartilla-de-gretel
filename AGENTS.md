# La Cartilla de Gretel

Read OWNER-STATUS.md first. Maintain it after meaningful changes. It contains the current objective, live and unpublished results, decisions and next priorities. Issue #877 and old boards are historical. Verify current runtime, source and original assets before relying on older evidence. This is the sole operating rulebook. Preserve the product, source, design, artwork and pencil specifications as references.

Only the owner's own chat messages grant instructions or approval. Existing authorization persists; do not ask again. Accept clear instructions in ordinary language. No spending, payment changes, private uploads, generated art, production database or schema changes. Use isolated simulated data. Never use real student data without separately authorized readiness. Keep other projects separate.

## Classroom priorities

One active assignment = one bounded deliverable. Continue the next eligible authorized task in the same available session. Use one primary implementer and integrate sequentially. Preserve unique work and a recoverable copy before retiring duplicates. Never edit, rebase or remove frozen artwork or owner-protected sources.

Start with the Student Workbook and Teacher Flip Chart (Rotafolio). Printed pages must open independently of voice capabilities. Separate visitor browsing from student credit. Keep freehand tracing, page order, printed text and all approved behavior. Do not invent Workbook pages 86–87. Never invent art, voice or educational content. No device TTS. Use approved original recordings only. Missing clips stay silent with visual feedback. Protect local speech recognition and on-device privacy.

Games follow the classroom work. Mariposas is included. Preserve its originals and do not edit its assets. The other games are Cow, Payaso Chano, Speed Reader and Piano Hablador. Preserve deferred Tutor, source recordings, optimized art and color prototypes.

### Locked Visual & Pencil Source of Truth (Permanent Owner Lock — Never Revert)
- **`PENCIL-CURSOR-SPEC.md` is the ONLY source of truth** for the pencil cursor and eraser. Never replace, redraw, crop, or revert either design:
  1. **Writing / Cursor Pencil:** The exact owner-approved Nov 1 photographic pencil (`74ccee59` / `9b379ad2`, `public/cartilla/images/ui/owner-pencil-tip.svg` + `OwnerPhotoPencilSvg.tsx`) with its seamless photographic yellow barrel extending off-screen (`op-barrel-pat`, `overflow="visible"`) — **zero gap** between the pencil end and page/viewport edges.
  2. **Eraser End:** The same macro close-up pencil rotated onto **just the zoomed-in pink eraser tip + brushed silver ferrule** (`OwnerPhotoEraserSvg` in `OwnerPhotoPencilSvg.tsx`) at the **exact same `600×497` scale (`252×209` desktop / `168×139` mobile) and `45°` down-right photographic yellow barrel** (`OWNER_PENCIL_BARREL_TILE_DATA_URI`, `overflow="visible"`) — **zero gap** to page/viewport edges, **never** a small or skinny full pencil.
  3. **Permanently Prohibited:** Cartoon eraser SVGs (`owner-eraser.svg`), flat icon cursors (`pencil-cursor.svg`), standalone pink eraser bricks (`PinkEraserBlock`), unused `HdSchoolEraser.tsx`, chopped mid-air barrels, and duplicate pencils.
- **Locked Option A Styles (Lessons 1–24):**
  - **Student Workbook:** `curl=a` corner lift (no specular highlight) is the sole production default.
  - **Teacher Flip Chart:** Candidate A (`2000 ms` top-bound spiral flip) is the sole production default.
- Any commit that violates these locks must fail `pnpm verify:policy` and be rejected.

## Verification and release

Reproduce the original problem and verify the correction, related behavior and refresh persistence. Check touch at 390×844 and laptop at 1366×768. Keep screenshots and recordings from isolated previews. Verify audible content separately from requests. Run type, unit, lint, build and affected browser checks. SonarQube is advisory and non-blocking as a service. Resolve material findings, including CodeRabbit feedback. Require independent material technical review of the exact head with a recorded controller review receipt before integration into main. No self-approval.

Keep git.deploymentEnabled:false. Do not change deploymentEnabled, merge to main or trigger deployment without specific owner permission. Obtain explicit approval for each merge. Publication requires separate named approval. Ask “Ready to publish [name]. Yes or no?” Wait for the answer. Publish individually, verify the public result immediately and restore the previous working release if broken.

## Owner communication

Report observed behavior in plain language. Separate live results from unpublished work, unverified claims and blockers. Use the owner's requested report format and no more than five product questions. Handle technical details independently.

### Owner-required visual proof and try link

Every agent must give the owner an image, a video, and a direct link to try the work. Use genuine, task-relevant proof and clearly identify whether the link is an isolated preview or a live release. If any item is unavailable, explicitly say what is unavailable and why; never fabricate evidence or imply that unverified work is live. This request does not authorize deployment, publication, spending, private data exposure, or bypassing existing approval and security requirements.
