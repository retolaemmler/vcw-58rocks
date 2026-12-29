import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/$lang/team")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const url = `https://vibecodeworkshop.ch/${params.lang === "de" ? "de" : "en"}/team`;
    return {
      meta: [{ property: "og:url", content: url }],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: () => <Index initialTab="company" />,
});
