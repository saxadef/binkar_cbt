/**
 * ANTICHEAT.GS - CBT LPKB BINA KARYA
 * Modul pusat manajemen keamanan, analisis pelanggaran, dan sinkronisasi status
 * keamanan antara frontend, backend, dan database Google Sheets.
 */

/**
 * Menyimpan log pelanggaran individu ke sheet "AntiCheat".
 */
function saveViolation(violationObj) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("AntiCheat");
  if (!sheet) {
    return { success: false, message: "Sheet AntiCheat tidak ditemukan." };
  }

  var rowObj = {
    violationId: violationObj.violationId || ("VIOL_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000)),
    sessionId: violationObj.sessionId || "",
    examId: violationObj.examId || "",
    userId: violationObj.userId || "",
    username: violationObj.username || "",
    rule: violationObj.rule || "",
    module: violationObj.module || "",
    severity: violationObj.severity || "medium",
    action: violationObj.action || "warning",
    count: Number(violationObj.count) || 1,
    timestamp: violationObj.timestamp || new Date().toISOString(),
    device: violationObj.device || "",
    browser: violationObj.browser || "",
    platform: violationObj.platform || "",
    details: violationObj.details || "",
    status: violationObj.status || "warning"
  };

  var success = appendRowFromJson("AntiCheat", rowObj);
  if (success) {
    // Perbarui counter pelanggaran di tabel utama 'sessions'
    updateSessionViolationCount(rowObj.sessionId, rowObj.count, rowObj.details);
    return { success: true, violationId: rowObj.violationId };
  }
  return { success: false, message: "Gagal menyimpan log pelanggaran ke spreadsheet." };
}

/**
 * Mengambil histori pelanggaran berdasarkan sessionId atau userId.
 */
function getViolationHistory(sessionId, userId) {
  var allViolations = getSheetDataAsJson("AntiCheat");
  var filtered = [];
  
  for (var i = 0; i < allViolations.length; i++) {
    var item = allViolations[i];
    if (sessionId && item.sessionId === sessionId) {
      filtered.push(item);
    } else if (!sessionId && userId && item.userId === userId) {
      filtered.push(item);
    }
  }
  
  return { success: true, data: filtered };
}

/**
 * Reset pelanggaran (violation counter) untuk sesi tertentu.
 */
function resetViolation(sessionId) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("sessions");
  if (!sheet) return { success: false, message: "Sheet sessions tidak ditemukan." };

  var lastRow = sheet.getLastRow();
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var violationsColIdx = headers.indexOf("violations") + 1;
  var warningsColIdx = headers.indexOf("warnings") + 1;

  var ids = sheet.getRange(1, sessionIdColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === sessionId) {
      rowIdx = i + 1;
      break;
    }
  }

  if (rowIdx === -1) {
    return { success: false, message: "Sesi tidak ditemukan." };
  }

  sheet.getRange(rowIdx, violationsColIdx).setValue(0);
  sheet.getRange(rowIdx, warningsColIdx).setValue("[]");

  // Hapus histori pelanggaran terkait di sheet AntiCheat
  var antiCheatSheet = ss.getSheetByName("AntiCheat");
  if (antiCheatSheet) {
    var acLastRow = antiCheatSheet.getLastRow();
    if (acLastRow > 1) {
      var acData = antiCheatSheet.getRange(2, 1, acLastRow - 1, antiCheatSheet.getLastColumn()).getValues();
      var acHeaders = antiCheatSheet.getRange(1, 1, 1, antiCheatSheet.getLastColumn()).getValues()[0];
      var acSessColIdx = acHeaders.indexOf("sessionId");
      
      // Hapus baris terbalik agar index konsisten
      for (var r = acData.length - 1; r >= 0; r--) {
        if (acData[r][acSessColIdx] === sessionId) {
          antiCheatSheet.deleteRow(r + 2);
        }
      }
    }
  }

  return { success: true, message: "Pelanggaran berhasil di-reset menjadi nol." };
}

/**
 * Mengunci sesi pengerjaan ujian peserta.
 */
function lockSession(sessionId) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("sessions");
  if (!sheet) return { success: false, message: "Sheet sessions tidak ditemukan." };

  var lastRow = sheet.getLastRow();
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var statusColIdx = headers.indexOf("status") + 1;

  var ids = sheet.getRange(1, sessionIdColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === sessionId) {
      rowIdx = i + 1;
      break;
    }
  }

  if (rowIdx === -1) return { success: false, message: "Sesi tidak ditemukan." };

  sheet.getRange(rowIdx, statusColIdx).setValue("locked");
  return { success: true, message: "Sesi ujian peserta berhasil dikunci." };
}

/**
 * Membuka kembali kunci (unlock) sesi pengerjaan ujian peserta.
 */
function unlockSession(sessionId) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("sessions");
  if (!sheet) return { success: false, message: "Sheet sessions tidak ditemukan." };

  var lastRow = sheet.getLastRow();
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var statusColIdx = headers.indexOf("status") + 1;
  var violationsColIdx = headers.indexOf("violations") + 1;

  var ids = sheet.getRange(1, sessionIdColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === sessionId) {
      rowIdx = i + 1;
      break;
    }
  }

  if (rowIdx === -1) return { success: false, message: "Sesi tidak ditemukan." };

  sheet.getRange(rowIdx, statusColIdx).setValue("active");
  sheet.getRange(rowIdx, violationsColIdx).setValue(0); // auto reset violations on unlock
  return { success: true, message: "Sesi ujian berhasil dibuka kembali." };
}

/**
 * Mencatat performa runtime / event sistem monitoring anti-cheat.
 */
function recordRuntime(sessionId, eventType, eventData) {
  handleLogAction("system_runtime", "AntiCheatEngine", "system", "RUNTIME_EVENT", "Session: " + sessionId + " | Type: " + eventType + " | Data: " + JSON.stringify(eventData));
  return { success: true };
}

/**
 * Mengunggah berkas log pelanggaran dalam jumlah banyak (batch upload).
 */
function batchViolation(violationsList) {
  if (!Array.isArray(violationsList)) {
    return { success: false, message: "Format data batch harus berupa array." };
  }

  var countSuccess = 0;
  for (var i = 0; i < violationsList.length; i++) {
    var res = saveViolation(violationsList[i]);
    if (res.success) {
      countSuccess++;
    }
  }

  return { success: true, message: "Berhasil mengunggah " + countSuccess + " dari " + violationsList.length + " data log pelanggaran." };
}

/**
 * Melakukan audit kepatuhan terhadap aturan-aturan anti-cheat aktif.
 */
function auditViolation(sessionId) {
  var history = getViolationHistory(sessionId).data;
  var maxCount = 0;
  for (var i = 0; i < history.length; i++) {
    if (history[i].count > maxCount) {
      maxCount = history[i].count;
    }
  }

  var isCompliant = maxCount < 3;
  return {
    success: true,
    sessionId: sessionId,
    totalLogs: history.length,
    maxViolationScore: maxCount,
    isCompliant: isCompliant,
    auditTimestamp: new Date().toISOString()
  };
}

/**
 * Helper internal untuk memperbarui kolom 'violations' di sheet sessions.
 */
function updateSessionViolationCount(sessionId, currentCount, reason) {
  var ss = getSpreadsheet();
  var sessionSheet = ss.getSheetByName("sessions");
  if (!sessionSheet) return;

  var lastRow = sessionSheet.getLastRow();
  var headers = sessionSheet.getRange(1, 1, 1, sessionSheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var violationsColIdx = headers.indexOf("violations") + 1;
  var statusColIdx = headers.indexOf("status") + 1;

  var ids = sessionSheet.getRange(1, sessionIdColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === sessionId) {
      rowIdx = i + 1;
      break;
    }
  }

  if (rowIdx !== -1) {
    sessionSheet.getRange(rowIdx, violationsColIdx).setValue(currentCount);
    if (currentCount >= 3) {
      sessionSheet.getRange(rowIdx, statusColIdx).setValue("kicked");
    }
  }
}
