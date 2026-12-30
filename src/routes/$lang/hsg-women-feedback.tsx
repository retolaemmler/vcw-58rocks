import { createFileRoute } from "@tanstack/react-router";
import HsgWomenFeedback from "@/pages/HsgWomenFeedback";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/hsg-women-feedback")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop feedback"),
  component: HsgWomenFeedback,
});
