import { createFileRoute } from "@tanstack/react-router";
import { EveningFeedbackByLang } from "@/components/routing/FeedbackByLang";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/mc-evening-feedback")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop feedback"),
  component: EveningFeedbackByLang,
});
