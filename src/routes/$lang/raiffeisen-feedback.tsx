import { createFileRoute } from "@tanstack/react-router";
import RaiffeisenFeedback from "@/pages/RaiffeisenFeedback";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/raiffeisen-feedback")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Workshop feedback"),
  component: RaiffeisenFeedback,
});
