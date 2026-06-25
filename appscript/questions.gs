/**
 * QUESTIONS.GS - CBT LPKB BINA KARYA
 * Pengelolaan Bank Soal di Google Sheet.
 */

function handleCreateQuestion(qObj) {
  var success = appendRowFromJson("questions", {
    questionId: qObj.questionId || "Q" + new Date().getTime(),
    type: qObj.type,
    text: qObj.text,
    options: JSON.stringify(qObj.options || []),
    correctAnswers: JSON.stringify(qObj.correctAnswers || []),
    difficulty: qObj.difficulty || "mid",
    score: qObj.score || 10,
    category: qObj.category || "Umum",
    materi: qObj.materi || "",
    packageId: qObj.packageId,
    packageIds: JSON.stringify(qObj.packageIds || [])
  });
  
  if (success) {
    return { success: true, message: "Soal berhasil disimpan ke Bank Soal." };
  } else {
    return { success: false, message: "Gagal menyimpan data soal." };
  }
}
