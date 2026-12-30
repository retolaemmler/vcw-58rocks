import { createFileRoute } from "@tanstack/react-router";
import MasterclassAug28Survey from "@/pages/MasterclassAug28Survey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/mc-aug28-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: MasterclassAug28Survey,
});
