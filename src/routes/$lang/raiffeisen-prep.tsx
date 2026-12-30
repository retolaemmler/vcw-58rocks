import { createFileRoute } from "@tanstack/react-router";
import RaiffeisenSurvey from "@/pages/RaiffeisenSurvey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/raiffeisen-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: RaiffeisenSurvey,
});
