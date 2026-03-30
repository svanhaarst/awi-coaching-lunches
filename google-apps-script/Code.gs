/**
 * AWI Women Coaching Lunches - Google Apps Script backend
 *
 * SETUP (see SETUP.md in project root):
 * 1. Create a Google Sheet (or open an existing one).
 * 2. Extensions -> Apps Script -> paste ONLY this file (Code.gs) -> Save.
 * 3. Run setupSheet() once from the editor (authorize when prompted).
 * 4. Deploy -> New deployment -> Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into js/config.js as WEB_APP_URL.
 *
 * EDIT BELOW:
 * - SHEET_NAME, MAX_PER_SESSION, VALID_SESSION_IDS (match js/config.js)
 */

var SHEET_NAME = "Signups";
var MAX_PER_SESSION = 5;

/** Session IDs - keep in sync with AWI_CONFIG.SESSIONS in js/config.js */
var VALID_SESSION_IDS = ["2026-05-29", "2026-09-18", "2026-11-27"];

var COL_TIMESTAMP = 1;
var COL_NAME = 2;
var COL_EMAIL = 3;
var COL_SESSION = 4;

/**
 * Sheet may auto-format SessionId as a date; getValues() then returns a Date, not "2026-05-29".
 * Always normalize to yyyy-MM-dd so GET JSON keys match js/config.js sessionId values.
 */
function normalizeSessionCellValue(cell) {
  if (cell === null || cell === undefined) {
    return "";
  }
  if (Object.prototype.toString.call(cell) === "[object Date]" && !isNaN(cell.getTime())) {
    return Utilities.formatDate(cell, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return String(cell).trim();
}

/**
 * One-time: creates the Signups sheet with headers. Run from Apps Script editor.
 */
function setupSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  sheet.clear();
  sheet.getRange(1, 1, 1, 4).setValues([["Timestamp", "Name", "Email", "SessionId"]]);
  sheet.getRange(1, 1, 1, 4).setFontWeight("bold");
  sheet.setFrozenRows(1);
  // Prevent "2026-05-29" from being auto-converted to a date (breaks API keys vs config.js).
  sheet.getRange("D:D").setNumberFormat("@");
}

function doGet(e) {
  var action = e && e.parameter && e.parameter.action;
  if (action === "signups") {
    return jsonOutput(getSignupsPayload());
  }
  return jsonOutput({ error: "Use ?action=signups" });
}

function doPost(e) {
  var payload;
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOutput({ error: "Empty body" });
    }
    // Client sends JSON as text/plain (avoids CORS preflight on application/json).
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOutput({ error: "Invalid JSON" });
  }

  var name = String((payload && payload.name) || "").trim();
  // Web form does not collect email; Email column stays empty.
  var email = "";
  var sessionId = String((payload && payload.sessionId) || "").trim();

  if (!name || name.length < 2) {
    return jsonOutput({ error: "Please enter a valid name." });
  }
  if (VALID_SESSION_IDS.indexOf(sessionId) === -1) {
    return jsonOutput({ error: "Invalid session." });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonOutput({ error: "Sheet not found. Run setupSheet() in Apps Script." });
    }

    var data = sheet.getDataRange().getValues();
    var count = 0;
    for (var r = 1; r < data.length; r++) {
      if (normalizeSessionCellValue(data[r][COL_SESSION - 1]) === sessionId) {
        count++;
      }
    }
    if (count >= MAX_PER_SESSION) {
      return jsonOutput({ error: "This session is full. Please choose another date." });
    }

    sheet.appendRow([new Date(), name, email, sessionId]);
    return jsonOutput({ success: true, sessionId: sessionId });
  } finally {
    lock.releaseLock();
  }
}

function getSignupsPayload() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    return { error: "Sheet not found. Run setupSheet() in Apps Script." };
  }

  var data = sheet.getDataRange().getValues();
  var sessions = {};

  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    var rowName = String(row[COL_NAME - 1] || "").trim();
    var rowSession = normalizeSessionCellValue(row[COL_SESSION - 1]);
    if (!rowSession || !rowName) continue;
    if (!sessions[rowSession]) sessions[rowSession] = [];
    sessions[rowSession].push(rowName);
  }

  return { sessions: sessions };
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
