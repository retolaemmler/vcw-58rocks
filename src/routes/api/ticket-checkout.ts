import { createFileRoute } from "@tanstack/react-router";
import { reportTicketCheckout } from "@/lib/openai-checkout.server";

export const Route = createFileRoute("/api/ticket-checkout")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: ({ request }) => reportTicketCheckout(request, process.env["OPENAI_ADS_CONVERSIONS_API_KEY"]),
    },
  },
});