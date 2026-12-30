import { createFileRoute } from "@tanstack/react-router";
import Admin from "@/pages/Admin";
import { privatePageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/admin")({
  staticData: { sitemap: false },
  head: () => privatePageHead("Admin"),
  component: Admin,
});
