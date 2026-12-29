import { createFileRoute } from "@tanstack/react-router";
import MasterclassJune30Survey from "@/pages/MasterclassJune30Survey";

export const Route = createFileRoute("/$lang/masterclass-june30-prep")({
  staticData: { sitemap: false },
  component: MasterclassJune30Survey,
});
