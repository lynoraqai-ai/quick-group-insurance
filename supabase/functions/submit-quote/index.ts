import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const categories: Record<string, string[]> = {
  "Vehicle Insurance": ["Sedan", "Saloon", "Station Wagon", "MPV", "Pickup Vehicle"],
  "Motorcycle Insurance": ["Personal Motorcycle", "Other Motorcycle Category"],
  "Commercial Vehicle Insurance": ["Heavy Truck", "Hand Truck", "Trailer", "Bus", "Water Tanker", "Other Commercial Vehicle"],
};
const emirates = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Fujairah", "Ras Al Khaimah", "Umm Al Quwain"];
const corsHeaders = { "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS", "vary": "Origin" };

function isAllowedOrigin(origin: string | null) {
  const configured = (Deno.env.get("SITE_ORIGIN") || "https://quickgroup.services,https://www.quickgroup.services,https://quick-group-insurance.pages.dev,http://localhost:8000,http://localhost:5173")
    .split(",").map((value) => value.trim()).filter(Boolean);
  return !!origin && configured.includes(origin);
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json", ...(isAllowedOrigin(origin) ? { "access-control-allow-origin": origin! } : {}) },
  });
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");
  if (request.method === "OPTIONS") return isAllowedOrigin(origin)
    ? new Response("ok", { headers: { ...corsHeaders, "access-control-allow-origin": origin! } })
    : new Response("Origin not allowed", { status: 403 });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  if (!isAllowedOrigin(origin)) return json({ error: "This website is not allowed to submit quotes" }, 403, origin);

  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, origin); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Invalid quote details" }, 400, origin);
  const str = (key: string) => typeof input[key] === "string" ? (input[key] as string).trim() : "";
  const year = Number(input.manufacturing_year);
  const category = str("insurance_category");
  const row = {
    full_name: str("full_name"), mobile: str("mobile"), email: str("email"), emirate: str("emirate"),
    insurance_category: category, vehicle_type: str("vehicle_type"), vehicle_make: str("vehicle_make"),
    vehicle_model: str("vehicle_model"), manufacturing_year: year, coverage: str("coverage"),
    additional_info: str("additional_info") || null,
  };
  if (row.full_name.length < 3 || row.full_name.length > 120 || !/^\+?[0-9 ]{9,15}$/.test(row.mobile) ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email) || !emirates.includes(row.emirate) ||
      !categories[category]?.includes(row.vehicle_type) || row.vehicle_make.length < 1 || row.vehicle_make.length > 60 ||
      row.vehicle_model.length < 1 || row.vehicle_model.length > 60 || !Number.isInteger(year) || year < 1970 || year > new Date().getFullYear() + 1 ||
      !["TPL", "Comprehensive"].includes(row.coverage) || (row.additional_info && row.additional_info.length > 1000)) {
    return json({ error: "Please check the quote details and try again" }, 400, origin);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Quote service is not configured" }, 503, origin);
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("quote_requests").insert(row).select("*").single();
  if (error) {
    console.error("quote insert failed", error.message);
    return json({ error: "We could not save your quote. Please try WhatsApp or email." }, 503, origin);
  }

  try {
    const mailerooKey = Deno.env.get("MAILEROO_SENDING_KEY");
    const adminEmail = Deno.env.get("MAILEROO_ADMIN_EMAIL");
    if (!mailerooKey || !adminEmail) throw new Error("Maileroo notification secrets are not configured");
    const escapeHtml = (value: string | number | null) => String(value ?? "").replace(/[&<>\"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]!);
    const fields: Array<[string, string | number | null]> = [
      ["Quote ID", data.id], ["Submitted", data.created_at], ["Name", row.full_name], ["Mobile", row.mobile],
      ["Email", row.email], ["Emirate", row.emirate], ["Category", row.insurance_category],
      ["Vehicle type", row.vehicle_type], ["Make", row.vehicle_make], ["Model", row.vehicle_model],
      ["Year", row.manufacturing_year], ["Coverage", row.coverage], ["Additional info", row.additional_info],
    ];
    const html = `<h2>New QUICK GROUP insurance enquiry</h2><table cellpadding="8" cellspacing="0" border="1">${fields.map(([label, value]) => `<tr><th align="left">${escapeHtml(label)}</th><td>${escapeHtml(value) || "—"}</td></tr>`).join("")}</table>`;
    const plain = `New QUICK GROUP insurance enquiry\n\n${fields.map(([label, value]) => `${label}: ${value ?? "—"}`).join("\n")}`;
    const mailResponse = await fetch("https://smtp.maileroo.com/api/v2/emails", {
      method: "POST",
      headers: { "content-type": "application/json", "X-Api-Key": mailerooKey },
      body: JSON.stringify({
        from: { address: "alert@quickgroup.maileroo.app", display_name: "QUICK GROUP Website" },
        to: [{ address: adminEmail }],
        reply_to: { address: row.email, display_name: row.full_name },
        subject: `New insurance enquiry: ${row.full_name}`,
        html,
        plain,
        tags: { source: "quote-form", quote_id: String(data.id) },
      }),
    });
    if (!mailResponse.ok) throw new Error(`Maileroo returned ${mailResponse.status}`);
  } catch (error) {
    console.error("quote saved; admin notification failed", data.id, error instanceof Error ? error.message : error);
  }

  try {
    const scriptUrl = Deno.env.get("GOOGLE_APPS_SCRIPT_URL");
    const scriptSecret = Deno.env.get("GOOGLE_SHEETS_SHARED_SECRET");
    if (!scriptUrl || !scriptSecret) throw new Error("Google Apps Script secrets are not configured");
    const sheetResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: scriptSecret, quote: data }),
    });
    if (!sheetResponse.ok) throw new Error(`Google Apps Script request failed (${sheetResponse.status})`);
    const sheetResult = await sheetResponse.json();
    if (!sheetResult?.ok) throw new Error(sheetResult?.error || "Google Apps Script could not save the quote");
    await supabase.from("quote_requests").update({ sheet_synced_at: new Date().toISOString(), sheet_sync_error: null }).eq("id", data.id);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Google Sheets sync failed";
    console.error("quote saved; sheet sync failed", data.id, message);
    await supabase.from("quote_requests").update({ sheet_sync_error: message.slice(0, 500) }).eq("id", data.id);
  }
  return json({ ok: true, id: data.id }, 201, origin);
});
