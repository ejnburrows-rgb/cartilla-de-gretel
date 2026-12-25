import { createFileRoute } from "@tanstack/react-router";
import { PageViewsPrototypeShell } from "@/components/prototypes/PageViewsPrototypeShell";

export const Route = createFileRoute("/prototypes/page-views")({
  component: PageViewsPrototypeShell,
  head: () => ({
    meta: [
      { title: "La Cartilla de Gretel — Prototipos de Página (1–6 y 20–22)" },
      { name: "robots", content: "noindex" },
    ],
  }),
});
