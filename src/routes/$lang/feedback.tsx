import { createFileRoute } from "@tanstack/react-router";
import { FeedbackByLang } from "@/components/routing/FeedbackByLang";

export const Route = createFileRoute("/$lang/feedback")({
  staticData: { sitemap: false },
  component: FeedbackByLang,
});
