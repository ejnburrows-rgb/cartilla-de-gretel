# Task 1.5 — Stroke Direction Audit (Report Only)

**No stroke directions were changed.** Per W1 scope and owner contract, this document audits `src/components/cartilla/letter-stroke-templates.ts` letter by letter against the printed Workbook scans in `public/cartilla/art/source/workbook/page-NNN.jpg`.

Visual contact sheets and 4× arrow zooms:
- [`stroke-audit/scans-sheet-1.png`](./stroke-audit/scans-sheet-1.png) (`O/o`, `A/a`, `E/e`, `I/i`, `U/u`, `M/m`, `P/p`, `S/s`)
- [`stroke-audit/scans-sheet-2.png`](./stroke-audit/scans-sheet-2.png) (`T/t`, `D/d`, `L/l`, `N/n`, `Ñ/ñ`, `B/b`, `V/v`, `R/r`)
- [`stroke-audit/scans-sheet-3.png`](./stroke-audit/scans-sheet-3.png) (`rr`, `G/g`, `F/f`, `J/j`, `C/c`, `Y/y`)
- [`stroke-audit/zoom-arrows-check.png`](./stroke-audit/zoom-arrows-check.png) (4× zoom: `M`, `N`, `V`, `G`, `Y`)
- [`stroke-audit/zoom-arrows-check-2.png`](./stroke-audit/zoom-arrows-check-2.png) (4× zoom: `A`, `a`, `e`, `U`, `D`, `B`)

## Summary of Differences / Flags

1. **`U` (printed page 18 — FLAG):** The printed scan shows **one unnumbered downward arrow on the left stem only**; there is no arrow on the bottom curve or right stem. Although the code header comment (`letter-stroke-templates.ts:15-16, 29`) states *"retained only as far as its single unnumbered down arrow verifies it; do not extend it"*, the active template `LETTER_TEMPLATES.U` (`lines 139–149`) defines a full 7-point continuous U stroke (`(25,20)→(25,70)→(32,95)→(50,100)→(68,95)→(75,70)→(75,20)`). **Owner decision needed:** keep the standard full continuous `U` trace or restrict/revise it.
2. **`A` (printed page 9 — CONFIRMED):** Code comment marks stroke 2 as "medium-high confidence." Our 4× zoom confirms stroke 1 points down-left (`↙`), stroke 2 clearly points **up-left (`↖`) from lower-right to apex**, and stroke 3 points left-to-right (`→`). Matches `LETTER_TEMPLATES.A` exactly.
3. **`G` (printed page 67 — CONFIRMED):** 4× zoom confirms stroke 1 curves counterclockwise over the top and stroke 2 points **right-to-left (`←`)**. Matches `LETTER_TEMPLATES.G` exactly.
4. **`N` (printed page 43 — CONFIRMED):** 4× zoom confirms stroke 1 down (`↓`), stroke 2 diagonal down-right (`↘`), and stroke 3 **upward (`↑`)**. Matches `LETTER_TEMPLATES.N` exactly.
5. **`Z` / `z` (missing printed pages 86–87):** Pages 86 and 87 do not exist in the printed Workbook scans. Workbook correctly returns `null` (freehand). A legacy game-only `Z` template remains in `LETTER_TEMPLATES.Z` (untouched).
6. **Deferred lowercase & digraphs:** Only `s` and `c` reuse their capital templates in Workbook (`WORKBOOK_GUIDED_MODELS`). `o`, `a`, `e`, `i`, `u`, `m`, `p`, `t`, `d`, `l`, `n`, `Ñ`, `ñ`, `b`, `v`, `r`, `rr`, `g`, `f`, `j`, `y`, `Z`, `z` return `null` (freehand) in the Workbook.

## Full Letter-by-Letter Table

| Letter | Printed page | Printed scan arrows | Code template (`LETTER_TEMPLATES` / Workbook) | Result |
|---|---:|---|---|---|
| `O` | 6 | 1 arrow: upper-right, counterclockwise loop | 1 stroke CCW `(72,27)→…→(72,27)` (guided) | **MATCH** |
| `o` | 6 | 1 arrow: upper-right, counterclockwise loop | `null` in Workbook (freehand) | Deferred (scan readable) |
| `A` | 9 | 1 `↙` apex→bottom-left; 2 `↖` bottom-right→apex; 3 `→` L→R | 3 strokes matching 1/2/3 (guided) | **MATCH** (4× confirmed) |
| `a` | 9 | 1 CCW bowl; 2 `↓` right stem down | `null` in Workbook (freehand) | Deferred |
| `E` | 12 | 1 `↓` down; 2/3/4 `→` top, middle, bottom bars | 4 strokes matching 1/2/3/4 (guided) | **MATCH** |
| `e` | 12 | 1 `→` bar L→R; 2 CCW curve over top | `null` in Workbook (freehand) | Deferred |
| `I` | 15 | 1 `↓` down; 2 `→` top bar; 3 `→` bottom bar | 3 strokes matching 1/2/3 (guided) | **MATCH** |
| `i` | 15 | 1 `↓` stem down; 2 dot | `null` in Workbook (freehand) | Deferred |
| `U` | 18 | 1 unnumbered `↓` on left stem only | 1 full continuous U stroke (7 pts, up right stem) | **FLAG (comment vs template; curve/right stem unspecified in print)** |
| `u` | 18 | 1 unnumbered `↓` on left stem only | `null` in Workbook (freehand) | Incomplete source |
| `M` | 19 | 1 `↓`; 2 `↘`; 3 `↗`; 4 `↓` | 4 strokes matching 1/2/3/4 (guided) | **MATCH** (4× confirmed) |
| `m` | 19 | 1 `↓`; 2 arch; 3 arch | `null` in Workbook (freehand) | Deferred |
| `P` | 23 | 1 `↓`; 2 `→` clockwise bowl from top | 2 strokes matching 1/2 (guided) | **MATCH** |
| `p` | 23 | 1 `↓` below baseline; 2 CW bowl | `null` in Workbook (freehand) | Deferred |
| `S` | 27 | 1 upper-right start, CCW over top | 1 stroke matching 1 (guided) | **MATCH** |
| `s` | 27 | 1 upper-right start, CCW over top | Reuses `S` (guided) | **MATCH** |
| `T` | 31 | 1 `↓` vertical; 2 `→` top bar L→R | 2 strokes matching 1/2 (guided) | **MATCH** |
| `t` | 31 | 1 `↓` vertical; 2 `→` crossbar L→R | `null` in Workbook (freehand) | Deferred |
| `D` | 35 | 1 `↓` vertical; 2 `→` top cue (CW bowl implied) | 2 strokes: down + CW bowl (guided) | **MATCH** (note: arrow 2 is straight horizontal) |
| `d` | 35 | 1 CCW bowl; 2 `↓` tall stem down | `null` in Workbook (freehand) | Deferred |
| `L` | 39 | 1 `↓`; 2 `→` bottom bar L→R | 2 strokes matching 1/2 (guided) | **MATCH** |
| `l` | 39 | 1 `↓` down | `null` in Workbook (freehand) | Deferred |
| `N` | 43 | 1 `↓`; 2 `↘`; 3 `↑` right stem UP | 3 strokes matching 1/2/3 (guided) | **MATCH** (4× confirmed) |
| `n` | 43 | 1 `↓`; 2 arch | `null` in Workbook (freehand) | Deferred |
| `Ñ` | 47 | 1 `↓`; 2 `↘`; 3 `↑`; 4 `→` tilde L→R | `null` in Workbook (freehand) | Deferred |
| `ñ` | 47 | 1 `↓`; 2 arch; 3 `→` tilde L→R | `null` in Workbook (freehand) | Deferred |
| `B` | 51 | 1 `↓`; 2 `→` top CW bowl; 3 bottom CW bowl | 3 strokes matching 1/2/3 (guided) | **MATCH** |
| `b` | 51 | 1 `↓` tall stem; 2 CW bowl | `null` in Workbook (freehand) | Deferred |
| `V` | 55 | 1 `↘` down-right; 2 `↗` up-right | 2 strokes matching 1/2 (guided) | **MATCH** (4× confirmed) |
| `v` | 55 | 1 `↘` down-right; 2 `↗` up-right | `null` in Workbook (freehand) | Deferred |
| `R` | 59 | 1 `↓`; 2 `→` CW bowl; 3 `↘` leg | 3 strokes matching 1/2/3 (guided) | **MATCH** |
| `r` | 59 | 1 `↓`; 2 arch right | `null` in Workbook (freehand) | Deferred |
| `rr` | 63 | 1 `↓` + 2 arch, restarts 1 `↓` + 2 arch | `null` in Workbook (freehand) | Deferred |
| `G` | 67 | 1 CCW curve; 2 `←` crossbar R→L | 2 strokes matching 1/2 (guided) | **MATCH** (4× confirmed) |
| `g` | 67 | 1 CCW bowl; 2 `↓` right stem down | `null` in Workbook (freehand) | Deferred |
| `F` | 71 | 1 `↓`; 2 `→` top bar; 3 `→` middle bar | 3 strokes matching 1/2/3 (guided) | **MATCH** |
| `f` | 71 | 1 hook CCW from top-right; 2 `→` bar L→R | `null` in Workbook (freehand) | Deferred |
| `J` | 75 | 1 `↓` stem down, hook left (no top bar) | 1 stroke matching 1, no top bar (guided) | **MATCH** |
| `j` | 75 | 1 `↓` stem down; 2 dot | `null` in Workbook (freehand) | Deferred |
| `C` | 79 | 1 upper-right start, CCW | 1 stroke matching 1 (guided) | **MATCH** |
| `c` | 79 | 1 upper-right start, CCW | Reuses `C` (guided) | **MATCH** |
| `Y` | 83 | 1 `↘` left arm; 2 `↙` right arm; 3 `↓` stem | 3 strokes matching 1/2/3 (guided) | **MATCH** (4× confirmed) |
| `y` | 83 | 1 `↘` short arm; 2 `↙` long arm | `null` in Workbook (freehand) | Deferred |
| `Z` / `z` | 87 | **Pages 86–87 missing from printed book** | `null` in Workbook (legacy game `Z` retained) | Missing source |
