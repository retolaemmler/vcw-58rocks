import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { TEAM_META, pageHead, toLocale } from "@/lib/seo";

export const Route = createFileRoute("/$lang/team")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const locale = toLocale(params.lang);
    return pageHead(`/${locale}/team`, TEAM_META[locale]);
  },
  component: () => <Index initialTab="company" />,
});
