import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { attachSupabaseAuth, env, runLegacyHandler } from "@/lib/legacy-handler";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const KIND = "zugerberg_prep";
const AI_OPTIONS = [
  "Noch nie ausprobiert",
  "Ein bisschen herumgespielt, nichts Ernsthaftes",
  "Schon eine App gebaut und veröffentlicht",
];
const LOVABLE_OPTIONS = [
  "Davon gehört",
  "Eine Demo gesehen",
  "Ein wenig damit experimentiert",
  "Etwas Echtes damit gebaut",
];
const GOAL_CHIPS = [
  "Meine erste App bauen",
  "Eine Idee schnell prototypisieren",
  "Verstehen, was möglich ist",
  "Mit anderen Builders vernetzen",
  "Spass haben 🎉",
];
const SUCCESS_CHIPS = [
  "Mit einer funktionierenden App nach Hause gehen",
  "Lovable selbständig nutzen können",
  "Klare Roadmap für mein Projekt",
  "Neue Kontakte geknüpft",
  "Neues Mindset zum Coden",
];
const BLOCK_CHIPS = [
  "E-Mail",
  "Zahlungen (z.B. Stripe)",
  "Benutzer-Login",
  "CRM (z.B. HubSpot)",
  "Buchhaltung (z.B. Bexio)",
  "Datenbank / Speicher",
  "Datei-Uploads",
  "Karten / Standort",
  "Kalender",
  "API-Integrationen",
  "KI-Funktionen (z.B. OpenAI)",
];

type ResponseRow = Record<string, string | null>;

type Count = { name: string; value: number };

const sortedCounts = (counts: Map<string, number>): Count[] =>
  Array.from(counts, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

function countSingle(rows: ResponseRow[], key: string, options: string[]): Count[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const answer = row[key]?.trim() ?? "";
    const option = options.find((item) => answer.startsWith(item));
    if (option) counts.set(option, (counts.get(option) ?? 0) + 1);
  }
  return sortedCounts(counts);
}

function countMultiple(rows: ResponseRow[], key: string, options: string[]): Count[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const answer = row[key] ?? "";
    for (const option of options) {
      if (answer.includes(option)) counts.set(option, (counts.get(option) ?? 0) + 1);
    }
  }
  return sortedCounts(counts);
}

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const unauthorized = () => new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    // Survey statistics are for signed-in workshop admins only.
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return unauthorized();
    const userClient = createClient(
      env("SUPABASE_URL")!,
      env("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user } } = await userClient.auth.getUser();
    if (!user?.email) return unauthorized();

    const supabase = createClient(
      env("SUPABASE_URL")!,
      env("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: adminRow } = await supabase
      .from("admin_allowed_emails").select("id").eq("email", user.email).maybeSingle();
    if (!adminRow) return unauthorized();

    const { data: token } = await supabase
      .from("survey_tokens").select("id").eq("kind", KIND).limit(1).maybeSingle();

    if (!token) {
      return new Response(JSON.stringify({ summary: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Raw answers stay on the server. The public deck receives only counts for
    // fixed options; free-text answers, row IDs, timestamps and ideas never leave it.
    const { data: rows, error } = await supabase
      .from("survey_responses")
      .select("ai_coding_experience, lovable_experience, workshop_goals, success_criteria, building_blocks")
      .eq("token_id", token.id)
      .limit(500);

    if (error) throw error;

    const responses = (rows ?? []) as ResponseRow[];
    const summary = {
      total: responses.length,
      beginners: responses.filter((row) =>
        (row["ai_coding_experience"] ?? "").toLowerCase().startsWith("noch nie"),
      ).length,
      ai: countSingle(responses, "ai_coding_experience", AI_OPTIONS),
      lovable: countSingle(responses, "lovable_experience", LOVABLE_OPTIONS),
      goals: countMultiple(responses, "workshop_goals", GOAL_CHIPS),
      success: countMultiple(responses, "success_criteria", SUCCESS_CHIPS),
      blocks: countMultiple(responses, "building_blocks", BLOCK_CHIPS),
    };

    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Zugerberg slide aggregation failed:", e);
    return new Response(JSON.stringify({ error: "Unable to load slide statistics" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

export const zugerbergSlidesData = createServerFn({ method: "POST" })
  .middleware([attachSupabaseAuth])
  .inputValidator((input: Record<string, unknown> | undefined) => input ?? {})
  .handler(async ({ data }) => runLegacyHandler(handle, getRequest(), data));
