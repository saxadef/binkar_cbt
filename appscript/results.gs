/**
 * RESULTS.GS - CBT LPKB BINA KARYA
 * Pengambilan hasil dan rekap nilai ujian.
 */

function getResultsSummary(userId) {
  var sessions = getSheetDataAsJson("sessions");
  var userSessions = [];
  
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].userId.toString() === userId.toString() && sessions[i].status === "submitted") {
      userSessions.push(sessions[i]);
    }
  }
  
  return userSessions;
}
