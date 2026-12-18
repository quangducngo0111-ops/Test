/**
 * Smartcom cross-device attempt-history + delivery receipt handlers.
 *
 * Add this file to the SAME bound Apps Script project that receives score POSTs.
 * IMPORTANT: Do not replace the existing doGet(), because the live project may
 * already serve studentStats / leaderboard. Instead, add these two lines at the
 * VERY TOP of its existing doGet(e):
 *
 *   const historyResponse = handleHistorySyncGet_(e);
 *   if (historyResponse) return historyResponse;
 *
 * Then deploy a NEW VERSION of the existing web app deployment (keep its /exec URL).
 *
 * Access model: matches the portal's current student profile by name + class.
 * This is not strong authentication. To reduce exposure, only score/history
 * metadata is returned; answer payloads and detailed response content are omitted.
 */
const SC_HISTORY_ALLOWED_CLASSES_ = Object.freeze([
  'XD25A02.1', 'XD25A02.2', 'XD26A03.1', 'SS26.1',
  'SS25A01.1', 'SS25IE2', 'OP.AD.07', 'OP.ESS.11', 'TEST'
]);

function scHistoryCanonicalClass_(value) {
  const normalized = String(value || '').trim().toUpperCase();
  return SC_HISTORY_ALLOWED_CLASSES_.find(x => x.toUpperCase() === normalized) || '';
}

function handleHistorySyncGet_(e) {
  const p = e && e.parameter ? e.parameter : {};
  const action = String(p.action || '').trim().toLowerCase();
  const mode = String(p.mode || '').trim().toLowerCase();
  if (action === 'status') return scHistoryStatusResponse_(p);
  if (mode === 'attempthistory') return scStudentHistoryResponse_(p);
  return null;
}

function scHistoryJsonp_(callback, payload) {
  const cb = String(callback || '').trim();
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(cb)) {
    return ContentService.createTextOutput(JSON.stringify(payload))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput(cb + '(' + JSON.stringify(payload) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function scHistoryStatusResponse_(p) {
  const attemptId = String(p.attemptId || '').trim();
  if (!attemptId) return scHistoryJsonp_(p.callback, {
    ok: false, attemptId: '', recorded: false, error: 'MISSING_ATTEMPT_ID'
  });
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) return scHistoryJsonp_(p.callback, {
    ok: false, attemptId: attemptId, recorded: false, error: 'SPREADSHEET_UNAVAILABLE'
  });
  let recorded = false;
  for (const className of SC_HISTORY_ALLOWED_CLASSES_) {
    const sheet = book.getSheetByName(className);
    if (!sheet || sheet.getLastRow() < 2) continue;
    const ids = sheet.getRange(2, 17, sheet.getLastRow() - 1, 1).getDisplayValues().flat();
    if (ids.includes(attemptId)) { recorded = true; break; }
  }
  return scHistoryJsonp_(p.callback, {ok: true, attemptId: attemptId, recorded: recorded});
}

function scHistoryIso_(value) {
  if (value instanceof Date && !isNaN(value.getTime())) return value.toISOString();
  const date = new Date(value);
  return !isNaN(date.getTime()) ? date.toISOString() : String(value || '');
}

function scHistoryInferSkill_(details, source) {
  if (details && details.skill) return String(details.skill);
  const path = String(source || '');
  const match = path.match(/\/(listening|reading|writing|speaking)(?:\/|$)/i);
  if (match) return match[1][0].toUpperCase() + match[1].slice(1).toLowerCase();
  if (/\/(?:Lis\d+)(?:\/|$)/i.test(path)) return 'Listening';
  if (/\/(?:Read?\d+)(?:\/|$)/i.test(path)) return 'Reading';
  if (/\/(?:Wri\d+|WritingTests?)(?:\/|$)/i.test(path)) return 'Writing';
  if (/\/(?:Spe\d+)(?:\/|$)/i.test(path)) return 'Speaking';
  return 'Unknown';
}

function scHistoryInferKind_(details, source) {
  if (details && (details.kind === 'Test' || details.kind === 'Practice')) return details.kind;
  const path = String(source || '');
  if (/\/Practice\//i.test(path)) return 'Practice';
  return /\/(?:Tests|Lis\d+|Read?\d+|Wri\d+|Spe\d+)(?:\/|$)/i.test(path)
    ? 'Test' : 'Practice';
}

function scStudentHistoryResponse_(p) {
  const className = scHistoryCanonicalClass_(p.className);
  const wantedName = String(p.name || '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!className || !wantedName) return scHistoryJsonp_(p.callback, {
    ok: false, schema: 'sc-attempt-history-v1', history: [],
    error: 'MISSING_OR_INVALID_STUDENT_PROFILE'
  });

  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) return scHistoryJsonp_(p.callback, {
    ok: false, schema: 'sc-attempt-history-v1', history: [],
    error: 'SPREADSHEET_UNAVAILABLE'
  });
  const sheet = book.getSheetByName(className);
  if (!sheet || sheet.getLastRow() < 2) return scHistoryJsonp_(p.callback, {
    ok: true, schema: 'sc-attempt-history-v1', history: [],
    updatedAt: new Date().toISOString()
  });

  const lastRow = sheet.getLastRow();
  const rows = sheet.getRange(2, 1, lastRow - 1, Math.max(19, sheet.getLastColumn())).getValues();
  const history = [];
  rows.forEach(row => {
    const rowName = String(row[1] || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (rowName !== wantedName) return;
    const attemptId = String(row[16] || '').trim();
    if (!attemptId) return;
    let details = {};
    try {
      details = JSON.parse(String(row[18] || '{}'));
      if (!details || typeof details !== 'object') details = {};
    } catch (error) { details = {}; }
    const source = String(details.source || details.path || '');
    history.push({
      attemptId: attemptId,
      timestamp: scHistoryIso_(row[0]),
      submittedAt: scHistoryIso_(row[17] || row[0]),
      skill: scHistoryInferSkill_(details, source),
      kind: scHistoryInferKind_(details, source),
      title: String(details.title || row[3] || row[4] || 'Bài luyện'),
      exerciseId: String(details.exerciseId || row[4] || source),
      testId: String(row[4] || ''),
      path: source,
      score: row[5] === '' ? null : Number(row[5]),
      total: row[6] === '' ? null : Number(row[6]),
      percent: row[7] === '' ? null : Number(row[7]),
      band: details.band === undefined || details.band === null || details.band === ''
        ? null : Number(details.band),
      durationSeconds: Number(row[8]) || 0
    });
  });
  history.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  return scHistoryJsonp_(p.callback, {
    ok: true, schema: 'sc-attempt-history-v1', history: history.slice(0, 500),
    updatedAt: new Date().toISOString()
  });
}
