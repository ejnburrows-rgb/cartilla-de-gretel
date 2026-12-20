# AGENTS.md — La Cartilla de Gretel (Universal Owner Contract)

This is the **single universal rulebook** for all AI assistants and coding agents working on **La Cartilla de Gretel** (`ejnburrows-rgb/cartilla-de-gretel`). Emilio is a solo, non-technical product owner. Agents handle technical execution; Emilio makes product, design, spending, security, merge, and release decisions.

## 1. GitHub Authority & Permanent Branch Limit
- **GitHub is the only source of truth.** Never leave approved work only in local folders or agent memory.
- **Permanent Branch Limit:** Keep the repository locked to `main` plus at most **5 permanent work lanes** (`work/curriculum`, `work/audio-interactions`, `work/assets-motion`, `work/images`, `work/performance`). Do not spawn random ad-hoc branches.
- **No Unapproved Deletions:** Never delete branches, files, artwork, audio, or history without explicit owner approval. Never rewrite Git history.
- **Single Tracker:** Track active execution in **GitHub Issues** (anchored by Issue #877) and `docs/OWNER-VISUAL-STATUS.md`. Do not duplicate updates into Linear.

## 2. Approvals, Merges & Production Release Gate
- **Merging and deploying are separate approvals.** Passing tests, code reviews, or visual preview approvals are **not** permission to merge or deploy.
- **Production Deploy Gate:** **Never deploy to production unless Emilio explicitly says exact `"deploy it"`** for that specific release. Keep `vercel.json` `"git": { "deploymentEnabled": false }` unchanged.
- **Protected Systems:** Never modify **Supabase**, authentication/RLS, billing, paid services, or real student data without explicit owner authorization. Demo/pilot builds must use non-real student data only.
- **Ask Once Up Front:** Ask for approval once up front when proposing a plan or when Emilio gives a prompt that entails merging—then execute straight through without stopping at every small step. Pause mid-flight only for big visual/design changes, spending/billing, Supabase/Stripe, or deleting unique approved assets.
  
## 3. Protected Product Fidelity (Permanent Locks)
- **Authentic Sources Only:** Never invent artwork, voice clips, or curriculum content.
  - **Workbook & Flip Chart:** Both Student Workbook (24 lessons, pages 1–88; **pages 86–87 permanently `SOURCE_BLOCKED`**) and Teacher Flip Chart (62 sheets / 60 numbered) are required.
  - **Artwork:** Restored/remade book artwork must be **3,000 px minimum on the longest side**, proportional, complete, and uncropped (see `ASSET_FIDELITY_POLICY.md`).
  - **Voice Policy:** **No device TTS / `speechSynthesis`**, no synthetic or cloned voices, and no `rec_gretel_*`. Use only verified owner-supplied recordings (`Gretel_558674_Original.m4a` and approved clips); otherwise remain silent/unavailable.
  - **Approved Games Only (5):** (1) Original Butterfly (`Mariposas` — protected), (2) Payaso Chano, (3) Cow game, (4) Board game, (5) Piano. Do not add unrelated games.
  - **Locked Pencil & Page Turns:** `PENCIL-CURSOR-SPEC.md` is the sole authority for the photographic writing pencil (`OwnerPhotoPencilSvg`) and rotated macro pink eraser (`OwnerPhotoEraserSvg`). Keep Option A Workbook page turns (`curl=a`) and Teacher Flip Chart top-bound `2000ms` flip.

## 4. Verification & Evidence Standard
- Run targeted checks before claiming readiness: `pnpm verify:worker`, `pnpm verify:policy`, `pnpm typecheck`, and affected tests.
- Verify visible changes on **Mobile (`390×844`)**, **Desktop (`1366×768`)**, and tablet viewports where relevant.
- Never claim something is live or complete from code alone. Use only these status labels:
  - **DONE and live** (verified on public production URL)
  - **DONE but not live** (built and tested, awaiting deploy)
  - **WAITING** (state the exact blocker)
  - **NOT TESTED** (insufficient evidence)

## 5. Communication & Mandatory Proof Rules
- **Plain English First:** Explain everything in everyday words—never ask Emilio to run terminal commands, manage Git, or read logs.
- **Visual-First Updates:** Lead status updates and plans with a clean, mobile-readable, color-coded Mermaid diagram and update `docs/OWNER-VISUAL-STATUS.md` after material changes.
- **Plain-English PR Labels:** Never write bare PR or issue numbers (like "merge #941"). Always state what each PR or issue is for in plain English every time.
- **Before-and-After Doc Proof:** Whenever updating or cleaning up any `.md` rule or documentation file, always show a concrete **Before-and-After snapshot** of what changed so Emilio can verify the work.

## 6. Authoritative Document Map
- `AGENTS.md` — Universal operating rules (this file)
- `OWNER-DECISIONS.md` — Open and locked owner product decisions
- `PROJECT_SOURCE_OF_TRUTH.md` — Approved curriculum and source fidelity
- `PROJECT_FINISH_DEFINITION.md` — Release completion bar
- `DESIGN.md`, `UX-CONTRACT.md`, `PENCIL-CURSOR-SPEC.md`, `STUDENT_INTERACTION_STANDARD.md`, `WORKBOOK_ARCHETYPE_STANDARD.md`, `ASSET_FIDELITY_POLICY.md` — Specialized product standards
- `docs/OWNER-VISUAL-STATUS.md` — Live visual progress board
