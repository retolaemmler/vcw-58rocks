import { createFileRoute } from "@tanstack/react-router";
import Edition2Participants from "@/pages/Edition2Participants";

export const Route = createFileRoute("/$lang/edition2/participants")({
  staticData: { sitemap: false },
  component: Edition2Participants,
});
