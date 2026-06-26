/**
 * SESSIONS.GS - CBT LPKB BINA KARYA
 * Mengelola sesi aktif pengerjaan ujian peserta.
 */

function handleStartExam(examId, userId, username) {
  var sessionId = "SESS_" + new Date().getTime() + "_" + Math.floor(Math.random() * 100);
  
  // Ambil sisa waktu default dari exam config
  var exams = getSheetDataAsJson("exams");
  var examTimer = 60; // default 60 menit
  var exam = null;
  for (var i = 0; i < exams.length; i++) {
    if (exams[i].examId === examId) {
      examTimer = Number(exams[i].timer);
      exam = exams[i];
      break;
    }
  }
  
  var newSession = {
    sessionId: sessionId,
    examId: examId,
    userId: userId,
    username: username,
    startTime: new Date().toISOString(),
    remainingTime: examTimer * 60, // konversi ke detik
    status: "ongoing",
    score: 0,
    feedback: "",
    answers: "{}",
    violations: 0,
    warnings: "[]"
  };
  
  var success = appendRowFromJson("sessions", newSession);
  
  if (success) {
    handleLogAction(userId, username, "user", "EXAM_START", "User memulai sesi ujian ID: " + examId);
    return { success: true, session: newSession, exam: exam };
  } else {
    return { success: false, message: "Gagal membuat sesi ujian baru." };
  }
}

function handleSaveProgress(sessionId, answers, remainingTime) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("sessions");
  if (!sheet) return { success: false, message: "Sheet sessions tidak ditemukan." };
  
  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var answersColIdx = headers.indexOf("answers") + 1;
  var remainingTimeColIdx = headers.indexOf("remainingTime") + 1;
  
  var ids = sheet.getRange(1, sessionIdColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] === sessionId) {
      rowIdx = i + 1;
      break;
    }
  }
  
  if (rowIdx === -1) {
    return { success: false, message: "Sesi ujian tidak ditemukan." };
  }
  
  // Update draf jawaban & sisa waktu
  sheet.getRange(rowIdx, answersColIdx).setValue(JSON.stringify(answers));
  sheet.getRange(rowIdx, remainingTimeColIdx).setValue(remainingTime);
  
  return { success: true, message: "Kemajuan pengerjaan disimpan." };
}
