import { createFileRoute } from "@tanstack/react-router";
import MasterclassAug28Survey from "@/pages/MasterclassAug28Survey";

export const Route = createFileRoute("/$lang/mc-aug28-prep")({
  staticData: { sitemap: false },
  component: MasterclassAug28Survey,
});
