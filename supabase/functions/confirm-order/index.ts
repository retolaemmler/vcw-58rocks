import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { CALENDAR_BUCKET, CALENDAR_PATH } from "../_shared/ticket-emails.ts";
import { sendTemplateEmail } from "../_shared/transactional-email-templates/send-email.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const APP_TAG = "vibe-code-workshop";

// The Stripe account is shared with other apps — only handle our own sessions.
async function resolveOurMetadata(session: Record<string, any>, key: string) {
  const direct = session.metadata ?? {};
  if (direct.app) return direct;

  const linkId = typeof session.payment_link === "string"
    ? session.payment_link
    : session.payment_link?.id;
  if (!linkId) return direct;

  const res = await fetch(`https://api.stripe.com/v1/payment_links/${linkId}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!res.ok) {
    console.error("Failed to fetch payment link metadata:", await res.text());
    return direct;
  }
  const link = await res.json();
  return { ...(link.metadata ?? {}), ...direct };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const backendUrl = Deno.env.get('SUPABASE_URL');
    const backendKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!backendUrl || !backendKey) throw new Error('Server configuration error');
    const { session_id, test_confirmation } = await req.json();

    // Server-authorized diagnostic: fixed template and fixed recipient, no order insertion.
    if (test_confirmation === true) {
      const key = Deno.env.get('LOVABLE_API_KEY');
      if (!key || req.headers.get('Authorization') !== `Bearer ${key}`) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const client = createClient(backendUrl, backendKey);
      const { data: calendar, error } = await client.storage.from(CALENDAR_BUCKET)
        .createSignedUrl(CALENDAR_PATH, 365 * 24 * 60 * 60, { download: 'vibe-code-workshop.ics' });
      if (error || !calendar?.signedUrl) throw new Error('Could not create calendar download link');
      const result = await sendTemplateEmail('ticket-confirmation', 'rlaemmler@gmail.com', {
        templateData: { name: 'Reto', amount: '299.00', isTest: true, calendarUrl: calendar.signedUrl },
        idempotencyKey: 'ticket-confirmation-test-lovable-20261114',
      });
      return new Response(JSON.stringify(result), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    if (typeof session_id !== 'string' || !/^cs_[a-zA-Z0-9_]+$/.test(session_id) || session_id.length > 255) {
      throw new Error("Missing session_id");
    }

    const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
    if (!STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not configured");
    }

    // Fetch checkout session from Stripe API
    const stripeRes = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${session_id}`,
      {
        headers: {
          Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
        },
      }
    );

    if (!stripeRes.ok) {
      const err = await stripeRes.text();
      console.error("Stripe API error:", err);
      throw new Error("Failed to fetch Stripe session");
    }

    const session = await stripeRes.json();


    // A booking fully covered by a gift voucher completes without a payment.
    const settled = session.payment_status === "paid" ||
      (session.payment_status === "no_payment_required" && session.amount_total === 0);
    if (!settled) {
      return new Response(
        JSON.stringify({ error: "Payment not completed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const metadata = await resolveOurMetadata(session, STRIPE_SECRET_KEY);
    if (metadata.app !== APP_TAG) {
      console.log("Ignoring session from another app:", session.id, metadata.app ?? "(no app tag)");
      return new Response(
        JSON.stringify({ error: "Session does not belong to this app" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    // Only the signed Stripe webhook may persist orders or deliver tickets.
    // This browser-called endpoint verifies payment and reads back the webhook's
    // order when available, but never performs fulfillment itself.
    const supabase = createClient(backendUrl, backendKey);
    const { data: existingOrder, error: orderError } = await supabase
      .from("orders")
      .select("customer_email, customer_name, contact_name, amount_total, currency")
      .eq("stripe_session_id", session.id)
      .maybeSingle();

    if (orderError) {
      console.error("Order read error:", orderError);
      throw new Error("Failed to read order");
    }

    const customerEmail = session.customer_details?.email ?? session.customer_email;
    const customerCompanyName = session.customer_details?.business_name ?? session.customer_details?.name ?? null;
    const contactName = session.customer_details?.individual_name ?? session.customer_details?.name ?? null;

    return new Response(
      JSON.stringify({
        success: true,
        email_delivery: "pending",
        fulfillment: existingOrder ? "recorded" : "webhook_pending",
        order: existingOrder ?? {
          customer_email: customerEmail,
          customer_name: customerCompanyName,
          contact_name: contactName,
          amount_total: session.amount_total,
          currency: session.currency,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
