import { createFileRoute } from "@tanstack/react-router";
import ZugerbergFeedback from "@/pages/ZugerbergFeedback";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/zugerberg-feedback")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop feedback"),
  component: ZugerbergFeedback,
});
