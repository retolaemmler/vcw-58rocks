import { createFileRoute } from "@tanstack/react-router";
import ZugerbergSurvey from "@/pages/ZugerbergSurvey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/zugerberg-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: ZugerbergSurvey,
});
