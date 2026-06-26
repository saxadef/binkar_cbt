// appscript/relational.gs
// Helper untuk mengelola relasi Package - Question

/**
 * Mendapatkan daftar soal berdasarkan packageId menggunakan sheet 'packageQuestions'
 * sebagai sumber kebenaran.
 */
function getQuestionsByPackage(packageId) {
  var ss = getSpreadsheet();
  var questionsSheet = ss.getSheetByName("questions");
  var pqSheet = ss.getSheetByName("packageQuestions");
  
  if (!questionsSheet || !pqSheet) return [];
  
  var questionsData = getSheetDataAsJson("questions");
  var pqData = getSheetDataAsJson("packageQuestions");
  
  // Filter relasi berdasarkan packageId
  var questionIds = pqData
    .filter(function(row) { return row.packageId == packageId; })
    .map(function(row) { return row.questionId; });
    
  // Ambil data soal lengkap berdasarkan ID
  return questionsData.filter(function(q) {
    return questionIds.indexOf(q.questionId) !== -1;
  });
}

/**
 * Audit integritas relasi paket-soal
 */
function auditPackageIntegrity() {
  var ss = getSpreadsheet();
  var questionsData = getSheetDataAsJson("questions");
  var pqData = getSheetDataAsJson("packageQuestions");
  var packagesData = getSheetDataAsJson("packages");
  
  var report = {
    missingPackages: [],
    orphanedRelations: [],
    packageWithoutQuestions: []
  };
  
  // Cek relasi yang merujuk paket tidak ada
  var packageIds = packagesData.map(function(p) { return p.packageId; });
  pqData.forEach(function(rel) {
    if (packageIds.indexOf(rel.packageId) === -1) {
      report.orphanedRelations.push(rel);
    }
  });
  
  // Cek paket tanpa soal
  packageIds.forEach(function(pid) {
    var hasQuestion = pqData.some(function(rel) { return rel.packageId == pid; });
    if (!hasQuestion) report.packageWithoutQuestions.push(pid);
  });
  
  return report;
}

/**
 * Deteksi penggunaan legacy packageId/packageIds
 */
function findLegacyPackageReferences() {
  var ss = getSpreadsheet();
  var questions = getSheetDataAsJson("questions");
  var report = [];
  
  questions.forEach(function(q) {
    if (q.packageId || q.packageIds) {
      report.push({
        questionId: q.questionId,
        legacyPackageId: q.packageId,
        legacyPackageIds: q.packageIds
      });
    }
  });
  
  return report;
}

/**
 * Migrasi relasi legacy ke sheet packageQuestions
 */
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
