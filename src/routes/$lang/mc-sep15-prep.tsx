import { createFileRoute } from "@tanstack/react-router";
import MasterclassSep15Survey from "@/pages/MasterclassSep15Survey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/mc-sep15-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: MasterclassSep15Survey,
});
