# Workbook Archetype Standard

This document records the owner-selected official archetypes and their required formats.

The October 30 owner selection was recorded in merged [PR #1224](https://github.com/ejnburrows-rgb/cartilla-de-gretel/pull/1224). The two Workbook archetypes here are official view formats, not replacements for the eight recurring source-page exercise families in [the root Workbook standard](../../WORKBOOK_ARCHETYPE_STANDARD.md). Preserve the exact source page and its matching exercise family inside the applicable view. These are approved target requirements, not evidence that every format is integrated or live. Current assignments and proof belong in [GitHub #877](https://github.com/ejnburrows-rgb/cartilla-de-gretel/issues/877); working rules, authentic-audio restrictions and approvals remain governed by [AGENTS.md](../../AGENTS.md).

## Student Workbook Official Archetypes

### Archetype #1 — `OfficialWorkbookPageView.tsx`

Official Page Canvas on Faithful Cream Page (`#FBF7EE`) with:

- `Fraunces` and `Plus Jakarta Sans`
- Diamond page footer
- `PencilConnector`
- `HandwritingLine`
- Touch targets of at least 44px
- Strict completion gating through `isCurrentStepComplete`

### Archetype #2 — `LivingArtSplitView`

Living-Art Split Prototype with Guided Cards: a `Paso 1–3` stepper and a living-art stage with a reduced-motion toggle.

### Coexistence Mode

Mount a `Vista Página Oficial` / `Vista Guiada Interactiva` switcher in `/cartilla/leccion/$lessonNumber` so students and teachers can use both official archetypes across all 24 lessons.

## Teacher Flip Chart Official Archetypes

### Archetype #1 — `FlipChartSheetView.tsx`

Native Top-Bound Sheet Presenter across all 62 sheets, with:

- A 2.0-second vertical page turn (`data-page-turn-axis="vertical"`)
- Top binding rings
- Bottom teacher dock: `Puntero`, `Lápiz`, `Cortina`, `Ficha`, `Sonido`

### Archetype #2 — `InteractiveFlipchartOverlay.tsx`

Mount `InteractiveFlipchartOverlay.tsx` directly inside `FlipChartSheetView.tsx`. Tapping any picture or tilted syllable on a sheet highlights the target and plays the verified Gretel recording. Audio policy is `allowTts: false`.

## Official Games, Activities & Piano Formats

### Piano Hablador & Cancionero

Provide a dedicated `Cancionero / Piano` lesson tab on every lesson with a songbook page, and support `/cartilla/practica?modo=piano` using the Steinway samples from #1174 and #1180.

### Approved games

The current owner-approved keeper lineup is Cow, Payaso Chano, Butterfly Garden/Mariposas, Speed Reader (Palabras por minuto), and Piano Hablador. Other game entries and older generic mini-game activation instructions are superseded. Printed Workbook activities remain required; no unauthorized additional standalone game entries.

## Protected Requirements

- Spanish reading exercises use real human recordings from `public/audio/gretel/` or Steinway piano samples from `public/audio/piano/`. Keep `allowTts: false`; do not use `window.speechSynthesis` or AI text-to-speech.
- Printed Workbook pages 86–87 remain `SOURCE_BLOCKED` because they are absent from the supplied authoritative scan, and remain excluded from student navigation until authentic source scans are supplied and verified. Do not assign inferred lesson content, wording or artwork to those missing pages; use the verified printed-page map. Lesson 24 uses supplied pages 88–90.
- Git deployment is ON (`git.deploymentEnabled: true`); no main merge or deployment without the explicit Cartilla release authorization in AGENTS.md.
- Gretel Tutor #1073 is a separate draft stack; do not claim it complete without verified evidence. Do not modify or assign Tutor files.
- `/cartilla/juego/mariposas-p` is live and verified with all 33 original assets. Do not overwrite or re-import its assets.
