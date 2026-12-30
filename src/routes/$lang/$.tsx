import { createFileRoute } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/$")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Page not found"),
  component: NotFound,
});
