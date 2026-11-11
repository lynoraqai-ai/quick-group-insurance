import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { appendQuote } from "../_shared/google-sheets.ts";

Deno.serve(async (request) => {
  const expected = Deno.env.get("SYNC_CRON_SECRET");
  if (request.method !== "POST" || !expected || request.headers.get("x-sync-secret") !== expected) {
    return new Response("Unauthorized", { status: 401 });
  }
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return Response.json({ error: "Supabase secrets are missing" }, { status: 503 });
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data: rows, error } = await supabase.from("quote_requests").select("*").is("sheet_synced_at", null).order("created_at").limit(100);
  if (error) return Response.json({ error: "Could not load pending quotes" }, { status: 503 });

  let synced = 0;
  for (const row of rows || []) {
    try {
      await appendQuote(row);
      await supabase.from("quote_requests").update({ sheet_synced_at: new Date().toISOString(), sheet_sync_error: null }).eq("id", row.id);
      synced++;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Google Sheets sync failed";
      await supabase.from("quote_requests").update({ sheet_sync_error: message.slice(0, 500) }).eq("id", row.id);
    }
  }
  return Response.json({ synced, pending: (rows || []).length - synced });
});
