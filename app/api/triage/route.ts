import { createClient } from "@supabase/supabase-js";
import { askClaude, errorResponse, parseJsonObject } from "@/lib/claude";
import { SUPABASE_DEFAULTS, projectUrl } from "@/lib/enquiry";
import { TRIAGE_SYSTEM } from "@/lib/prompts";
import { readTriage, type TriageLabel } from "@/lib/triage";

type Row = { id: number; message: string; category: string | null; urgent: boolean | null };

// Labels every row in contact_messages: one model call per message, then the label is saved.
// The steps are fixed here; the model only fills in category and urgent.
// Run it:  curl.exe -X POST http://localhost:3000/api/triage
export async function POST() {
  const env = process.env;
  const supabase = createClient(
    projectUrl(env.SUPABASE_URL?.trim() || SUPABASE_DEFAULTS.url),
    env.SUPABASE_PUBLISHABLE_KEY?.trim() || SUPABASE_DEFAULTS.publishableKey,
    { auth: { persistSession: false } },
  );

  const { data, error } = await supabase.from("contact_messages").select("id, message, category, urgent").order("id");
  if (error) {
    console.error("Triage read failed:", error.message);
    return Response.json({ error: "read-failed", message: "Couldn't read contact_messages." }, { status: 500 });
  }
  const rows = (data ?? []) as Row[];
  // With RLS on and no rule letting the website read, Supabase returns no rows rather than an error.
  if (rows.length === 0) {
    return Response.json({ error: "no-rows", message: "No messages visible. Check the table's RLS rules allow reading." }, { status: 404 });
  }

  const results: { id: number; message: string; before: Partial<TriageLabel> | null; after: TriageLabel | null; changed: boolean; note?: string }[] = [];
  for (const row of rows) {
    const before = row.category === null && row.urgent === null ? null : { category: row.category as TriageLabel["category"], urgent: row.urgent ?? undefined };
    let after: TriageLabel | null;
    try {
      after = readTriage(parseJsonObject(await askClaude({ system: TRIAGE_SYSTEM, text: row.message, maxTokens: 256 })));
    } catch (e) {
      // A rejected key or an unreachable model fails every row the same way, so stop and say why.
      return errorResponse(e);
    }
    if (!after) {
      results.push({ id: row.id, message: row.message, before, after: null, changed: false, note: "The model's reply wasn't an allowed label; nothing saved." });
      continue;
    }
    const saved = await supabase.from("contact_messages").update(after).eq("id", row.id).select("id");
    if (saved.error || !saved.data?.length) {
      console.error("Triage save failed:", saved.error?.message ?? "no row updated (RLS?)");
      results.push({ id: row.id, message: row.message, before, after, changed: false, note: "Label made but not saved. Check the table's RLS rules allow updating." });
      continue;
    }
    const changed = before !== null && (before.category !== after.category || before.urgent !== after.urgent);
    results.push({ id: row.id, message: row.message, before, after, changed });
  }

  return Response.json({
    labelled: results.filter((r) => r.after && !r.note).length,
    changed: results.filter((r) => r.changed).length,
    results,
  });
}
