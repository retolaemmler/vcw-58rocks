import { createFileRoute } from "@tanstack/react-router";
import HsgWomenSurvey from "@/pages/HsgWomenSurvey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/hsg-women-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: HsgWomenSurvey,
});
