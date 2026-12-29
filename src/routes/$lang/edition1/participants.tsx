import { createFileRoute } from "@tanstack/react-router";
import Edition1Participants from "@/pages/Edition1Participants";

export const Route = createFileRoute("/$lang/edition1/participants")({
  staticData: { sitemap: false },
  component: Edition1Participants,
});
