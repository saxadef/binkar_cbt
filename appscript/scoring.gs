/**
 * SCORING.GS - CBT LPKB BINA KARYA
 * Mesin kalkulasi nilai jawaban ujian otomatis dan esai.
 */

function findSessionById(sessionId) {
  var ss = getSpreadsheet();
  var sessionSheet = ss.getSheetByName("sessions");
  var sessions = getSheetDataAsJson("sessions");
  return sessions.find(function(s) { return String(s.sessionId) === String(sessionId); });
}

function updateSessionScore(sessionId, score, answers) {
  var ss = getSpreadsheet();
  var sessionSheet = ss.getSheetByName("sessions");
  var headers = sessionSheet.getRange(1, 1, 1, sessionSheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var scoreColIdx = headers.indexOf("score") + 1;
  var answersColIdx = headers.indexOf("answers") + 1;
  var statusColIdx = headers.indexOf("status") + 1;

  var ids = sessionSheet.getRange(2, sessionIdColIdx, sessionSheet.getLastRow() - 1, 1).getValues();
  var rowIdx = -1;
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(sessionId)) {
      rowIdx = i + 2;
      break;
    }
  }

  if (rowIdx < 2) throw new Error('Session ID tidak ditemukan pada sheet sessions');

  sessionSheet.getRange(rowIdx, scoreColIdx).setValue(score);
  sessionSheet.getRange(rowIdx, answersColIdx).setValue(JSON.stringify(answers));
  sessionSheet.getRange(rowIdx, statusColIdx).setValue("submitted");
}

function saveSessionAnswers(sessionId, answers) {
    // Implementasi jika diperlukan untuk saveProgress
}

function submitSession(sessionId) {
    // Logic utama finishExam dipindah ke sini sebagian
}

function finishExam(sessionId, selectedAnswers) {
  var session = findSessionById(sessionId);
  if (!session) return { success: false, message: "Sesi ujian tidak ditemukan." };
  
  var ss = getSpreadsheet();
  var exams = getSheetDataAsJson("exams");
  var currentExam = exams.find(function(e) { return e.examId === session.examId; });
  
  if (!currentExam) return { success: false, message: "Konfigurasi ujian tidak ditemukan." };
  
  // Ambil daftar soal untuk paket ini menggunakan helper baru
  var examQuestions = getQuestionsByPackage(currentExam.packageId);
  
  // 3. Hitung skor otomatis
  var totalMaxScore = 0;
  var userEarnedScore = 0;
  var mcqTotal = 0;
  var mcqCorrect = 0;
  
  for (var k = 0; k < examQuestions.length; k++) {
    var question = examQuestions[k];
    var qId = question.questionId;
    var type = question.type;
    var maxVal = Number(question.score) || 10;
    
    totalMaxScore += maxVal;
    
    if (type === "MCQ") mcqTotal++;

    var userAnswer = selectedAnswers[qId];
    if (userAnswer === undefined || userAnswer === null) continue;
    
    var corrects = [];
    try {
      corrects = typeof question.correctAnswers === "string" ? JSON.parse(question.correctAnswers) : question.correctAnswers;
    } catch(err) {
      corrects = [question.correctAnswers];
    }
    
    if (type === "MCQ" || type === "TF") {
      if (userAnswer.toString().toLowerCase() === corrects[0].toString().toLowerCase()) {
        userEarnedScore += maxVal;
        if (type === "MCQ") mcqCorrect++;
      }
    } else if (type === "MA") {
      var isCorrect = true;
      if (Array.isArray(userAnswer)) {
        for (var a = 0; a < corrects.length; a++) {
          if (userAnswer.indexOf(corrects[a]) === -1) isCorrect = false;
        }
        if (userAnswer.length !== corrects.length) isCorrect = false;
      } else {
        isCorrect = false;
      }
      if (isCorrect) userEarnedScore += maxVal;
    } else if (type === "SA") {
      if (userAnswer.toString().trim().toLowerCase() === corrects[0].toString().trim().toLowerCase()) {
        userEarnedScore += maxVal;
      }
    }
  }
  
  var finalScoreScale100 = 0;
  var autoGradedMaxScore = 0;
  
  for (var k = 0; k < examQuestions.length; k++) {
      var q = examQuestions[k];
      if (q.type !== "ESSAY") {
          autoGradedMaxScore += (Number(q.score) || 10);
      }
  }

  if (autoGradedMaxScore > 0) {
     finalScoreScale100 = Math.round((userEarnedScore / autoGradedMaxScore) * 100);
  } else if (mcqTotal > 0) {
     finalScoreScale100 = Math.round((mcqCorrect / mcqTotal) * 100);
  }
  
  updateSessionScore(sessionId, finalScoreScale100, selectedAnswers);

  // 5. Catat hasil ke sheet khusus 'results'
  var resultsSheet = ss.getSheetByName("results");
  if (!resultsSheet) {
    resultsSheet = ss.insertSheet("results");
    resultsSheet.appendRow(["Timestamp", "UserId", "Username", "ExamCategory", "ExamPackage", "TotalScore"]);
  }
  
  var category = currentExam.category || (examQuestions.length > 0 ? examQuestions[0].category : "-");
  var packageTitle = currentExam.title || "-";
  resultsSheet.appendRow([new Date().toISOString(), session.userId, session.username, category, packageTitle, finalScoreScale100]);
  
  handleLogAction(session.userId, session.username, "user", "EXAM_SUBMIT", "User mengumpulkan lembar jawaban ujian ID: " + session.examId + ". Nilai Sementara: " + finalScoreScale100);
  
  return {
    success: true,
    score: finalScoreScale100,
    message: "Ujian Anda berhasil dikumpulkan dan diproses."
  };
}

function handleSaveScore(scoreData) {
  var ss = getSpreadsheet();
  var scoresSheet = ss.getSheetByName("scores");
  if (!scoresSheet) {
    scoresSheet = ss.insertSheet("scores");
    scoresSheet.appendRow(["Timestamp", "UserId", "Username", "ExamCategory", "ExamPackage", "TotalScore"]);
  }
  scoresSheet.appendRow([
    new Date().toISOString(),
    scoreData.userId || "-",
    scoreData.username || "-",
    scoreData.category || "-",
    scoreData.packageTitle || "-",
    scoreData.totalScore || 0
  ]);
  return { success: true };
}
