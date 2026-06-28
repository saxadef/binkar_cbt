/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * SETUP.GS - CBT LPKB BINA KARYA
 * Script ini digunakan untuk menginisialisasi seluruh sheet di Google Spreadsheet
 * sebagai database terpusat sistem CBT.
 * Jalankan fungsi setupDatabase() sekali saja saat pertama kali membuat Spreadsheet.
 */

function setupDatabase() {
  var ss = null;
  try {
    if (typeof getSpreadsheet === "function") {
      ss = getSpreadsheet();
    } else {
      ss = SpreadsheetApp.getActiveSpreadsheet();
    }
  } catch(e) {
    Logger.log("Gagal mengakses Spreadsheet: " + e.toString());
  }
  
  if (!ss) {
    var errorMsg = "KASUS STANDALONE / TIDAK TERIKAT:\n" +
                   "Script ini tidak terikat pada Google Spreadsheet aktif.\n" +
                   "Silakan isi variabel SPREADSHEET_ID di file 'config.gs' dengan ID Google Spreadsheet Anda,\n" +
                   "ATAU buat script ini dari dalam Spreadsheet Anda dengan mengklik menu: Extensions > Apps Script.";
    Logger.log(errorMsg);
    try {
      SpreadsheetApp.getUi().alert("Error: Spreadsheet tidak terdeteksi!\n\nPastikan Anda menjalankan script ini dari Spreadsheet (Extensions > Apps Script) atau mengisi SPREADSHEET_ID di config.gs.");
    } catch(uiError) {}
    return;
  }
  
  // Daftar sheet dan struktur kolom header-nya
  var sheetsConfig = {
    "users": ["userId", "name", "nickname", "username", "role", "status", "password"],
    "admins": ["adminId", "name", "username", "role", "password"],
    "packages": ["packageId", "name", "description", "category"],
    "questions": ["questionId", "type", "text", "stimulus", "options", "correctAnswers", "difficulty", "score", "category", "materi", "packageId", "packageIds", "mediaUrl", "mediaType", "maxAudioPlays"],
    "packageQuestions": ["packageId", "questionId", "order"],
    "exams": ["examId", "title", "packageId", "mode", "timer", "retake", "scoreVisibility", "historyVisibility", "leaderboardVisibility", "antiCheat", "navigationVisibility", "randomQuestions", "randomAnswers", "kkm"],
    "sessions": ["sessionId", "examId", "userId", "username", "startTime", "remainingTime", "status", "score", "feedback", "answers", "violations", "warnings"],
    "logs": ["logId", "userId", "username", "role", "action", "timestamp", "details"],
    "announcements": ["id", "title", "content", "date", "active"],
    "scores": ["Timestamp", "UserId", "Username", "ExamCategory", "ExamPackage", "TotalScore"],
    "AntiCheat": ["violationId", "sessionId", "examId", "userId", "username", "rule", "module", "severity", "action", "count", "timestamp", "device", "browser", "platform", "details", "status"]
  };

  for (var sheetName in sheetsConfig) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      Logger.log("Membuat sheet baru: " + sheetName);
    } else {
      Logger.log("Sheet sudah ada: " + sheetName + ". Melewati pembuatan.");
    }
    
    // Set Header Kolom
    var headers = sheetsConfig[sheetName];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
         .setFontWeight("bold")
         .setBackground("#E0F2FE")
         .setFontColor("#0369A1")
         .setHorizontalAlignment("center");
         
    // Auto-fit column width
    sheet.autoResizeColumns(1, headers.length);
  }
  
  var successMsg = "Inisialisasi Database Berhasil!\nSemua tabel (sheet) kustom sistem CBT LPKB Bina Karya telah siap.";
  Logger.log(successMsg);
  try {
    SpreadsheetApp.getUi().alert(successMsg);
  } catch(e) {
    Logger.log("Info: Notifikasi alert diabaikan karena dijalankan di luar UI Spreadsheet.");
  }
}

/**
 * Tambahkan menu kustom di Google Spreadsheet untuk mempermudah eksekusi inisialisasi
 */
function onOpen() {
  try {
    var ui = SpreadsheetApp.getUi();
    ui.createMenu("⚙️ LPKB CBT Admin")
      .addItem("Inisialisasi Database Sheet", "setupDatabase")
      .addToUi();
  } catch(e) {
    Logger.log("Menu kustom tidak dapat dibuat pada context non-UI: " + e.toString());
  }
}
