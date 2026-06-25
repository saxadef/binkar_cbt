/**
 * IMPORTS.GS - CBT LPKB BINA KARYA
 * Pengimporan soal dari file Word/Excel ke database Google Sheet.
 */

function importQuestionsFromJSON(questionsList) {
  var count = 0;
  for (var i = 0; i < questionsList.length; i++) {
    var res = handleCreateQuestion(questionsList[i]);
    if (res.success) count++;
  }
  return { success: true, count: count, message: count + " soal berhasil diimpor." };
}
