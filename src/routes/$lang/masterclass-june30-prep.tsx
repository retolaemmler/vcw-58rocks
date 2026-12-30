import { createFileRoute } from "@tanstack/react-router";
import MasterclassJune30Survey from "@/pages/MasterclassJune30Survey";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/masterclass-june30-prep")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop preparation survey"),
  component: MasterclassJune30Survey,
});
