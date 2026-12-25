import type { ReactNode } from "react";
import { PAGE_META, type WorkbookPageNumber } from "./pageViewsData";
export function WorkbookPageFrame({
  n,
  children,
  hideTrace,
}: {
  hideTrace: boolean;
  n: WorkbookPageNumber;
  children: ReactNode;
}) {
  const m = PAGE_META[n];
  return (
    <article className={"folio " + m.borderSide + " n" + n}>
      <svg aria-hidden="true" className="edge" width="28" height="100%">
        <defs>
          <pattern
            id="pagewave"
            width="28"
            height="94"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 0H19 Q32 23 19 47 T19 94 H0Z" fill="#138a72" />
          </pattern>
        </defs>
        <rect width="28" height="100%" fill="url(#pagewave)" />
      </svg>
      {!hideTrace && n !== 21 && (
        <p className="instructions">
          {n <= 5 && <strong>Instrucciones</strong>}
          {m.instruction}
        </p>
      )}
      {children}
      <footer>
        Lección {m.lesson}
        <b>
          <span>{n}</span>
        </b>
      </footer>
    </article>
  );
}
