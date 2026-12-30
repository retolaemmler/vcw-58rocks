import { createFileRoute } from "@tanstack/react-router";
import { FeedbackByLang } from "@/components/routing/FeedbackByLang";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/postsurvey")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop feedback"),
  component: FeedbackByLang,
});
