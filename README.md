# La Cartilla de Gretel

> **Execution policy:** [AGENTS.md](AGENTS.md). **Current assignments/status:** [GitHub #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877). Historical directives below are context, not independent controller instructions.

Digital classroom edition of *La Cartilla de Gretel* by Leonor Lopetegui.

## Start here

- [Working rules and approvals](AGENTS.md)
- [What the finished product must include](PROJECT_FINISH_DEFINITION.md)
- [Approved curriculum and product decisions](PROJECT_SOURCE_OF_TRUTH.md)
- [Current work and proof — #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877)
- [Existing visual operations hub](https://nbo-operations-hub.vercel.app/) — check the evidence date; source changes do not prove publication.

These links have separate responsibilities; this README is not a status tracker.

## Documentation map

Each subject has one authoritative home. Other files are pointers, or historical records under `docs/archive/` that are not instructions.

| Subject | Authoritative file |
| --- | --- |
| Agent rules, approvals, command boundaries | [AGENTS.md](AGENTS.md) (`CLAUDE.md` and `GEMINI.md` only import it) |
| Current work, blockers, proof | [GitHub #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877) |
| What "finished" means | [PROJECT_FINISH_DEFINITION.md](PROJECT_FINISH_DEFINITION.md) |
| Approved curriculum, content, product decisions | [PROJECT_SOURCE_OF_TRUTH.md](PROJECT_SOURCE_OF_TRUTH.md) |
| Book page structure and fidelity | [CARTILLA_DIGITAL_DIRECTIVE.md](CARTILLA_DIGITAL_DIRECTIVE.md) |
| Eight recurring Workbook exercise families | [WORKBOOK_ARCHETYPE_STANDARD.md](WORKBOOK_ARCHETYPE_STANDARD.md) |
| Official Workbook views, practice modes, protected audio and piano rules | [docs/ops/WORKBOOK_OFFICIAL_VIEWS.md](docs/ops/WORKBOOK_OFFICIAL_VIEWS.md) |
| Interaction behavior and state | [UX-CONTRACT.md](UX-CONTRACT.md), [STUDENT_INTERACTION_STANDARD.md](STUDENT_INTERACTION_STANDARD.md) |
| Pencil and writing mechanics | [PENCIL-CURSOR-SPEC.md](PENCIL-CURSOR-SPEC.md) |
| Artwork, images, animation | [ASSET_FIDELITY_POLICY.md](ASSET_FIDELITY_POLICY.md) |
| Visual design system | [DESIGN.md](DESIGN.md) |
| Background-image generation method | [repo.md](repo.md) |
| Owner visual boards | [docs/OWNER-VISUAL-STATUS.md](docs/OWNER-VISUAL-STATUS.md) |
| Artwork-to-slot placements | [docs/artwork-reconciliation/mapping/MASTER-MAPPING.csv](docs/artwork-reconciliation/mapping/MASTER-MAPPING.csv). Canonical, owner-approved artwork-to-page mapping. The governing rules are in [docs/ARTWORK_MAPPING_CANONICAL.md](docs/ARTWORK_MAPPING_CANONICAL.md). The October 14 historical supporting report is not proof of current production completeness. |
| Release safeguards | [AGENTS.md](AGENTS.md) rules; `git.deploymentEnabled` must be `false` in [vercel.json](vercel.json); `pnpm verify:policy` must pass |
| Release evidence | `docs/proofs/` (evidence only, not instructions) |
| Historical material | `docs/archive/` (directives, handoffs, agent scratch, evidence) |

`.agents/PROJECT_MEMORY.md`, `tasks/plan.md`, `tasks/todo.md` and `MASTER_REFERENCE.md` stay in place because `scripts/check-merge-policy.mjs` reads them. Do not treat them as instructions.

## Artwork evidence (historical supporting report, October 14, 2026)

The original reconciliation [PR #751](https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/751) is **closed and unmerged**; its [mapping report](https://github.com/ejnburrows-rgb/cartilla-de-gretel/blob/evidence/artwork-coverage-20261014/docs/proofs/artwork-coverage-2026-10-14/MASTER-MAPPING.md) is historical evidence, not the current production inventory. Confirmed art repairs were integrated through [PR #1205](https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1205). For current missing source art and verified placements, check [#877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877) and the actual built app. Never use old report totals as a current completion score.

## Source of truth

`AGENTS.md` defines the complete active instruction hierarchy; follow that hierarchy.

Repository/runtime state is interpreted as follows:
- `main` = the current repository source tree.
- live Vercel = deployed/runtime truth and must be checked directly when deployment state matters.
- an open PR = candidate state, not current `main` and not deployed truth.
- never assume current `main` equals what is currently deployed.

The authoritative physical Student Workbook and teacher Flip Chart PDFs remain the source authority for curriculum, wording, page structure, and source fidelity.

## Commands

General/controller development may use `pnpm dev`; production/release verification may use `pnpm build` and `pnpm verify:release`. These commands can invoke production-art preparation and are **not ordinary implementation-worker commands**.

Ordinary implementation workers use targeted tests/checks, `pnpm typecheck` when relevant, `pnpm verify:worker` when broader non-mutating verification is useful, and `pnpm dev:worker` for browser/runtime work. Follow the worker command boundary in `AGENTS.md`.

```bash
pnpm install --frozen-lockfile
pnpm dev:worker
```

## Environment

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_CRM_REVIEW=
```

`VITE_CRM_REVIEW` unset or `"true"` is the shipped default: open browser-local demo access with no sign-in. Production never sets it, so the public site runs in demo mode. `"false"` enables the login-gated student and teacher flow. Owner intent: preserve the public demo, enforce sequential progress for signed-in students, and verify teacher CRM isolation before any real-student use. [PR #1344](https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1344) is the candidate student-progression correction; it does not independently secure the teacher CRM.

No paid AI API is required.

## Repository hygiene

Historical directives, handoffs and agent scratch notes live under `docs/archive/` and are not active instructions.
Do not recommit raw scans, restoration outputs, proof PDFs, screenshots, temporary crops, generated delivery derivatives, or agent scratch folders.
