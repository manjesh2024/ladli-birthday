/**
 * Apps Script editor file: Code.gs
 * Bound to the BirthdayResponse spreadsheet.
 * Deploy as a web app: Execute as Me, Who has access: Anyone.
 * The sheet itself stays private.
 *
 * Columns: Time | Entry | Jawab 1 | Jawab 2 | Jawab 3 | Score | Wish
 */
var HEADERS = ['Time', 'Entry', 'Jawab 1', 'Jawab 2', 'Jawab 3', 'Score', 'Wish'];

function doGet() {
  try { decorate_(SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]); } catch (err) {}
  return json_({ ok: true, sheet: 'BirthdayResponse' });
}

function decorate_(sheet) {
  var width = [168, 210, 240, 260, 240, 72, 340];
  for (var i = 0; i < width.length; i++) sheet.setColumnWidth(i + 1, width[i]);
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 38);
  var header = sheet.getRange(1, 1, 1, HEADERS.length);
  header.setBackground('#7a3048').setFontColor('#fff6ea').setFontWeight('bold').setFontFamily('Georgia').setHorizontalAlignment('center').setVerticalAlignment('middle');
  var rows = Math.max(sheet.getLastRow(), 2);
  var body = sheet.getRange(2, 1, rows - 1, HEADERS.length);
  body.setFontFamily('Georgia').setVerticalAlignment('middle').setWrap(true);
  if (sheet.getBandings().length === 0) {
    var banding = sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 20), HEADERS.length).applyRowBanding();
    banding.setHeaderRowColor('#7a3048').setFirstRowColor('#fff8f1').setSecondRowColor('#f8e4ea');
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var data = JSON.parse(e.postData.contents);
    var kind = data.kind === 'wish' ? 'wish' : data.kind === 'quiz' ? 'quiz' : '';
    var id = clip_(data.id, 80);
    if (!kind || !id) return json_({ ok: false });
    var book = SpreadsheetApp.getActiveSpreadsheet();
    book.setSpreadsheetTimeZone('Asia/Kolkata');
    var sheet = book.getSheets()[0];
    ensureHeaders_(sheet);
    decorate_(sheet);
    var row = {
      answers: [clip_(data.a1, 160), clip_(data.a2, 160), clip_(data.a3, 160)],
      score: score_(data.score),
      wish: clip_(data.wish, 500)
    };
    writeRow_(sheet, id, row, kind);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function ensureHeaders_(sheet) {
  if (sheet.getLastRow() > 0) return;
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
}

function writeRow_(sheet, id, row, kind) {
  var found = findEntry_(sheet, id);
  var now = new Date();
  if (!found) {
    sheet.appendRow([now, id, row.answers[0], row.answers[1], row.answers[2], row.score, row.wish]);
    return;
  }
  var existing = sheet.getRange(found, 1, 1, 7).getValues()[0];
  var answers = row.answers.map(function (value, i) {
    return value ? value : existing[i + 2];
  });
  var score = row.score === '' ? existing[5] : row.score;
  var wish = kind === 'wish' && row.wish ? row.wish : existing[6];
  sheet.getRange(found, 1, 1, 7).setValues([[now, id, answers[0], answers[1], answers[2], score, wish]]);
}

function findEntry_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var ids = sheet.getRange(2, 2, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) return i + 2;
  }
  return 0;
}

function score_(value) {
  if (value === '' || value === null || value === undefined) return '';
  var n = Number(value);
  if (!isFinite(n) || n < 0 || n > 3) return '';
  return n;
}

function clip_(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
