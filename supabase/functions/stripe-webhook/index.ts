import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendTicketEmails, CALENDAR_BUCKET, CALENDAR_PATH } from "../_shared/ticket-emails.ts";
import { sendTemplateEmail } from "../_shared/transactional-email-templates/send-email.ts";
import { VOUCHER_KIND, applyVoucherReversal, dispatchVoucherEmails, issueVoucher, redeemVoucher, voucherReversalFromEvent, type VoucherStore } from "../_shared/gift-vouchers.ts";
import { decodeOrderAttribution } from "../_shared/attribution.ts";

const SITE_URL = "https://vibecodeworkshop.ch";

// deno-lint-ignore no-explicit-any
function voucherStore(supabase: any): VoucherStore {
  return {
    async findCodeBySession(sessionId) {
      const { data, error } = await supabase.from("gift_vouchers").select("code").eq("stripe_session_id", sessionId).maybeSingle();
      if (error) throw new Error(`Failed to read voucher: ${error.message}`);
      return data?.code ?? null;
    },
    async insert(row) {
      const { error } = await supabase.from("gift_vouchers").insert({
        code: row.code, stripe_session_id: row.sessionId, purchaser_email: row.email,
        purchaser_name: row.name, amount_total: row.amountTotal, currency: row.currency,
      });
      if (error && error.code !== "23505") throw new Error(`Failed to save voucher: ${error.message}`);
      return !error;
    },
    async markRedeemed(code, sessionId) {
      const { data, error } = await supabase.from("gift_vouchers")
        .update({ redeemed_at: new Date().toISOString(), redeemed_session_id: sessionId })
        .eq("code", code).is("redeemed_at", null).is("revoked_at", null).select("id");
      if (error) throw new Error(`Failed to redeem voucher: ${error.message}`);
      return (data?.length ?? 0) > 0;
    },
    async findRedeemedSession(code) {
      const { data, error } = await supabase.from("gift_vouchers").select("redeemed_session_id").eq("code", code).maybeSingle();
      if (error) throw new Error(`Failed to read voucher: ${error.message}`);
      return data?.redeemed_session_id ?? null;
    },
    async revoke(purchaseSessionId, reason) {
      const { error } = await supabase.from("gift_vouchers")
        .update({ revoked_at: new Date().toISOString(), revoked_reason: reason })
        .eq("stripe_session_id", purchaseSessionId).is("revoked_at", null);
      if (error) throw new Error(`Failed to revoke voucher: ${error.message}`);
      const { data, error: readError } = await supabase.from("gift_vouchers")
        .select("code, reserved_session_id, redeemed_session_id").eq("stripe_session_id", purchaseSessionId).maybeSingle();
      if (readError) throw new Error(`Failed to read voucher: ${readError.message}`);
      return data ? { code: data.code, reservedSessionId: data.reserved_session_id ?? null, redeemedSessionId: data.redeemed_session_id ?? null } : null;
    },
    async restoreAfterDispute(purchaseSessionId) {
      const { data, error } = await supabase.from("gift_vouchers")
        .update({ revoked_at: null, revoked_reason: null })
        .eq("stripe_session_id", purchaseSessionId).eq("revoked_reason", "dispute").select("id");
      if (error) throw new Error(`Failed to restore voucher: ${error.message}`);
      return (data?.length ?? 0) > 0;
    },
  };
}

// A refund or bank dispute names the payment, not the checkout: look up the checkout it belongs to.
async function stripeRequest(path: string, method: "GET" | "POST" = "GET") {
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return await fetch(`https://api.stripe.com/v1/${path}`, { method, headers: { Authorization: `Bearer ${key}` } });
}

// deno-lint-ignore no-explicit-any
async function handlePaymentReversal(event: any) {
  const reversal = voucherReversalFromEvent(event);
  if (!reversal) return;
  const res = await stripeRequest(`checkout/sessions?payment_intent=${encodeURIComponent(reversal.paymentIntentId)}&limit=1`);
  if (!res.ok) throw new Error(`Failed to look up checkout for reversed payment: ${res.status}`);
  const sessionId = (await res.json()).data?.[0]?.id;
  if (typeof sessionId !== "string") return; // not a checkout payment
  const backendUrl = Deno.env.get("SUPABASE_URL");
  const backendKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!backendUrl || !backendKey) throw new Error("Server configuration error");
  const result = await applyVoucherReversal(voucherStore(createClient(backendUrl, backendKey)), sessionId, reversal);
  if (!result) return; // payment of another app, or not a voucher
  if (result.restored) return console.log("Gift voucher valid again after won dispute:", sessionId);
  console.log("Gift voucher switched off:", reversal.reason, sessionId);
  if (result.redeemedSessionId) {
    console.error("Reversed voucher payment was already used for booking:", result.redeemedSessionId);
  } else if (result.reservedSessionId) {
    // Close a booking that was still open with this code.
    const expired = await stripeRequest(`checkout/sessions/${result.reservedSessionId}/expire`, "POST");
    if (!expired.ok) console.log("Open voucher booking was not closed (already finished or expired):", expired.status);
  }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const APP_TAG = "vibe-code-workshop";

// Our Stripe account is shared with other apps. Only sessions carrying our own
// metadata tag are processed here.
async function resolveOurMetadata(session: Record<string, any>) {
  const direct = session.metadata ?? {};
  if (direct.app) return direct;

  // Payment Link sessions: fall back to the link's metadata.
  const linkId = typeof session.payment_link === "string"
    ? session.payment_link
    : session.payment_link?.id;
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!linkId || !key) return direct;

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

async function verifyStripeSignature(payload: string, sigHeader: string, secret: string) {
  const parts = Object.fromEntries(
    sigHeader.split(",").map((p) => p.split("=") as [string, string]),
  );
  const timestamp = parts["t"];
  const signature = parts["v1"];
  if (!timestamp || !signature) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const expected = Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, "0")).join("");

  // Constant-time-ish comparison
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  if (diff !== 0) return false;

  // Reject events older than 5 minutes
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  return age < 300;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  const payload = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!WEBHOOK_SECRET || !sig || !(await verifyStripeSignature(payload, sig, WEBHOOK_SECRET))) {
    console.error("Invalid Stripe signature");
    return new Response(JSON.stringify({ error: "Invalid signature" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const event = JSON.parse(payload);
  console.log("Received Stripe event:", event.type);

  if (event.type !== "checkout.session.completed") {
    try {
      await handlePaymentReversal(event);
    } catch (e) {
      console.error("Payment reversal handler error:", e);
      return new Response(JSON.stringify({ error: "Handler error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const session = event.data.object;
    // A booking fully covered by a gift voucher completes without a payment.
    const settled = session.payment_status === "paid" ||
      (session.payment_status === "no_payment_required" && session.amount_total === 0);
    if (!settled) {
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const metadata = await resolveOurMetadata(session);
    if (metadata.app !== APP_TAG) {
      console.log("Ignoring session from another app:", session.id, metadata.app ?? "(no app tag)");
      return new Response(JSON.stringify({ received: true, ignored: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Edition 5 (27.1.27) is the default for any order without edition metadata
    const edition: string | null = metadata.edition ?? "2027-01-27";
    const attribution = decodeOrderAttribution(session.client_reference_id);

    const backendUrl = Deno.env.get('SUPABASE_URL');
    const backendKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!backendUrl || !backendKey) throw new Error('Server configuration error');
    const supabase = createClient(backendUrl, backendKey);

    const customerEmail = session.customer_details?.email ?? session.customer_email;
    const fullName = session.customer_details?.name ?? null;
    const amountFormatted = ((session.amount_total ?? 0) / 100).toFixed(2);
    const displayName = fullName ? fullName.split(" ")[0] : "there";

    // Gift voucher purchase: issue the code, never a ticket.
    if (metadata.kind === VOUCHER_KIND) {
      const code = await issueVoucher(voucherStore(supabase), {
        sessionId: session.id, email: customerEmail ?? null, name: fullName,
        amountTotal: session.amount_total ?? 0, currency: session.currency ?? "chf",
      });
      if (customerEmail) {
        const lang = metadata.lang === "de" ? "de" : "en";
        // The emailed card link carries the purchase's private key; the payment reference alone opens nothing.
        const accessKey = /^[a-f0-9]{48}$/.test(metadata.access_key ?? "") ? `&key=${metadata.access_key}` : "";
        await dispatchVoucherEmails({
          sessionId: session.id, email: customerEmail, name: displayName, amount: amountFormatted, code,
          redeemUrl: `${SITE_URL}/${lang}/redeem?code=${code}`,
          cardUrl: `${SITE_URL}/${lang}/voucher?session_id=${session.id}${accessKey}`,
        }, sendTemplateEmail);
      }
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Booking paid with a gift voucher: the code is used up before the ticket is issued.
    if (metadata.voucher_code && !(await redeemVoucher(voucherStore(supabase), metadata.voucher_code, session.id))) {
      console.error("Voucher already used; no ticket issued for session:", session.id);
      return new Response(JSON.stringify({ received: true, ignored: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: existingOrder } = await supabase
      .from("orders")
      .select("id")
      .eq("stripe_session_id", session.id)
      .maybeSingle();

    if (!existingOrder) {
    const { error: dbError } = await supabase.from("orders").insert({
      stripe_session_id: session.id,
      customer_email: customerEmail,
      contact_name: fullName,
      amount_total: session.amount_total,
      currency: session.currency ?? "chf",
      status: "completed",
      edition,
      utm_source: attribution?.source ?? null,
      utm_medium: attribution?.medium ?? null,
      utm_campaign: attribution?.campaign ?? null,
    });
      if (dbError && dbError.code !== "23505") throw new Error(`Failed to save order: ${dbError.message}`);
    }

    if (customerEmail) {
      const { data: calendar, error: calendarError } = await supabase.storage
        .from(CALENDAR_BUCKET).createSignedUrl(CALENDAR_PATH, 365 * 24 * 60 * 60, { download: "vibe-code-workshop.ics" });
      if (calendarError || !calendar?.signedUrl) throw new Error("Could not create calendar download link");
      await sendTicketEmails({ sessionId: session.id, email: customerEmail, name: displayName,
        company: session.customer_details?.business_name ?? undefined,
        amount: amountFormatted, edition: edition ?? "2027-01-27", calendarUrl: calendar.signedUrl });
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook handler error:", e);
    return new Response(JSON.stringify({ error: "Handler error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
