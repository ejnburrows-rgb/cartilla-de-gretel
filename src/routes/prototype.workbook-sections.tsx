import { createFileRoute } from "@tanstack/react-router";
import { WorkbookSectionPrototype } from "@/components/prototype/WorkbookSectionPrototype";

export const Route = createFileRoute("/prototype/workbook-sections")({
  component: WorkbookSectionPrototype,
  head: () => ({ meta: [{ title: "Workbook section prototypes — work in progress" }, { name: "robots", content: "noindex" }] }),
});
