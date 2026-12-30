import { createFileRoute } from "@tanstack/react-router";
import MasterclassNov11Survey from "@/pages/MasterclassNov11Survey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/mc-nov11-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: MasterclassNov11Survey,
});
