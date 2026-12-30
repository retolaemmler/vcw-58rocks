import { createFileRoute } from "@tanstack/react-router";
import Edition1Participants from "@/pages/Edition1Participants";

export const Route = createFileRoute("/$lang/edition1/participants")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Edition 1 participants — Vibe Code Workshop" },
      { name: "description", content: "Connect with the other participants of Vibe Code Workshop edition 1." },
      { property: "og:title", content: "Edition 1 participants — Vibe Code Workshop" },
      { property: "og:description", content: "Connect with the other participants of Vibe Code Workshop edition 1." },
    ],
  }),
  component: Edition1Participants,
});
