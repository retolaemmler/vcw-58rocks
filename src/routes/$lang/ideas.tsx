import { createFileRoute } from "@tanstack/react-router";
import IdeaGenerator from "@/pages/IdeaGenerator";
import { IDEAS_META, pageHead, toLocale } from "@/lib/seo";

export const Route = createFileRoute("/$lang/ideas")({
  staticData: { sitemap: false },
  head: ({ params }) => {
    const locale = toLocale(params.lang);
    return pageHead(`/${locale}/ideas`, IDEAS_META[locale]);
  },
  component: IdeaGenerator,
});
