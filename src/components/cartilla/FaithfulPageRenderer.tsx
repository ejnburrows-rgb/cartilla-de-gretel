import "@/styles/native-lesson.css";
import { Lesson16GardenText } from "./lesson16/Lesson16Text";
import { Fragment, type ReactNode } from "react";
import { GretelActivity } from "@/components/gretel/GretelActivity";
import { SOURCE_BLOCKED_WORKBOOK_PAGES } from "@/lib/workbook-pages";
import { getPageLayout, type PageGridCell, type PageRegion } from "@/lib/book-faithful";
import { archetypeMappingForPage } from "@/data/workbook-archetypes";
// PageGridCell used by RegionView siblingCells for Dibuja pick options
import { PageFrame } from "./PageFrame";
import { CATALOG } from "@/lib/lesson-catalog";
import {
  InteractivePictureGrid,
  InteractiveVowelPickOne,
  InteractiveFillInBlank,
  pictureMarkFor,
} from "./InteractivePageExercises";
import { WorkbookLetterTrace } from "./WorkbookLetterTrace";
import { WorkbookWritingResponse } from "./WorkbookWritingResponse";
import { DibujaHost } from "@/cartilla/interactions/DibujaHost";
import { SyllableWordCircle } from "@/cartilla/interactions/SyllableWordCircle";
import { getLetterTemplate } from "./letter-stroke-templates";
import { LivingIllustration } from "@/components/living/LivingIllustration";
import { EscucharInstruccionButton } from "./EscucharInstruccionButton";
import { FixedLayoutPage } from "./FixedLayoutPage";
import {
  DibujaFromRegion,
  PencilVowelLineMatch,
  PencilVowelMatchAll,
  PaintFromRegion,
  resolveFaithfulHost,
} from "@/cartilla/interactions/faithfulAdapters";

/**
 * Renders a workbook page from its faithful, verified region layout
 * (src/data/page-layouts.json) — real text in the book's font + real COLOR
 * illustrations cropped from the original artwork. This is the single renderer
 * shared by the student CRM view, the student workbook, and the teacher
 * flipbook, so all three match exactly and in the same order.
 *
 * If a page has no verified layout yet, it renders `fallback` (the surface's
 * existing content) so nothing regresses — never invented content.
 */
interface FaithfulPageRendererProps {
  pageNumber: number;
  lessonNumber?: number;
  /** Override layout (used by the preview route); defaults to the canonical file. */
  regions?: PageRegion[];
  /** Shown when this page has no verified faithful layout yet. */
  fallback?: ReactNode;
  /**
   * Renders picture-grid/vowel-pick-one/vowel-match-all/vowel-line-match as
   * real tap-and-grade exercises instead of static pictures. Student
   * workbook only — teacher's flipbook/paginas views stay read-only
   * previews and must never pass this.
   */
  interactive?: boolean;
  /** Use measured 612 x 792 positions when a page has verified geometry. */
  fixedLayout?: boolean;
  native?: boolean;
}

function IllustrationSlot({ region }: { region: PageRegion }) {
  const caption = region.caption;
  if (region.illustrationSrc) {
    return (
      <div className="fp-illustration">
        <LivingIllustration src={region.illustrationSrc} alt={caption ?? ""} loading="lazy" />
        {caption ? <span className="fp-illustration__caption">{caption}</span> : null}
      </div>
    );
  }
  // No faithful crop yet — explicit marker, NEVER an invented drawing.
  return (
    <div
      className="fp-art-pending"
      role="img"
      aria-label={caption ? `Ilustración pendiente: ${caption}` : "Ilustración pendiente"}
    >
      {caption ? <span className="fp-art-pending__word">{caption}</span> : null}
      <span>ilustración pendiente</span>
    </div>
  );
}

/** Same ambient float used by the interactive cells (InteractivePageExercises.tsx)
 * and the older games (DragMatchPairs.tsx, leccion.$n.tsx) — duplicated per-file
 * by convention rather than shared, so static/teal-only renderers never pull in
 * interactive-exercises.css (which is scoped "student workbook only"). */
function floatDelay(index: number): string {
  return `${((index * 37) % 47) / 10}s`;
}

function PictureGrid({ region }: { region: PageRegion }) {
  const cells = region.cells ?? [];
  const columns = region.columns ?? 4;
  return (
    <div
      className="fp-picture-grid"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {cells.map((cell, i) => (
        <div
          key={i}
          className="fp-picture-grid__cell"
          style={{ ["--float-delay" as string]: floatDelay(i) }}
        >
          {cell.illustrationSrc ? (
            <LivingIllustration
              src={cell.illustrationSrc}
              alt={cell.caption ?? ""}
              loading="lazy"
            />
          ) : (
            <div
              className="fp-art-pending"
              role="img"
              aria-label={
                cell.caption ? `Ilustración pendiente: ${cell.caption}` : "Ilustración pendiente"
              }
            >
              {cell.caption ? <span className="fp-art-pending__word">{cell.caption}</span> : null}
              <span>pendiente</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function SyllableMatch({ region }: { region: PageRegion }) {
  const rows = region.matchRows ?? [];
  return (
    <div className="fp-syllable-match">
      <span className="fp-syllable-match__syllable">{region.syllable}</span>
      <div className="fp-syllable-match__rows">
        {rows.map((row, i) => (
          <div key={i} className="fp-syllable-match__row">
            {row.map((entry, j) => (
              <span key={j} className="fp-syllable-match__word">
                {entry.word}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function FillInBlank({ region }: { region: PageRegion }) {
  const items = region.fillItems ?? [];
  return (
    <div className="fp-fill-in-blank">
      {items.map((item, i) => (
        <div key={i} className="fp-fill-in-blank__item">
          <span className="fp-fill-in-blank__wordbox">{item.wordBox}</span>
          <span className="fp-fill-in-blank__blank">{item.blank}</span>
          <span className="fp-fill-in-blank__choices">
            {item.choices.map((c) => c.text).join(" - ")}
          </span>
        </div>
      ))}
    </div>
  );
}

function VowelMatchCell({
  cell,
  isExample,
  index,
}: {
  cell: PageGridCell;
  isExample: boolean;
  index: number;
}) {
  return (
    <div
      className={`fp-vowel-match__cell${isExample ? " fp-vowel-match__cell--example" : ""}`}
      style={{ ["--float-delay" as string]: floatDelay(index) }}
    >
      {cell.illustrationSrc ? (
        <LivingIllustration src={cell.illustrationSrc} alt={cell.caption ?? ""} loading="lazy" />
      ) : (
        <div
          className="fp-art-pending"
          role="img"
          aria-label={
            cell.caption ? `Ilustración pendiente: ${cell.caption}` : "Ilustración pendiente"
          }
        >
          {cell.caption ? <span className="fp-art-pending__word">{cell.caption}</span> : null}
          <span>pendiente</span>
        </div>
      )}
    </div>
  );
}

function VowelLineMatch({ region }: { region: PageRegion }) {
  const cells = region.cells ?? [];
  return (
    <div className="fp-vowel-match">
      {cells.slice(0, 4).map((cell, i) => (
        <VowelMatchCell
          key={i}
          index={i}
          cell={cell}
          isExample={Boolean(region.exampleCaption) && cell.caption === region.exampleCaption}
        />
      ))}
      <div className="fp-vowel-match__letters">{region.letterPair}</div>
      {cells.slice(4, 8).map((cell, i) => (
        <VowelMatchCell
          key={i + 4}
          index={i + 4}
          cell={cell}
          isExample={Boolean(region.exampleCaption) && cell.caption === region.exampleCaption}
        />
      ))}
    </div>
  );
}

function VowelPickOne({ region }: { region: PageRegion }) {
  const rows = region.vowelRows ?? [];
  return (
    <div className="fp-vowel-pick">
      {rows.map((row, i) => (
        <div key={i} className="fp-vowel-pick__row">
          <span className="fp-vowel-pick__letter">{row.letter}</span>
          {row.cells.map((cell, j) => (
            <div
              key={j}
              className="fp-vowel-pick__cell"
              style={{ ["--float-delay" as string]: floatDelay(i * 3 + j) }}
            >
              {cell.illustrationSrc ? (
                <LivingIllustration
                  src={cell.illustrationSrc}
                  alt={cell.caption ?? ""}
                  loading="lazy"
                />
              ) : (
                <div
                  className="fp-art-pending"
                  role="img"
                  aria-label={
                    cell.caption
                      ? `Ilustración pendiente: ${cell.caption}`
                      : "Ilustración pendiente"
                  }
                >
                  {cell.caption ? (
                    <span className="fp-art-pending__word">{cell.caption}</span>
                  ) : null}
                  <span>pendiente</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function VowelMatchAll({ region }: { region: PageRegion }) {
  const pairs = region.vowelPairs ?? [];
  return (
    <div className="fp-vowel-match-all">
      {pairs.map((pair, i) => (
        <div key={i} className="fp-vowel-match-all__row">
          <span className="fp-vowel-match-all__letter">{pair.letter}</span>
          <div
            className="fp-vowel-match-all__cell"
            style={{ ["--float-delay" as string]: floatDelay(i) }}
          >
            {pair.illustrationSrc ? (
              <LivingIllustration
                src={pair.illustrationSrc}
                alt={pair.caption ?? ""}
                loading="lazy"
              />
            ) : (
              <div
                className="fp-art-pending"
                role="img"
                aria-label={
                  pair.caption ? `Ilustración pendiente: ${pair.caption}` : "Ilustración pendiente"
                }
              >
                {pair.caption ? <span className="fp-art-pending__word">{pair.caption}</span> : null}
                <span>pendiente</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Targets printed in teal in the verified vowel and handwriting instructions.
// A final lowercase target (including rr) is emphasized only as a standalone
// word, never inside other words in the sentence.
const PRINTED_INSTRUCTION_TARGETS: Partial<Record<number, string>> = {
  4: "O o", 5: "Oo", 6: "o",
  7: "A a", 8: "Aa", 9: "a",
  10: "E e", 11: "Ee", 12: "e",
  13: "I i", 14: "Ii", 15: "i",
  16: "U u", 17: "Uu", 18: "u",
  19: "m", 23: "p", 27: "s", 31: "t", 35: "d", 39: "l", 43: "n",
  47: "ñ", 51: "b", 55: "v", 59: "r", 63: "rr", 67: "g", 71: "f",
  75: "j", 79: "c", 83: "y",
};

function printedInstruction(text: string, pageNumber?: number): ReactNode {
  const target = pageNumber === undefined ? undefined : PRINTED_INSTRUCTION_TARGETS[pageNumber];
  if (!target) return text;
  if (target.length === 1 || target === "rr") {
    if (!text.endsWith(` ${target}.`)) return text;
    const start = text.length - target.length - 1;
    return <>{text.slice(0, start)}<span className="fp-target-emphasis">{target}</span>.</>;
  }
  return text.split(target).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <span className="fp-target-emphasis">{target}</span>}
      {part}
    </Fragment>
  ));
}

// Explicitly source-checked passage emphasis. Page 41 deliberately has no
// bold passage word even though its link-word frame contains "también".
const PRINTED_STORY_EMPHASIS: Partial<Record<number, readonly string[]>> = {
  21: ["y"], 25: ["yo"], 29: ["es", "de", "un", "está", "en", "la", "el"],
  33: ["tiene", "patio", "no"], 37: ["son", "están"], 45: ["esa", "a"],
  49: ["del"], 53: ["alto", "con", "bueno"], 61: ["bien"], 73: ["hay"],
};

function printedReadingSentence(sentence: string, pageNumber?: number): ReactNode {
  const words = pageNumber === undefined ? undefined : PRINTED_STORY_EMPHASIS[pageNumber];
  if (!words) return sentence;
  // Unicode letter tokens preserve all original punctuation, accents and case;
  // an emphasized word never matches the inside of another word (es/Ese).
  return sentence.split(/([\p{L}\p{M}]+)/u).map((part, index) =>
    words.includes(part.toLocaleLowerCase("es")) ? (
      <strong key={index} className="fp-reading-emphasis">{part}</strong>
    ) : part,
  );
}

function RegionView({
  region,
  interactive,
  accent,
  lessonId,
  lessonNumber,
  resolvedModelText,
  precedingInstruction,
  siblingCells,
  native,
  pageNumber,
}: {
  region: PageRegion;
  interactive?: boolean;
  accent?: string;
  lessonId?: string;
  lessonNumber?: number;
  /** writing-line only: region.modelText, or inherited from the preceding
   * writing-line sibling when this region is the blank "trace it again" line. */
  resolvedModelText?: string;
  /** Most recent instruction text on this page (for verb-honest mechanic routing). */
  precedingInstruction?: string;
  /** Picture-grid cells from the same page (for Dibuja pick-mode options). */
  siblingCells?: PageGridCell[];
  native?: boolean;
  pageNumber?: number;
}) {
  // Host chosen once so Colorea never silently becomes tap-select, and
  // Encierra uses the approved pencil circle and Une uses pencil lines.
  const host = interactive
    ? resolveFaithfulHost(region.regionType, precedingInstruction)
    : "static";

  switch (region.regionType) {
    case "illustration-slot":
      if (host === "paint") {
        return (
          <PaintFromRegion
            region={region}
            lessonId={lessonId}
            illustrationSrc={region.illustrationSrc}
            illustrationAlt={region.caption}
            instruction={precedingInstruction}
          />
        );
      }
      return <IllustrationSlot region={region} />;
    case "paint-box":
      // Always PaintCanvas when interactive — never tap fallback
      return interactive ? (
        <PaintFromRegion
          region={region}
          lessonId={lessonId}
          illustrationSrc={region.illustrationSrc}
          illustrationAlt={region.caption ?? region.text}
          instruction={precedingInstruction ?? region.text}
        />
      ) : (
        <div className="fp-draw-box" aria-label={region.text ?? "Colorea"}>
          {region.illustrationSrc ? (
            <LivingIllustration
              src={region.illustrationSrc}
              alt={region.caption ?? ""}
              loading="lazy"
            />
          ) : null}
          {region.text ? <span className="fp-draw-box__hint">{region.text}</span> : null}
        </div>
      );
    case "picture-grid":
      if (host === "pencil-mark") {
        return (
          <InteractivePictureGrid
            region={region}
            accent={accent ?? "hsl(230 75% 58%)"}
            lessonId={lessonId}
            mark="circle"
          />
        );
      }
      if (host === "paint") {
        // Colorea on a grid: paint the first colorable illustration cell as stage
        const cell = (region.cells ?? []).find((c) => c.illustrationSrc) ?? region.cells?.[0];
        return (
          <PaintFromRegion
            region={region}
            lessonId={lessonId}
            illustrationSrc={cell?.illustrationSrc}
            illustrationAlt={cell?.caption}
            instruction={precedingInstruction}
          />
        );
      }
      return interactive ? (
        <InteractivePictureGrid
          region={region}
          accent={accent ?? "hsl(230 75% 58%)"}
          lessonId={lessonId}
          mark={pictureMarkFor(precedingInstruction)}
        />
      ) : (
        <PictureGrid region={region} />
      );
    case "vowel-line-match":
      return interactive ? (
        <PencilVowelLineMatch
          region={region}
          lessonId={lessonId}
          instruction={precedingInstruction}
        />
      ) : (
        <VowelLineMatch region={region} />
      );
    case "vowel-pick-one":
      return interactive ? (
        <InteractiveVowelPickOne
          region={region}
          accent={accent ?? "hsl(230 75% 58%)"}
          lessonId={lessonId}
        />
      ) : (
        <VowelPickOne region={region} />
      );
    case "vowel-match-all":
      return interactive ? (
        <PencilVowelMatchAll
          region={region}
          lessonId={lessonId}
          instruction={precedingInstruction}
        />
      ) : (
        <VowelMatchAll region={region} />
      );
    case "syllable-match":
      return interactive ? (
        <SyllableWordCircle region={region} lessonId={lessonId} />
      ) : (
        <SyllableMatch region={region} />
      );
    case "fill-in-blank":
      return interactive ? (
        <InteractiveFillInBlank
          region={region}
          accent={accent ?? "hsl(230 75% 58%)"}
          lessonId={lessonId}
        />
      ) : (
        <FillInBlank region={region} />
      );
    case "instruction": {
      const instructionText =
        lessonNumber === 16 && region.text ? (
          // Lesson 16 wide-screen design: garden-palette instruction letters.
          <Lesson16GardenText text={region.text} />
        ) : region.text ? (
          printedInstruction(region.text, pageNumber)
        ) : (
          region.text
        );
      return (
        <p className="fp-region--instruction">
          {region.label ? <span className="fp-label">{region.label} </span> : null}
          {instructionText}
          {interactive && region.text ? (
            <EscucharInstruccionButton text={region.text} className="fp-instruction__escuchar" />
          ) : null}
        </p>
      );
    }
    case "writing-line": {
      // Student workbook (interactive) + a faithful stroke template for this
      // model letter → real tracing exercise. The "trace it again" blank
      // line (no modelText of its own) inherits its letter from the
      // preceding writing-line sibling via resolvedModelText, so both
      // repetitions are traceable, not just the first.
      const traceLetter = resolvedModelText ?? region.modelText;
      const hasTemplate = !!traceLetter && getLetterTemplate(traceLetter) !== null;
      // If no verified stroke template exists, preserve the real writing
      // line and printed model. The learner can still use the workbook page.
      if (interactive && hasTemplate) {
        return (
          <div className="fp-writing-line fp-writing-line--trace">
            <WorkbookLetterTrace
              modelText={traceLetter as string}
              accent={accent}
              lessonId={lessonId}
            />
          </div>
        );
      }
      if (interactive && native) {
        // Keep the separately approved page 55 and non-workbook callers unchanged.
        const alignPrintedModel = !!traceLetter && pageNumber !== undefined && pageNumber >= 1 && pageNumber <= 90 && pageNumber !== 55;
        return (
          <div className={`fp-writing-line fp-writing-line--freehand${alignPrintedModel ? " fp-writing-line--model-aligned" : ""}`} data-source-repeat={!region.modelText}>
            {traceLetter && !alignPrintedModel && <span className="fp-writing-line__model">{traceLetter}</span>}
            <DibujaHost
              pageKey={region.id}
              hint={traceLetter}
              lessonId={lessonId}
              initialMode="draw"
              verb="Escribe"
              writingModel={alignPrintedModel ? <span className="fp-writing-line__model" aria-hidden="true">{traceLetter}</span> : undefined}
            />
          </div>
        );
      }
      return (
        <div className="fp-writing-line">
          {region.modelText ? (
            <span className="fp-writing-line__model">{region.modelText}</span>
          ) : null}
          <span className="fp-writing-line__rule" aria-hidden="true" />
        </div>
      );
    }
    case "writing-response":
      return (
        <WorkbookWritingResponse
          pageNumber={Number(region.id.match(/^p(\d+)/)?.[1] ?? 0)}
          interactive={Boolean(interactive)}
        />
      );
    case "draw-box":
      return interactive ? (
        <DibujaFromRegion
          region={region}
          lessonId={lessonId}
          lessonNumber={lessonNumber}
          siblingCells={siblingCells}
          drawOnly={native}
        />
      ) : (
        <div className="fp-draw-box" aria-label={region.text ?? "Espacio para dibujar"}>
          {region.text ? <span className="fp-draw-box__hint">{region.text}</span> : null}
        </div>
      );
    case "reading-sentences":
      return (
        <div className="fp-region--reading-sentences">
          {(region.sentences ?? []).map((sentence, i) => (
            // A printed line that ends mid-sentence runs on into the next one,
            // so a narrow page can let the passage flow (faithful-page.css).
            <Fragment key={i}>
              <p data-runs-on={/[.?!…]$/.test(sentence.trim()) ? undefined : ""}>{printedReadingSentence(sentence, pageNumber)}</p>{" "}
            </Fragment>
          ))}
        </div>
      );
    case "title":
      return native ? (
        <h2 className="fp-native-title">{region.text}</h2>
      ) : (
        <p className="fp-region--title">{region.text}</p>
      );
    case "syllable-bubble":
      return native ? (
        <div className="fp-native-syllables" aria-label={region.text ?? undefined}>
          {(region.text ?? "")
            .split(/\s+/)
            .filter(Boolean)
            .map((syllable) => (
              <span key={syllable}>{syllable}</span>
            ))}
        </div>
      ) : (
        <p className="fp-region--syllable-bubble">{region.text}</p>
      );
    case "vocab-grid":
      return native ? (
        <div
          className="fp-native-vocab"
          style={{ gridTemplateColumns: `repeat(${region.columns ?? 3}, minmax(0, 1fr))` }}
        >
          {(region.text ?? "")
            .split(/\u00c2?\u00b7/)
            .map((word) => word.trim())
            .filter(Boolean)
            .map((word) => (
              <span key={word}>{word}</span>
            ))}
        </div>
      ) : (
        <p className="fp-region--vocab-grid">{region.text}</p>
      );
    case "sentence-line": {
      // The printed source uses small individual boxes on pages 21 and 25,
      // then one full-width frame from page 29 onward, even when it is empty.
      const words = (region.text ?? "").split(/\s{2,}/).map((word) => word.trim()).filter(Boolean);
      const printedFrame = native && pageNumber !== undefined && pageNumber >= 29 && pageNumber <= 89;
      if (words.length === 0) {
        return printedFrame ? <div className="fp-native-sight-words fp-native-sight-words--source" aria-hidden="true" /> : null;
      }
      return native ? (
        <div
          className={`fp-native-sight-words${printedFrame ? " fp-native-sight-words--source" : ""}`}
          data-word-count={words.length}
          aria-label={words.length > 1 ? "Palabras de enlace" : "Palabra de enlace"}
        >
          {words.map((word) => (
            <span key={word} className="fp-native-sight-word">{word}</span>
          ))}
        </div>
      ) : (
        <p className="fp-region--sentence-line">{region.text}</p>
      );
    }
    case "footer":
    case "page-number":
      return native ? null : <p className={`fp-region--${region.regionType}`}>{region.text}</p>;
    default:
      return <p className={`fp-region--${region.regionType}`}>{region.text}</p>;
  }
}

export function FaithfulPageRenderer({
  pageNumber,
  lessonNumber,
  regions,
  fallback,
  interactive,
  fixedLayout = false,
  native = false,
}: FaithfulPageRendererProps) {
  const layout = regions ?? getPageLayout(pageNumber);

  if (!layout) {
    if (fallback !== undefined) return <>{fallback}</>;
    return (
      <PageFrame
        pageNumber={pageNumber}
        lessonNumber={lessonNumber}
        className="faithful-page--pending"
      >
        <p>Página en preparación</p>
      </PageFrame>
    );
  }

  if (fixedLayout) {
    if (
      layout.length > 0 &&
      layout.every((region) => {
        const { x, y, width, height } = region;
        return (
          [x, y, width, height].every(
            (value) => typeof value === "number" && Number.isFinite(value),
          ) &&
          x! >= 0 &&
          y! >= 0 &&
          width! > 0 &&
          height! > 0 &&
          x! + width! <= 1.000001 &&
          y! + height! <= 1.000001
        );
      })
    ) {
      return <FixedLayoutPage pageNumber={pageNumber} regions={layout} interactive={interactive} />;
    }
    if (fallback !== undefined) return <>{fallback}</>;
  }

  // Source-blocked pages (the documented 86–87 scan gap) render ONLY the
  // blocked notice. No inferred regions, artwork, or interactions may leak
  // through even if stale layout data still lists them.
  if (typeof pageNumber === "number" && SOURCE_BLOCKED_WORKBOOK_PAGES.includes(pageNumber)) {
    return (
      <PageFrame
        pageNumber={pageNumber}
        lessonNumber={lessonNumber}
        className="fp-native-blocked-page"
      >
        <p className="fp-source-blocked" data-source-blocked="true" role="note">
          Esta página falta en el escaneo del libro. Su contenido está pendiente de verificación con
          el libro impreso.
        </p>
      </PageFrame>
    );
  }

  const ordered = [...layout].sort((a, b) => a.order - b.order);
  const letterReadingPage =
    native &&
    ordered.some((region) => region.regionType === "vocab-grid") &&
    ordered.filter((region) => region.regionType === "syllable-bubble").length === 2;
  // Lesson 16 wide-screen design uses the shared teal accent (owner-approved
  // Lesson 3 design language) instead of the lesson's blue catalog accent (#356fbd).
  const accent =
    lessonNumber === 16
      ? "#167A72"
      : lessonNumber
        ? CATALOG.find((e) => e.n === lessonNumber)?.color
        : undefined;
  const lessonId = lessonNumber ? String(lessonNumber) : undefined;

  let archetypeClasses: string[] = [];
  if (typeof pageNumber === "number" && pageNumber >= 1 && pageNumber <= 90) {
    try {
      const mapping = archetypeMappingForPage(pageNumber);
      archetypeClasses = mapping.archetypes.map((a) => `faithful-page--archetype-${a}`);
    } catch {
      // Unmapped or mock test page numbers
    }
  }

  // Every letter's writing-line pair is [model line with modelText, blank
  // "trace it again" line with no modelText] — the blank one inherits the
  // model letter from its immediately preceding writing-line sibling so both
  // repetitions are traceable, not just the first.
  const pairWritingForFocus = native && interactive && pageNumber !== 55 &&
    archetypeClasses.includes("faithful-page--archetype-5") &&
    ordered.filter((region) => region.regionType === "writing-line").length === 4;
  let writingLineIndex = 0;
  let lastWritingLineModelText: string | undefined;
  let lastInstructionText: string | undefined;

  // Sibling picture-grid cells on this page — used by DibujaHost pick mode
  // so options stay lesson-faithful (never random clipart).
  const siblingCells: PageGridCell[] = ordered.flatMap((r) =>
    r.regionType === "picture-grid" ? (r.cells ?? []) : [],
  );

  return (
    <PageFrame
      pageNumber={pageNumber}
      lessonNumber={lessonNumber}
      className={
        [
          letterReadingPage ? "fp-native-letter-page" : "",
          pageNumber === 17 ? "faithful-page--archetype4-p17" : "",
          ...archetypeClasses,
        ]
          .filter(Boolean)
          .join(" ") || undefined
      }
    >
      {ordered.map((region) => {
        if (region.regionType === "instruction" && region.text) {
          lastInstructionText = region.text;
        }
        let resolvedModelText: string | undefined;
        let writingBandId: string | undefined;
        if (region.regionType === "writing-line") {
          if (pairWritingForFocus) writingBandId = `page-${pageNumber}-writing-band-${Math.floor(writingLineIndex / 2) + 1}`;
          writingLineIndex += 1;
          resolvedModelText = region.modelText || lastWritingLineModelText;
          lastWritingLineModelText = region.modelText || lastWritingLineModelText;
        }
        return (
          <GretelActivity
            key={region.id}
            id={`page-${pageNumber}-${region.id}`}
            pageNumber={pageNumber}
            kind={region.regionType}
            writingBandId={writingBandId}
          >
            <RegionView
              region={region}
              interactive={interactive}
              accent={accent}
              lessonId={lessonId}
              lessonNumber={lessonNumber}
              resolvedModelText={resolvedModelText}
              precedingInstruction={lastInstructionText}
              siblingCells={siblingCells}
              native={native}
              pageNumber={pageNumber}
            />
          </GretelActivity>
        );
      })}
      {SOURCE_BLOCKED_WORKBOOK_PAGES.includes(pageNumber) ? (
        <p className="fp-source-blocked" data-source-blocked="true" role="note">
          Esta página falta en el escaneo del libro. Su contenido está pendiente de verificación con
          el libro impreso.
        </p>
      ) : null}
    </PageFrame>
  );
}
