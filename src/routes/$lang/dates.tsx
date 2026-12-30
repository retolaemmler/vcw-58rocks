import { createFileRoute } from "@tanstack/react-router";
import UpdateDates from "@/pages/UpdateDates";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/dates")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Update your preferred dates"),
  component: UpdateDates,
});
