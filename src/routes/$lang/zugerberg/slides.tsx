import { createFileRoute } from "@tanstack/react-router";
import ZugerbergSlides from "@/pages/ZugerbergSlides";

export const Route = createFileRoute("/$lang/zugerberg/slides")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: ZugerbergSlides,
});
