import { createFileRoute } from "@tanstack/react-router";
import WorkshopSlides from "@/pages/WorkshopSlides";

export const Route = createFileRoute("/$lang/slides")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: WorkshopSlides,
});
