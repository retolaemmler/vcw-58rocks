import { beforeEach, describe, expect, it } from "vitest";
import {
  attributionFromSearch,
  buildTicketCheckoutUrl,
  captureAttribution,
  encodeAttribution,
  readAttribution,
} from "@/lib/attribution";
import { decodeOrderAttribution } from "../../supabase/functions/_shared/attribution";

const campaign = { source: "chatgpt", medium: "cpc", campaign: "jan2027" };

describe("ticket ad attribution", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("reads the campaign tags from the landing URL", () => {
    expect(attributionFromSearch("?utm_source=chatgpt&utm_medium=cpc&utm_campaign=jan2027")).toEqual(campaign);
  });

  it("keeps the landing campaign when the visitor moves to a page without tags", () => {
    captureAttribution("?utm_source=chatgpt&utm_medium=cpc&utm_campaign=jan2027");
    expect(readAttribution("")).toEqual(campaign);
  });

  it("adds a Stripe-safe reference that the webhook can decode", () => {
    const url = buildTicketCheckoutUrl("https://buy.stripe.com/aFa3cvg0tfW55qk5tCfIs0n", campaign);
    const reference = new URL(url).searchParams.get("client_reference_id");
    expect(reference).toMatch(/^v1_[A-Za-z0-9_-]+$/);
    expect(reference!.length).toBeLessThanOrEqual(200);
    expect(decodeOrderAttribution(reference)).toEqual(campaign);
  });

  it("leaves checkout untouched without campaign tags or with an invalid reference", () => {
    expect(buildTicketCheckoutUrl("https://buy.stripe.com/aFa3cvg0tfW55qk5tCfIs0n", null)).toBe("https://buy.stripe.com/aFa3cvg0tfW55qk5tCfIs0n");
    expect(decodeOrderAttribution("not-a-campaign")).toBeNull();
    expect(decodeOrderAttribution("v1_not-base64!")).toBeNull();
    expect(encodeAttribution({ source: "", medium: "", campaign: "" })).toBeNull();
  });
});
