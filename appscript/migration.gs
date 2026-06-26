// appscript/migration.gs
// JANGAN RUN OTOMATIS! Migrasi ini hanya boleh dijalankan manual melalui fungsi/endpoint khusus.

function migrateLegacyPackageRelations() {
  var ss = getSpreadsheet();
  var questionsSheet = ss.getSheetByName("questions");
  var pqSheet = ss.getSheetByName("packageQuestions");
  var questionsData = getSheetDataAsJson("questions");
  var existingRelations = getSheetDataAsJson("packageQuestions");
  
  var newRelations = [];
  
  questionsData.forEach(function(q) {
    var pIds = [];
    if (q.packageId) pIds.push(q.packageId);
    if (q.packageIds) {
      try {
        var parsed = JSON.parse(q.packageIds);
        if (Array.isArray(parsed)) pIds = pIds.concat(parsed);
        else if (typeof parsed === 'string') pIds.push(parsed);
      } catch(e) {}
    }
    
    // Hilangkan duplikat
    pIds = pIds.filter(function(item, pos) { return pIds.indexOf(item) == pos; });
    
    pIds.forEach(function(pid) {
      var exists = existingRelations.some(function(r) { return r.packageId == pid && r.questionId == q.questionId; });
      if (!exists) {
        newRelations.push([pid, q.questionId, 0]);
      }
    });
  });
  
  if (newRelations.length > 0) {
    pqSheet.getRange(pqSheet.getLastRow() + 1, 1, newRelations.length, 3).setValues(newRelations);
  }
  
  return { success: true, added: newRelations.length, message: "Migrasi berhasil ditambahkan ke packageQuestions" };
}

function migrationStatus() {
  // Cek apakah masih ada legacy data
  var questions = getSheetDataAsJson("questions");
  var hasLegacy = questions.some(function(q) { return q.packageId || q.packageIds; });
  return { legacyDetected: hasLegacy };
}
