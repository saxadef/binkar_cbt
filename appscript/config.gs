/**
 * CONFIG.GS - CBT LPKB BINA KARYA
 * Pengaturan umum dan konstanta global Apps Script.
 */

// Menentukan ID Spreadsheet utama (jika diikat sebagai container-bound script, bisa dikosongkan)
var SPREADSHEET_ID = "1q9mFg5dNwJu1jP09s4yzEovoyHuP2SFRYWXK4lqz7Y4";

/**
 * Mendapatkan Spreadsheet yang aktif
 */
function getSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID !== "") {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Helper untuk membaca seluruh data dari suatu sheet dan dikonversi ke format JSON Array
 */
function getSheetDataAsJson(sheetName) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  if (lastRow <= 1) return []; // Hanya header atau kosong
  
  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var values = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();
  
  var result = [];
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var val = row[j];
      // Jika data adalah array dalam string (seperti opsi atau jawaban benar), parsing jika perlu
      if (typeof val === "string" && (val.indexOf("[") === 0 || val.indexOf("{") === 0)) {
        try {
          val = JSON.parse(val);
        } catch(e) {}
      }
      obj[headers[j]] = val;
    }
    result.push(obj);
  }
  return result;
}

/**
 * Helper untuk menyisipkan baris baru ke sheet berdasarkan JSON Object
 */
function appendRowFromJson(sheetName, obj) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return false;
  
  var lastColumn = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var newRow = [];
  
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    var val = obj[key] !== undefined ? obj[key] : "";
    if (typeof val === "object") {
      val = JSON.stringify(val);
    }
    newRow.push(val);
  }
  
  sheet.appendRow(newRow);
  return true;
}
