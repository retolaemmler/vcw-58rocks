import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { VOUCHER_KIND, normalizeVoucherCode } from "../../supabase/functions/_shared/gift-vouchers";

const APP_TAG = "vibe-code-workshop";
const SITE_URL = "https://vibecodeworkshop.ch";
export const VOUCHER_PRICE_ID = "price_1UpYfgDg2gRnG3ush1OzCnaM";
export const TICKET_PRICE_ID = "price_1UIs4hDg2gRnG3usaIQ3KivT";
// 100% off one workshop ticket; only ever applied by the server, never typed by a customer.
export const VOUCHER_COUPON_ID = "vcw-gift-voucher";

export type Lang = "en" | "de";

/** Checkout return links only ever point at this site. */
export function safeOrigin(origin: string | null | undefined) {
  if (!origin) return SITE_URL;
  try {
    const { protocol, hostname, host } = new URL(origin);
    const ours = hostname === "vibecodeworkshop.ch" || hostname === "www.vibecodeworkshop.ch" ||
      hostname.endsWith(".lovable.app") || hostname === "localhost";
    return ours ? `${protocol}//${host}` : SITE_URL;
  } catch {
    return SITE_URL;
  }
}

/** What the buyer wrote on the gift card; kept with the payment so the card opens filled in anywhere. */
export interface GiftCardText { recipient: string; sender: string; message: string }
const CARD_FIELDS = { recipient: ["gift_recipient", 60], sender: ["gift_sender", 60], message: ["gift_message", 240] } as const

export function voucherCheckoutParams(origin: string, lang: Lang, card?: Partial<GiftCardText>) {
  const cardMetadata: Record<string, string> = {};
  for (const field of ["recipient", "sender", "message"] as const) {
    const [key, max] = CARD_FIELDS[field];
    const value = card?.[field]?.trim().slice(0, max);
    if (value) cardMetadata[`metadata[${key}]`] = value;
  }
  return new URLSearchParams({
    ...cardMetadata,
    mode: "payment",
    "line_items[0][price]": VOUCHER_PRICE_ID,
    "line_items[0][quantity]": "1",
    "metadata[app]": APP_TAG,
    "metadata[kind]": VOUCHER_KIND,
    "metadata[lang]": lang,
    success_url: `${origin}/${lang}/voucher?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${lang}/voucher`,
  });
}

/** One seat, fully covered by the voucher: the quantity is fixed and no other code can be added. */
export function redemptionCheckoutParams(origin: string, lang: Lang, code: string, expiresAt: number) {
  return new URLSearchParams({
    mode: "payment",
    "line_items[0][price]": TICKET_PRICE_ID,
    "line_items[0][quantity]": "1",
    "discounts[0][coupon]": VOUCHER_COUPON_ID,
    "metadata[app]": APP_TAG,
    "metadata[voucher_code]": code,
    expires_at: String(expiresAt),
    success_url: `${origin}/${lang}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${lang}/redeem?code=${code}`,
  });
}

interface StripeSession {
  id: string; url: string | null; status: string | null; payment_status: string | null;
  metadata: Record<string, string> | null;
}

async function stripe(path: string, body?: URLSearchParams): Promise<StripeSession | null> {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("Payments are not configured");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${key}`, "Stripe-Version": "2024-06-20",
      ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    ...(body ? { body: body.toString() } : {}),
  });
  if (!res.ok) {
    console.error("Stripe request failed", path.split("/")[0], res.status, await res.text());
    return null;
  }
  return (await res.json()) as StripeSession;
}

export async function createVoucherCheckout(origin: string, lang: Lang, card?: Partial<GiftCardText>) {
  const session = await stripe("checkout/sessions", voucherCheckoutParams(origin, lang, card));
  if (!session?.url) throw new Error("Could not start the payment. Please try again.");
  return { url: session.url };
}

export type VoucherStatus = { status: "ready"; code: string; card: GiftCardText } | { status: "pending" } | { status: "invalid" };

/** Read-only: the code itself is only ever created by the signed payment webhook. */
export async function readVoucherForSession(sessionId: string): Promise<VoucherStatus> {
  const session = await stripe(`checkout/sessions/${sessionId}`);
  if (!session || session.payment_status !== "paid" || session.metadata?.["app"] !== APP_TAG ||
    session.metadata?.["kind"] !== VOUCHER_KIND) return { status: "invalid" };
  const { data, error } = await supabaseAdmin.from("gift_vouchers").select("code, revoked_at")
    .eq("stripe_session_id", session.id).maybeSingle();
  if (error) throw new Error("Could not load the voucher");
  if (!data) return { status: "pending" };
  if (data.revoked_at) return { status: "invalid" }; // payment was refunded or disputed
  const text = (field: keyof GiftCardText) => session.metadata?.[CARD_FIELDS[field][0]] ?? "";
  return { status: "ready", code: data.code, card: { recipient: text("recipient"), sender: text("sender"), message: text("message") } };
}

export type RedemptionStart = { ok: true; url: string } | { ok: false; reason: "invalid" | "busy" };

export async function startRedemption(origin: string, lang: Lang, rawCode: string): Promise<RedemptionStart> {
  const code = normalizeVoucherCode(rawCode);
  if (!code) return { ok: false, reason: "invalid" };

  const { data: voucher, error } = await supabaseAdmin.from("gift_vouchers")
    .select("id, reserved_at, reserved_session_id, redeemed_at, revoked_at").eq("code", code).maybeSingle();
  if (error) throw new Error("Could not check the voucher");
  // A voucher whose payment was refunded or disputed can no longer book a seat.
  if (!voucher || voucher.redeemed_at || voucher.revoked_at) return { ok: false, reason: "invalid" };

  // Continue a booking that was started with this code instead of opening a second one.
  if (voucher.reserved_session_id) {
    const pending = await stripe(`checkout/sessions/${voucher.reserved_session_id}`);
    if (pending?.status === "open" && pending.url) return { ok: true, url: pending.url };
    if (pending?.status === "complete") return { ok: false, reason: "invalid" };
  } else if (voucher.reserved_at && Date.now() - new Date(voucher.reserved_at).getTime() < 60_000) {
    return { ok: false, reason: "busy" };
  }

  // Claim the voucher only if nobody else claimed it since we read it.
  const claim = supabaseAdmin.from("gift_vouchers").update({ reserved_at: new Date().toISOString() })
    .eq("id", voucher.id).is("redeemed_at", null).is("revoked_at", null);
  const { data: claimed, error: claimError } = await (voucher.reserved_at
    ? claim.eq("reserved_at", voucher.reserved_at) : claim.is("reserved_at", null)).select("id");
  if (claimError) throw new Error("Could not check the voucher");
  if (!claimed?.length) return { ok: false, reason: "busy" };

  const expiresAt = Math.floor(Date.now() / 1000) + 31 * 60;
  const session = await stripe("checkout/sessions", redemptionCheckoutParams(origin, lang, code, expiresAt));
  if (!session?.url) throw new Error("Could not start the booking. Please try again.");
  const { error: saveError } = await supabaseAdmin.from("gift_vouchers")
    .update({ reserved_session_id: session.id }).eq("id", voucher.id);
  if (saveError) console.error("Could not store pending voucher booking", saveError.message);
  return { ok: true, url: session.url };
}
