/**
 * MONITORING.GS - CBT LPKB BINA KARYA
 * Pelacakan aktivitas ujian dan deteksi fraud real-time.
 */

function handleLogViolation(sessionId, reason) {
  var ss = getSpreadsheet();
  var sessionSheet = ss.getSheetByName("sessions");
  if (!sessionSheet) return { success: false, message: "Sheet sessions tidak ditemukan." };
  
  var lastRow = sessionSheet.getLastRow();
  var headers = sessionSheet.getRange(1, 1, 1, sessionSheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var violationsColIdx = headers.indexOf("violations") + 1;
  var warningsColIdx = headers.indexOf("warnings") + 1;
  var userIdColIdx = headers.indexOf("userId") + 1;
  var usernameColIdx = headers.indexOf("username") + 1;
  
  var ids = sessionSheet.getRange(1, sessionIdColIdx, lastRow, 1).getValues();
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
  
  var currentViolations = Number(sessionSheet.getRange(rowIdx, violationsColIdx).getValue()) || 0;
  var nextViolations = currentViolations + 1;
  
  var warningsStr = sessionSheet.getRange(rowIdx, warningsColIdx).getValue() || "[]";
  var warnings = [];
  try {
    warnings = JSON.parse(warningsStr);
  } catch(e) {}
  
  var warningObj = {
    timestamp: new Date().toISOString(),
    reason: reason
  };
  warnings.push(warningObj);
  
  sessionSheet.getRange(rowIdx, violationsColIdx).setValue(nextViolations);
  sessionSheet.getRange(rowIdx, warningsColIdx).setValue(JSON.stringify(warnings));
  
  var userId = sessionSheet.getRange(rowIdx, userIdColIdx).getValue();
  var username = sessionSheet.getRange(rowIdx, usernameColIdx).getValue();
  
  handleLogAction(userId, username, "user", "ANTI_CHEAT_WARNING", "Pelanggaran (" + nextViolations + "/3) terdeteksi: " + reason);
  
  return { success: true, violations: nextViolations };
}
