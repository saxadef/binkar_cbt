/**
 * SCORING.GS - CBT LPKB BINA KARYA
 * Mesin kalkulasi nilai jawaban ujian otomatis dan esai.
 */

function finishExam(sessionId, selectedAnswers) {
  var ss = getSpreadsheet();
  var sessionSheet = ss.getSheetByName("sessions");
  if (!sessionSheet) return { success: false, message: "Sheet sessions tidak ditemukan." };
  
  // 1. Cari baris sesi pengerjaan
  var lastRow = sessionSheet.getLastRow();
  var headers = sessionSheet.getRange(1, 1, 1, sessionSheet.getLastColumn()).getValues()[0];
  var sessionIdColIdx = headers.indexOf("sessionId") + 1;
  var statusColIdx = headers.indexOf("status") + 1;
  var scoreColIdx = headers.indexOf("score") + 1;
  var answersColIdx = headers.indexOf("answers") + 1;
  var examIdColIdx = headers.indexOf("examId") + 1;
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
    return { success: false, message: "Sesi ujian tidak ditemukan." };
  }
  
  var examId = sessionSheet.getRange(rowIdx, examIdColIdx).getValue();
  var userId = sessionSheet.getRange(rowIdx, userIdColIdx).getValue();
  var username = sessionSheet.getRange(rowIdx, usernameColIdx).getValue();
  
  // 2. Ambil seluruh data soal
  var questions = getSheetDataAsJson("questions");
  var exams = getSheetDataAsJson("exams");
  
  var currentExam = null;
  for (var e = 0; e < exams.length; e++) {
    if (exams[e].examId === examId) {
      currentExam = exams[e];
      break;
    }
  }
  
  if (!currentExam) {
    return { success: false, message: "Konfigurasi ujian tidak ditemukan." };
  }
  
  // Ambil daftar soal untuk paket ini
  var examQuestions = [];
  for (var q = 0; q < questions.length; q++) {
    var pIds = questions[q].packageIds || [];
    if (typeof pIds === 'string') {
      try { pIds = JSON.parse(pIds); } catch(e) { pIds = []; }
    }
    if (questions[q].packageId === currentExam.packageId || (pIds && pIds.indexOf(currentExam.packageId) !== -1)) {
      examQuestions.push(questions[q]);
    }
  }
  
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
      // Pilihan Ganda / Benar Salah
      if (userAnswer.toString().toLowerCase() === corrects[0].toString().toLowerCase()) {
        userEarnedScore += maxVal;
        if (type === "MCQ") mcqCorrect++;
      }
    } else if (type === "MA") {
      // Pilihan Ganda Kompleks (Multi Answer)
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
      // Isian Singkat (Short Answer)
      if (userAnswer.toString().trim().toLowerCase() === corrects[0].toString().trim().toLowerCase()) {
        userEarnedScore += maxVal;
      }
    } else if (type === "ESSAY") {
      // Esai dinilai manual oleh Guru / Instruktur. Set awal skor draf ke 0.
    }
  }
  
  // Hitung Nilai Akhir Skala 100
  // Hitung (Total Nilai yang Didapat / Total Bobot Nilai) * 100.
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
  
  // 4. Update data Sesi
  sessionSheet.getRange(rowIdx, statusColIdx).setValue("submitted");
  sessionSheet.getRange(rowIdx, scoreColIdx).setValue(finalScoreScale100);
  sessionSheet.getRange(rowIdx, answersColIdx).setValue(JSON.stringify(selectedAnswers));

  // 5. Catat hasil ke sheet khusus 'results'
  var resultsSheet = ss.getSheetByName("results");
  if (!resultsSheet) {
    resultsSheet = ss.insertSheet("results");
    resultsSheet.appendRow(["Timestamp", "UserId", "Username", "ExamCategory", "ExamPackage", "TotalScore"]);
  }
  
  var category = currentExam.category || (examQuestions.length > 0 ? examQuestions[0].category : "-");
  var packageTitle = currentExam.title || "-";
  resultsSheet.appendRow([new Date().toISOString(), userId, username, category, packageTitle, finalScoreScale100]);
  
  handleLogAction(userId, username, "user", "EXAM_SUBMIT", "User mengumpulkan lembar jawaban ujian ID: " + examId + ". Nilai Sementara: " + finalScoreScale100);
  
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
