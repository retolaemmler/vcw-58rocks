export interface TicketAttribution {
  source: string;
  medium: string;
  campaign: string;
}

const STORAGE_KEY = "vcw.ticket-attribution.v1";
const MAX_VALUE_LENGTH = 40;
const MAX_REFERENCE_LENGTH = 200;

const clean = (value: unknown): string =>
  typeof value === "string" ? value.trim().slice(0, MAX_VALUE_LENGTH) : "";

export function parseTicketAttribution(value: unknown): TicketAttribution | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const attribution = {
    source: clean(record["source"]),
    medium: clean(record["medium"]),
    campaign: clean(record["campaign"]),
  };
  return attribution.source || attribution.medium || attribution.campaign ? attribution : null;
}

export function attributionFromSearch(search: string): TicketAttribution | null {
  const params = new URLSearchParams(search);
  return parseTicketAttribution({
    source: params.get("utm_source"),
    medium: params.get("utm_medium"),
    campaign: params.get("utm_campaign"),
  });
}

export function captureAttribution(search: string): TicketAttribution | null {
  const attribution = attributionFromSearch(search);
  if (!attribution || typeof window === "undefined") return attribution;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    // Checkout still works when browser storage is unavailable.
  }
  return attribution;
}

export function readAttribution(search: string): TicketAttribution | null {
  const current = attributionFromSearch(search);
  if (current || typeof window === "undefined") return current;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    return stored ? parseTicketAttribution(JSON.parse(stored)) : null;
  } catch {
    return null;
  }
}

/** Stripe Payment Links allow this URL-safe reference, up to 200 characters. */
export function encodeAttribution(attribution: TicketAttribution): string | null {
  const normalized = parseTicketAttribution(attribution);
  if (!normalized) return null;
  const bytes = new TextEncoder().encode(JSON.stringify([
    normalized.source,
    normalized.medium,
    normalized.campaign,
  ]));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const encoded = btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  const reference = `v1_${encoded}`;
  return reference.length <= MAX_REFERENCE_LENGTH ? reference : null;
}

export function buildTicketCheckoutUrl(baseUrl: string, attribution: TicketAttribution | null): string {
  const reference = attribution ? encodeAttribution(attribution) : null;
  if (!reference) return baseUrl;
  const url = new URL(baseUrl);
  url.searchParams.set("client_reference_id", reference);
  return url.toString();
}
