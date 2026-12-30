import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { attachSupabaseAuth, env, runLegacyHandler } from "@/lib/legacy-handler";
import { isValidEmail } from "@/lib/email-format";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_DATES = new Set([
  "2026-05-28",
  "2026-06-11",
  "2026-06-23",
  "2026-06-30",
]);

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const email = typeof body.email === "string" && body.email.length <= 400 ? body.email.trim().toLowerCase() : "";
    const datesInput = Array.isArray(body.preferred_dates) ? body.preferred_dates : [];
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 200) : "";
    const company = typeof body.company === "string" ? body.company.trim().slice(0, 200) : "";

    if (!isValidEmail(email)) {
      return new Response(JSON.stringify({ error: "Valid email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Email addresses alone are not proof of identity. Never reveal whether a
    // signup exists and never update an existing record through this public form.
    if (body.action === "lookup") {
      return new Response(JSON.stringify({ error: "Lookup unavailable" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const preferredDates = datesInput.filter(
      (date: unknown) => typeof date === "string" && ALLOWED_DATES.has(date),
    );

    const supabase = createClient(
      env("SUPABASE_URL")!,
      env("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error: insertError } = await supabase.from("newsletter_signups").insert({
      email,
      name: name || null,
      company: company || null,
      preferred_dates: preferredDates.length ? preferredDates : null,
    });

    // A duplicate means the existing signup is intentionally left untouched.
    // Return the same success shape as a new insert to avoid email enumeration.
    if (insertError && insertError.code !== "23505") {
      console.error("Newsletter insert error", insertError);
      return new Response(JSON.stringify({ error: "Signup failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Newsletter signup error:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

export const updateWaitlistDates = createServerFn({ method: "POST" })
  .middleware([attachSupabaseAuth])
  .inputValidator((input: Record<string, unknown> | undefined) => input ?? {})
  .handler(async ({ data }) => runLegacyHandler(handle, getRequest(), data));
