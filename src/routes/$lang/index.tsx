import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { HOME_META, homeStructuredData, pageHead, toLocale } from "@/lib/seo";

export const Route = createFileRoute("/$lang/")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const locale = toLocale(params.lang);
    return {
      ...pageHead(`/${locale}`, HOME_META[locale]),
      scripts: homeStructuredData(locale).map((data) => ({
        type: "application/ld+json",
        children: JSON.stringify(data),
      })),
    };
  },
  component: Index,
});
