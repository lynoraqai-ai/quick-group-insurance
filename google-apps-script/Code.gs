const SPREADSHEET_ID = "19dZDAqLMi0wEnxcKLnevXJoQPVWbDJNOGMdubz9hHbo";
const TAB_NAME = "Quotes";
// Replace this with a long random value. Save the same value as a Supabase secret.
const SHARED_SECRET = "REPLACE_WITH_A_LONG_RANDOM_SECRET";
const HEADERS = [
  "ID", "Submitted At", "Full Name", "Mobile", "Email", "Emirate",
  "Insurance Category", "Vehicle Type", "Vehicle Make", "Vehicle Model",
  "Manufacturing Year", "Coverage", "Additional Information",
];

function doPost(e) {
  try {
    const request = JSON.parse(e.postData.contents || "{}");
    const suppliedSecret = request.secret || (e.parameter && e.parameter.token);
    if (!SHARED_SECRET || SHARED_SECRET.startsWith("REPLACE_") || suppliedSecret !== SHARED_SECRET) {
      return output({ ok: false, error: "Unauthorized" });
    }

    // Accept either direct app calls or Supabase INSERT webhook payloads.
    const quote = request.quote || request.record;
    if (!quote || !quote.id) return output({ ok: false, error: "Quote is missing" });

    const book = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = book.getSheetByName(TAB_NAME) || book.insertSheet(TAB_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

    // Avoid duplicate rows if Supabase retries after a temporary network failure.
    if (sheet.getLastRow() > 1) {
      const existing = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1)
        .createTextFinder(String(quote.id)).matchEntireCell(true).findNext();
      if (existing) return output({ ok: true, duplicate: true });
    }

    const values = [
      quote.id, quote.created_at, quote.full_name, quote.mobile, quote.email,
      quote.emirate, quote.insurance_category, quote.vehicle_type,
      quote.vehicle_make, quote.vehicle_model, quote.manufacturing_year,
      quote.coverage, quote.additional_info || "",
    ].map(safeCell);
    sheet.appendRow(values);
    return output({ ok: true });
  } catch (error) {
    console.error(error);
    return output({ ok: false, error: "Could not write to the spreadsheet" });
  }
}

function safeCell(value) {
  const text = value == null ? "" : String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function output(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
