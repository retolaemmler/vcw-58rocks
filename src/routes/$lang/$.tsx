import { createFileRoute } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/$lang/$")({
  staticData: { sitemap: false },
  component: NotFound,
});
