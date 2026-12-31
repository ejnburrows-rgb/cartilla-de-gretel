import { useMemo, useState, type ReactNode } from "react";
import layouts from "@/data/page-layouts.json";
import type { PageRegion } from "@/lib/book-faithful";
import { ActivityContext, type ActivityContextValue } from "@/lib/activity-events";
import { InteractivePictureGrid } from "@/components/cartilla/InteractivePageExercises";
import { PageFrame } from "@/components/cartilla/PageFrame";
import "@/styles/prototype-workbook-sections.css";

const page = layouts.pages["7"].regions;
const instruction = page.find((item) => item.id === "p7-instr") as PageRegion;
const sourceRegion = page.find((item) => item.id === "p7-grid") as PageRegion;
// The source page shows a pair of eyes; retain the original answer key.
const region: PageRegion = { ...sourceRegion, cells: sourceRegion.cells?.map((cell) => cell.caption === "ojo" ? { ...cell, caption: "ojos" } : cell) };
type Mode = "A" | "B" | "both";

/** These preview exercises do not write learner activity state or completion. */
function IsolatedActivity({ children, option }: { children: ReactNode; option: string }) {
  const [complete, setComplete] = useState(false);
  const context = useMemo<ActivityContextValue>(() => ({
    activityId: `section-preview-picture-${option}`,
    isolated: true,
    isCurrent: () => true,
    onEvent: (type) => { if (type === "activity:complete") setComplete(true); },
  }), [option]);
  return <ActivityContext.Provider value={context}>
    <p className="section-preview__status" role="status">{complete ? "Actividad completada" : "Actividad pendiente"}</p>
    {children}
  </ActivityContext.Provider>;
}

function PictureOption({ variant }: { variant: "A" | "B" }) {
  return <section className={`section-preview__option section-preview__option--${variant.toLowerCase()}`} aria-label={`Opción ${variant}`}>
    <div className="section-preview__option-heading"><span>Opción {variant}</span><span>{variant === "A" ? "Página digital" : "Página digital ajustada"}</span></div>
    <IsolatedActivity option={variant}>
      <div className="section-preview__source-page">
        <PageFrame pageNumber={7} lessonNumber={3} paperOnly>
          <p className="section-preview__instruction"><strong>{instruction.label}</strong><br />{instruction.text?.split(/(A a)/).map((part, index) => part === "A a" ? <span key={index} className="fp-target-emphasis">{part}</span> : part)}</p>
          <InteractivePictureGrid region={region} accent="#188f83" mark="x" />
        </PageFrame>
      </div>
    </IsolatedActivity>
  </section>;
}

export function WorkbookSectionPrototype() {
  const [mode, setMode] = useState<Mode>("both");
  return <main className="section-preview">
    <header className="section-preview__header">
      <div><p className="section-preview__eyebrow">La Cartilla de Gretel · Revisión</p><h1>Secciones del cuaderno</h1><p>Vista de trabajo: solo identificación de dibujos. B solo cambia la escala; la comparación y las demás secciones aún no están listas.</p></div>
      <div className="section-preview__switch" role="group" aria-label="Opciones de vista">
        {(["A", "B", "both"] as const).map((value) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{value === "both" ? "Ambas" : `Opción ${value}`}</button>)}
      </div>
    </header>
    <div className="section-preview__context"><span>Lección 3 · Aa · Página 7</span><strong>Identificación del sonido</strong><span>Sin conexión a datos de alumnos</span></div>
    <div className={`section-preview__options ${mode === "both" ? "section-preview__options--both" : ""}`}>
      <div hidden={mode === "B"}><PictureOption variant="A" /></div>
      <div hidden={mode === "A"}><PictureOption variant="B" /></div>
    </div>
  </main>;
}
