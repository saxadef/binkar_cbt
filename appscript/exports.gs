/**
 * EXPORTS.GS - CBT LPKB BINA KARYA
 * Ekspor data nilai user ke file PDF atau spreadsheet eksternal.
 */

function exportGradesToNewSheet(examId) {
  var sessions = getSheetDataAsJson("sessions");
  var filtered = [];
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].examId === examId) {
      filtered.push(sessions[i]);
    }
  }
  return { success: true, count: filtered.length, message: "Data siap diekspor." };
}
