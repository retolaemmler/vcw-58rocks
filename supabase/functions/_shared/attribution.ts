export interface OrderAttribution {
  source: string;
  medium: string;
  campaign: string;
}

/** Decode the non-sensitive UTM reference attached to a Stripe Payment Link. */
export function decodeOrderAttribution(reference: unknown): OrderAttribution | null {
  if (typeof reference !== "string" || !reference.startsWith("v1_") || reference.length > 200) return null;
  const encoded = reference.slice(3);
  if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;

  try {
    const base64 = encoded.replaceAll("-", "+").replaceAll("_", "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(parsed) || parsed.length !== 3) return null;
    const values: unknown[] = parsed;
    const source = values[0];
    const medium = values[1];
    const campaign = values[2];
    if (typeof source !== "string" || typeof medium !== "string" || typeof campaign !== "string") return null;

    const attribution = {
      source: source.trim().slice(0, 80),
      medium: medium.trim().slice(0, 80),
      campaign: campaign.trim().slice(0, 80),
    };
    return attribution.source || attribution.medium || attribution.campaign ? attribution : null;
  } catch {
    return null;
  }
}
