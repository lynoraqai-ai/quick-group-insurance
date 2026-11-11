export async function appendQuote(row: Record<string, unknown>): Promise<void> {
  const endpoint = Deno.env.get("GOOGLE_APPS_SCRIPT_URL");
  const secret = Deno.env.get("GOOGLE_SHEETS_SHARED_SECRET");
  if (!endpoint || !secret) throw new Error("Google Apps Script secrets are not configured");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret, quote: row }),
  });
  if (!response.ok) throw new Error(`Google Apps Script request failed (${response.status})`);
  const result = await response.json();
  if (!result?.ok) throw new Error(result?.error || "Google Apps Script could not save the quote");
}
