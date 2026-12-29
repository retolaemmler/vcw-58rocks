import { z } from "zod";

const checkoutInput = z.object({ language: z.enum(["en", "de"]) }).strict();
const PIXEL_ID = "8roQpe5epZK3PeEwraGXGq";

// Narrow, same-origin click reporting only: callers cannot choose event types,
// destinations, timestamps, user identifiers, or arbitrary source URLs.
export async function reportTicketCheckout(request: Request, apiKey: string | undefined, send: typeof fetch = fetch): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin || request.headers.get("Sec-Fetch-Site") === "cross-site") {
    return new Response(null, { status: 403, headers });
  }
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
    return new Response(null, { status: 415, headers });
  }
  let input: z.infer<typeof checkoutInput>;
  try {
    const body = await request.text();
    if (body.length > 128) return new Response(null, { status: 413, headers });
    input = checkoutInput.parse(JSON.parse(body));
  } catch {
    return new Response(null, { status: 400, headers });
  }
  if (!apiKey) return new Response(null, { status: 503, headers });

  try {
    const response = await send(`https://bzr.openai.com/v1/events?pid=${PIXEL_ID}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        validate_only: false,
        events: [{
          id: crypto.randomUUID(),
          type: "checkout_started",
          timestamp_ms: Date.now(),
          source_url: `https://vibecodeworkshop.ch/${input.language}`,
          action_source: "web",
          data: { type: "contents" },
        }],
      }),
      signal: AbortSignal.timeout(5000),
    });
    // Never expose upstream payloads or authentication details to visitors.
    if (!response.ok) {
      console.error("OpenAI checkout event rejected", response.status);
      return new Response(null, { status: 502, headers });
    }
    return new Response(null, { status: 204, headers });
  } catch {
    console.error("OpenAI checkout event unavailable");
    return new Response(null, { status: 502, headers });
  }
}