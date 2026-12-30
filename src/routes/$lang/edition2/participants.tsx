import { createFileRoute } from "@tanstack/react-router";
import Edition2Participants from "@/pages/Edition2Participants";

export const Route = createFileRoute("/$lang/edition2/participants")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Edition 2 participants — Vibe Code Workshop" },
      { name: "description", content: "Connect with the other participants of Vibe Code Workshop edition 2." },
      { property: "og:title", content: "Edition 2 participants — Vibe Code Workshop" },
      { property: "og:description", content: "Connect with the other participants of Vibe Code Workshop edition 2." },
    ],
  }),
  component: Edition2Participants,
});
