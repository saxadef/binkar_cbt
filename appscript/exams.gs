/**
 * EXAMS.GS - CBT LPKB BINA KARYA
 * Pengelolaan jadwal dan data konfigurasi Ujian di Google Sheet.
 */

function handleCreateExam(examObj) {
  var success = appendRowFromJson("exams", {
    examId: examObj.examId || "EXM" + new Date().getTime(),
    title: examObj.title,
    packageId: examObj.packageId,
    mode: examObj.mode || "ujian",
    timer: examObj.timer || 60,
    retake: examObj.retake !== undefined ? examObj.retake : true,
    scoreVisibility: examObj.scoreVisibility !== undefined ? examObj.scoreVisibility : true,
    historyVisibility: examObj.historyVisibility !== undefined ? examObj.historyVisibility : true,
    leaderboardVisibility: examObj.leaderboardVisibility !== undefined ? examObj.leaderboardVisibility : true,
    antiCheat: examObj.antiCheat !== undefined ? examObj.antiCheat : true,
    navigationVisibility: examObj.navigationVisibility !== undefined ? examObj.navigationVisibility : true,
    randomQuestions: examObj.randomQuestions !== undefined ? examObj.randomQuestions : false,
    randomAnswers: examObj.randomAnswers !== undefined ? examObj.randomAnswers : false,
    kkm: examObj.kkm || 70
  });
  
  if (success) {
    return { success: true, message: "Konfigurasi ujian berhasil disimpan." };
  } else {
    return { success: false, message: "Gagal menyimpan konfigurasi ujian." };
  }
}
