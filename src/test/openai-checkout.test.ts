import { describe, expect, it, vi } from "vitest";
import { reportTicketCheckout } from "@/lib/openai-checkout.server";

function request(body: unknown = { language: "en" }, origin = "https://vibecodeworkshop.ch") {
  return new Request("https://vibecodeworkshop.ch/api/ticket-checkout", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("OpenAI ticket checkout reporting", () => {
  it.each(["en", "de"])("reports a ticket click using the fixed checkout event in %s", async (language) => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
    const before = Date.now();
    expect((await reportTicketCheckout(request({ language }), "test-only-credential", send)).status).toBe(204);
    expect(send).toHaveBeenCalledTimes(1);
    const [url, options] = send.mock.calls[0]!;
    expect(url).toBe("https://bzr.openai.com/v1/events?pid=8roQpe5epZK3PeEwraGXGq");
    const payload = JSON.parse(options!.body as string);
    expect(payload.validate_only).toBe(false);
    expect(payload.events).toHaveLength(1);
    expect(payload.events[0]).toEqual({
      id: expect.any(String), type: "checkout_started", timestamp_ms: expect.any(Number),
      source_url: `https://vibecodeworkshop.ch/${language}`, action_source: "web", data: { type: "contents" },
    });
    expect(payload.events[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(payload.events[0].timestamp_ms).toBeGreaterThanOrEqual(before);
    expect(payload.events[0].timestamp_ms).toBeLessThanOrEqual(Date.now());
    expect(options!.method).toBe("POST");
  });

  it("rejects cross-origin callers before sending anything", async () => {
    const send = vi.fn<typeof fetch>();
    expect((await reportTicketCheckout(request(undefined, "https://other.example"), "test-only", send)).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects arbitrary event injection and invalid languages", async () => {
    const send = vi.fn<typeof fetch>();
    for (const input of [{ language: "fr" }, { language: "en", type: "order_created" }, { source_url: "https://other.example" }]) {
      expect((await reportTicketCheckout(request(input), "test-only", send)).status).toBe(400);
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("returns a safe result when unconfigured or OpenAI fails", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await reportTicketCheckout(request(), undefined, send)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
    expect((await reportTicketCheckout(request(), "test-only", send)).status).toBe(502);
    send.mockRejectedValueOnce(new Error("network unavailable"));
    expect((await reportTicketCheckout(request(), "test-only", send)).status).toBe(502);
    log.mockRestore();
  });
});