import { createFileRoute } from "@tanstack/react-router";
import { EveningFeedbackByLang } from "@/components/routing/FeedbackByLang";

export const Route = createFileRoute("/$lang/mc-evening-feedback")({
  staticData: { sitemap: false },
  component: EveningFeedbackByLang,
});
