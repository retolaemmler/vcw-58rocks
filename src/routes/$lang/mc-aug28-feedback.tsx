import { createFileRoute } from "@tanstack/react-router";
import MasterclassAug28Feedback from "@/pages/MasterclassAug28Feedback";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/mc-aug28-feedback")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop feedback"),
  component: MasterclassAug28Feedback,
});
