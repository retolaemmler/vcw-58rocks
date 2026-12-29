import { createFileRoute } from "@tanstack/react-router";
import MasterclassAug28Feedback from "@/pages/MasterclassAug28Feedback";

export const Route = createFileRoute("/$lang/mc-aug28-feedback")({
  staticData: { sitemap: false },
  component: MasterclassAug28Feedback,
});
