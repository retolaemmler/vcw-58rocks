import { createFileRoute } from "@tanstack/react-router";
import Survey from "@/pages/Survey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/prepsurvey")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: Survey,
});
