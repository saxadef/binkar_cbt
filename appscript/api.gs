/**
 * API.GS - CBT LPKB BINA KARYA
 * Endpoint pusat API Web App Google Apps Script.
 * Memungkinkan integrasi frontend CBT langsung ke Google Sheets.
 * Deploy script ini sebagai Web App (Akses: "Anyone") untuk dihubungkan dengan frontend.
 */

function doGet(e) {
  var action = e.parameter.action;
  var responseObj = {
    success: false,
    message: "Aksi tidak dikenal atau tidak dispesifikasikan.",
  };

  try {
    switch (action) {
      case "setup":
        initializeDatabase();
        responseObj = {
          success: true,
          message: "Database berhasil diinisialisasi ulang.",
        };
        break;
      case "getUsers":
        responseObj = { success: true, data: getSheetDataAsJson("users") };
        break;
      case "getAdmins":
        responseObj = { success: true, data: getSheetDataAsJson("admins") };
        break;
      case "getPackages":
        responseObj = { success: true, data: getSheetDataAsJson("packages") };
        break;
      case "getQuestions":
        responseObj = { success: true, data: getSheetDataAsJson("questions") };
        break;
      case "getPackageQuestions":
        responseObj = {
          success: true,
          data: getSheetDataAsJson("packageQuestions"),
        };
        break;
      case "getExams":
        responseObj = { success: true, data: getSheetDataAsJson("exams") };
        break;
      case "getSessions":
        responseObj = { success: true, data: getSheetDataAsJson("sessions") };
        break;
      case "getLogs":
        responseObj = { success: true, data: getSheetDataAsJson("logs") };
        break;
      case "getAnnouncements":
        responseObj = {
          success: true,
          data: getSheetDataAsJson("announcements"),
        };
        break;
      default:
        responseObj = {
          success: false,
          message: "Aksi GET '" + action + "' tidak didukung.",
        };
    }
  } catch (err) {
    responseObj = {
      success: false,
      message: "Terjadi kesalahan server: " + err.toString(),
    };
  }

  return ContentService.createTextOutput(
    JSON.stringify(responseObj),
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var responseObj = { success: false, message: "Permintaan POST tidak valid." };

  try {
    var postData = JSON.parse(e.postData.contents);
    var action = postData.action;

    switch (action) {
      case "uploadMediaNew":
        responseObj = uploadImage(postData.fileName, postData.mimeType, postData.base64Data);
        break;
      case "deleteMediaNew":
        responseObj = { success: deleteImage(postData.mediaId) };
        break;
      case "getAllMediaNew":
        responseObj = { success: true, data: getAllMedia() };
        break;
      case "adminLogin":
        responseObj = handleAdminLogin(postData.username, postData.password);
        break;
      case "userLogin":
        responseObj = handleUserLogin(
          postData.userId,
          postData.nickname,
          postData.password,
        );
        break;
      case "createUser":
        responseObj = handleCreateUser(postData.user);
        break;
      case "createQuestion":
        responseObj = handleCreateQuestion(postData.question);
        break;
      case "createExam":
        responseObj = handleCreateExam(postData.exam);
        break;
      case "startExam":
        responseObj = handleStartExam(
          postData.examId,
          postData.userId,
          postData.username,
        );
        break;
      case "saveProgress":
        responseObj = handleSaveProgress(
          postData.sessionId,
          postData.answers,
          postData.remainingTime,
        );
        break;
      case "logViolation":
        responseObj = handleLogViolation(postData.sessionId, postData.reason);
        break;
      case "finishExam":
        responseObj = finishExam(postData.sessionId, postData.answers);
        break;
      case "saveScore":
        responseObj = handleSaveScore(postData.scoreData);
        break;
      case "logAction":
        responseObj = handleLogAction(
          postData.userId,
          postData.username,
          postData.role,
          postData.logAction,
          postData.details,
        );
        break;
      case "uploadMedia":
        responseObj = uploadMediaToDrive(
          postData.base64Data,
          postData.fileName,
          postData.folderName,
        );
        break;
      case "createRow":
        responseObj = handleCreateRow(postData.sheetName, postData.rowObj);
        break;
      case "updateRow":
        responseObj = handleUpdateRow(
          postData.sheetName,
          postData.idKey,
          postData.idValue,
          postData.rowObj,
        );
        break;
      case "bulkUpsert":
        responseObj = handleBulkUpsert(
          postData.sheetName,
          postData.idKey,
          postData.rows,
        );
        break;
      case "deleteRow":
        responseObj = handleDeleteRow(
          postData.sheetName,
          postData.idKey,
          postData.idValue,
        );
        break;
      case "deleteRowsBulk":
        responseObj = handleDeleteRowsBulk(
          postData.sheetName,
          postData.idKey,
          postData.idValues,
        );
        break;
      case "clearLogs":
        responseObj = handleClearLogs();
        break;
      default:
        responseObj = {
          success: false,
          message: "Aksi POST '" + action + "' tidak didukung.",
        };
    }
  } catch (err) {
    responseObj = {
      success: false,
      message: "Terjadi kesalahan server: " + err.toString(),
    };
  }

  return ContentService.createTextOutput(
    JSON.stringify(responseObj),
  ).setMimeType(ContentService.MimeType.JSON);
}

function handleCreateRow(sheetName, rowObj) {
  var success = appendRowFromJson(sheetName, rowObj);
  if (success) {
    return { success: true, message: "Data berhasil ditambahkan." };
  } else {
    return {
      success: false,
      message: "Gagal menambahkan data ke spreadsheet.",
    };
  }
}

function handleUpdateRow(sheetName, idKey, idValue, rowObj) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet)
    return {
      success: false,
      message: "Sheet '" + sheetName + "' tidak ditemukan.",
    };

  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  if (lastRow <= 1)
    return {
      success: false,
      message: "Sheet kosong atau tidak memiliki data.",
    };

  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var idColIdx = headers.indexOf(idKey) + 1;
  if (idColIdx === 0)
    return {
      success: false,
      message: "Kolom '" + idKey + "' tidak ditemukan.",
    };

  var ids = sheet.getRange(1, idColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  var targetId = idValue ? idValue.toString().trim().toLowerCase() : "";

  if (targetId === "undefined" || targetId === "null") targetId = "";

  for (var i = 0; i < ids.length; i++) {
    var currentVal = ids[i][0] ? ids[i][0].toString().trim().toLowerCase() : "";
    if (currentVal === targetId) {
      rowIdx = i + 1;
      break;
    }
  }

  if (rowIdx === -1) {
    return {
      success: false,
      message: "Data dengan " + idKey + " = " + idValue + " tidak ditemukan.",
    };
  }

  // Update cell values
  var mediaUrlColIdx = headers.indexOf("mediaUrl") + 1;
  var oldMediaUrl =
    mediaUrlColIdx > 0
      ? sheet.getRange(rowIdx, mediaUrlColIdx).getValue()
      : null;

  for (var j = 0; j < headers.length; j++) {
    var key = headers[j];
    if (rowObj[key] !== undefined) {
      var val = rowObj[key];
      if (typeof val === "object") {
        val = JSON.stringify(val);
      }
      sheet.getRange(rowIdx, j + 1).setValue(val);

      // Jika update mengganti mediaUrl, hapus file media yang lama di Drive
      if (key === "mediaUrl" && oldMediaUrl && oldMediaUrl !== val) {
        try {
          if (typeof deleteMediaFromDrive === "function") {
            deleteMediaFromDrive(oldMediaUrl.toString());
          }
        } catch (e) {}
      }
    }
  }

  // Sync packageQuestions
  if (sheetName === "questions" && (rowObj.packageIds !== undefined || rowObj.packageId !== undefined)) {
    try {
      var pqSheet = ss.getSheetByName("packageQuestions");
      if (pqSheet) {
        var pqLastRow = pqSheet.getLastRow();
        var pqLastCol = pqSheet.getLastColumn();
        if (pqLastRow > 1 || pqLastCol > 0) {
          var pqHeaders = pqSheet.getRange(1, 1, 1, Math.max(1, pqLastCol)).getValues()[0];
          var qIdIdx = pqHeaders.indexOf("questionId");
          if (qIdIdx >= 0) {
             var pIds = rowObj.packageIds || (rowObj.packageId ? [rowObj.packageId] : []);
             if (typeof pIds === "string") {
               try { pIds = JSON.parse(pIds); } catch(e) { pIds = [pIds]; }
             }
             var targetQId = idValue.toString().trim().toLowerCase();
             
             // Remove existing
             if (pqLastRow > 1) {
                var pqData = pqSheet.getRange(2, 1, pqLastRow - 1, pqLastCol).getValues();
                var rowsToDelete = [];
                for (var r = pqData.length - 1; r >= 0; r--) {
                   var qid = pqData[r][qIdIdx] ? pqData[r][qIdIdx].toString().trim().toLowerCase() : "";
                   if (qid === targetQId) {
                      pqSheet.deleteRow(r + 2); // 2-based index
                   }
                }
             }
             
             // Append new
             for (var p = 0; p < pIds.length; p++) {
                var newPqRow = [];
                for (var h = 0; h < pqHeaders.length; h++) {
                   if (pqHeaders[h] === "packageId") newPqRow.push(pIds[p]);
                   else if (pqHeaders[h] === "questionId") newPqRow.push(idValue);
                   else if (pqHeaders[h] === "order") newPqRow.push(rowObj.order || 0);
                   else newPqRow.push("");
                }
                pqSheet.appendRow(newPqRow);
             }
          }
        }
      }
    } catch(e) {}
  }

  return { success: true, message: "Data berhasil diperbarui." };
}

function handleDeleteRow(sheetName, idKey, idValue) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet)
    return {
      success: false,
      message: "Sheet '" + sheetName + "' tidak ditemukan.",
    };

  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  if (lastRow <= 1)
    return {
      success: false,
      message: "Sheet kosong atau tidak memiliki data.",
    };

  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var idColIdx = headers.indexOf(idKey) + 1;
  if (idColIdx === 0)
    return {
      success: false,
      message: "Kolom '" + idKey + "' tidak ditemukan.",
    };

  var ids = sheet.getRange(1, idColIdx, lastRow, 1).getValues();
  var rowIdx = -1;
  var targetId = idValue ? idValue.toString().trim().toLowerCase() : "";

  if (targetId === "undefined" || targetId === "null") targetId = "";

  for (var i = 0; i < ids.length; i++) {
    var currentVal = ids[i][0] ? ids[i][0].toString().trim().toLowerCase() : "";
    if (currentVal === targetId) {
      rowIdx = i + 1;
      break;
    }
  }

  if (rowIdx === -1) {
    return {
      success: false,
      message: "Data dengan " + idKey + " = " + idValue + " tidak ditemukan.",
    };
  }

  // Validasi sebelum menghapus
  var validation = validateBeforeDelete(sheetName, idValue);
  if (validation && validation.allowed === false) {
    return { success: false, message: validation.message };
  }

  // Cek apakah ada media yang harus dihapus
  try {
    var mediaUrlColIdx = headers.indexOf("mediaUrl") + 1;
    if (mediaUrlColIdx > 0) {
      var mediaUrl = sheet.getRange(rowIdx, mediaUrlColIdx).getValue();
      if (mediaUrl && typeof deleteMediaFromDrive === "function") {
        deleteMediaFromDrive(mediaUrl.toString());
      }
    }
  } catch (e) {}

  sheet.deleteRow(rowIdx);

  // CASCADING DELETE
  performCascadeDelete(sheetName, idValue);

  return { success: true, message: "Data berhasil dihapus." };
}

function validateBeforeDelete(sheetName, idValue) {
  var ss = getSpreadsheet();
  var targetId = idValue.toString().trim().toLowerCase();

  // Validasi dependensi
  if (sheetName === "users") {
    // Cek sessions
    var sessionData = getSheetDataAsJson("sessions");
    if (sessionData.some(function(s) { return String(s.userId).toLowerCase() === targetId; })) {
      return { allowed: false, message: "User memiliki sesi ujian aktif/tersimpan." };
    }
  }
  
  if (sheetName === "packages") {
    // Cek exams
    var examData = getSheetDataAsJson("exams");
    if (examData.some(function(e) { return String(e.packageId).toLowerCase() === targetId; })) {
      return { allowed: false, message: "Paket soal digunakan oleh ujian aktif." };
    }
  }
  
  return { allowed: true };
}

function performCascadeDelete(sheetName, idValue) {
  var ss = getSpreadsheet();
  var targetId = idValue.toString().trim().toLowerCase();

  // Cascade logic
  if (sheetName === "questions") {
    // Hapus dari packageQuestions
    var pqSheet = ss.getSheetByName("packageQuestions");
    if (pqSheet) {
      var pqData = pqSheet.getDataRange().getValues();
      var pqHeaders = pqData[0];
      var qIdx = pqHeaders.indexOf("questionId");
      if (qIdx >= 0) {
        for (var r = pqData.length - 1; r > 0; r--) {
          if (String(pqData[r][qIdx]).toLowerCase() === targetId) {
            pqSheet.deleteRow(r + 1);
          }
        }
      }
    }
  } else if (sheetName === "packages") {
    // Hapus dari packageQuestions
    var pqSheet = ss.getSheetByName("packageQuestions");
    if (pqSheet) {
      var pqData = pqSheet.getDataRange().getValues();
      var pqHeaders = pqData[0];
      var pIdx = pqHeaders.indexOf("packageId");
      if (pIdx >= 0) {
        for (var r = pqData.length - 1; r > 0; r--) {
          if (String(pqData[r][pIdx]).toLowerCase() === targetId) {
            pqSheet.deleteRow(r + 1);
          }
        }
      }
    }
  }
  // Tambahkan cascade lain sesuai kebutuhan (Exams -> Sessions, etc)
}

function handleDeleteRowsBulk(sheetName, idKey, idValues) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet)
    return {
      success: false,
      message: "Sheet '" + sheetName + "' tidak ditemukan.",
    };

  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  if (lastRow <= 1)
    return {
      success: false,
      message: "Sheet kosong atau tidak memiliki data.",
    };

  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var idColIdx = headers.indexOf(idKey) + 1;
  if (idColIdx === 0)
    return {
      success: false,
      message: "Kolom '" + idKey + "' tidak ditemukan.",
    };

  var ids = sheet.getRange(1, idColIdx, lastRow, 1).getValues();

  // Ubah target IDs menjadi string lowercase yang sudah di-trim
  var targetIds = idValues.map(function (val) {
    return val ? val.toString().trim().toLowerCase() : "";
  });

  var deletedCount = 0;
  // Loop terbalik (backwards) untuk menjaga konsistensi index baris saat penghapusan
  var mediaUrlColIdx = headers.indexOf("mediaUrl") + 1;
  for (var i = ids.length - 1; i >= 0; i--) {
    var currentVal = ids[i][0] ? ids[i][0].toString().trim().toLowerCase() : "";
    if (targetIds.indexOf(currentVal) !== -1) {
      if (mediaUrlColIdx > 0) {
        try {
          var mediaUrl = sheet.getRange(i + 1, mediaUrlColIdx).getValue();
          if (mediaUrl && typeof deleteMediaFromDrive === "function") {
            deleteMediaFromDrive(mediaUrl.toString());
          }
        } catch (e) {}
      }
      sheet.deleteRow(i + 1);
      deletedCount++;
    }
  }

  // CASCADING DELETE for packageQuestions (Bulk)
  try {
    if (
      (sheetName === "questions" || sheetName === "packages") &&
      deletedCount > 0
    ) {
      var pqSheet = ss.getSheetByName("packageQuestions");
      if (pqSheet && pqSheet.getLastRow() > 1) {
        var pqData = pqSheet.getDataRange().getValues();
        var pqHeaders = pqData[0];
        var colIdx =
          sheetName === "questions"
            ? pqHeaders.indexOf("questionId")
            : pqHeaders.indexOf("packageId");
        if (colIdx >= 0) {
          for (var r = pqData.length - 1; r > 0; r--) {
            var val = pqData[r][colIdx]
              ? pqData[r][colIdx].toString().trim().toLowerCase()
              : "";
            if (targetIds.indexOf(val) !== -1) {
              pqSheet.deleteRow(r + 1);
            }
          }
        }
      }
    }
  } catch (e) {}

  return {
    success: true,
    message: "Berhasil menghapus " + deletedCount + " data.",
  };
}

function handleClearLogs() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("logs");
  if (!sheet)
    return { success: false, message: "Sheet 'logs' tidak ditemukan." };

  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  return { success: true, message: "Semua log berhasil dihapus." };
}

function handleBulkUpsert(sheetName, idKey, rows) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet)
    return {
      success: false,
      message: "Sheet '" + sheetName + "' tidak ditemukan.",
    };

  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();

  var headers = [];
  if (lastRow === 0 || lastColumn === 0) {
    return { success: false, message: "Sheet belum disetup (header kosong)." };
  }

  headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var idColIdx = headers.indexOf(idKey) + 1;
  if (idColIdx === 0)
    return {
      success: false,
      message: "Kolom '" + idKey + "' tidak ditemukan.",
    };

  if (sheetName === "questions") {
    var needsUpdate = false;
    var requiredHeaders = ["stimulus", "mediaUrl", "mediaType", "maxAudioPlays"];
    for (var i = 0; i < requiredHeaders.length; i++) {
      if (headers.indexOf(requiredHeaders[i]) === -1) {
        headers.push(requiredHeaders[i]);
        lastColumn++;
        sheet.getRange(1, lastColumn).setValue(requiredHeaders[i]);
        needsUpdate = true;
      }
    }
    if (needsUpdate) lastColumn = sheet.getLastColumn();
  }

  // Baca semua data yang ada
  var existingData = [];
  if (lastRow > 1) {
    existingData = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();
  }

  var targetIndices = {};
  for (var i = 0; i < existingData.length; i++) {
    var key = existingData[i][idColIdx - 1];
    if (key) targetIndices[key.toString().trim().toLowerCase()] = i; // 0-based index di existingData
  }

  var addedCount = 0;
  var updatedCount = 0;
  var newDataToAppend = [];
  
  // Track affected questionIds untuk sync packageQuestions
  var affectedQuestions = [];

  for (var r = 0; r < rows.length; r++) {
    var rowObj = rows[r];
    var idValue = rowObj[idKey]
      ? rowObj[idKey].toString().trim().toLowerCase()
      : "";

    if (sheetName === "questions" && idValue) {
       var pIds = rowObj.packageIds || (rowObj.packageId ? [rowObj.packageId] : []);
       if (typeof pIds === "string") {
         try { pIds = JSON.parse(pIds); } catch(e) { pIds = [pIds]; }
       }
       affectedQuestions.push({
         questionId: rowObj[idKey],
         packageIds: pIds,
         order: rowObj.order || 0
       });
    }

    var newRowArr = [];
    for (var h = 0; h < headers.length; h++) {
      var k = headers[h];
      // Eksplisit mapping
      var propName = k;
      var kLow = k.toLowerCase();
      if (kLow === "mediaurl") propName = "mediaUrl";
      else if (kLow === "mediatype") propName = "mediaType";
      else if (kLow === "maxaudioplays") propName = "maxAudioPlays";
      else if (kLow === "stimulus") propName = "stimulus";
      else if (kLow === "packageid") propName = "packageId";
      else if (kLow === "packageids") propName = "packageIds";
      else if (kLow === "correctanswers") propName = "correctAnswers";
      else if (kLow === "questionid") propName = "questionId";

      var val =
        rowObj[propName] !== undefined
          ? rowObj[propName]
          : rowObj[k] !== undefined
            ? rowObj[k]
            : "";

      if (typeof val === "object") {
        val = JSON.stringify(val);
      }
      newRowArr.push(val);
    }

    if (idValue && targetIndices[idValue] !== undefined) {
      // Update in memory
      var existingIndex = targetIndices[idValue];
      existingData[existingIndex] = newRowArr;
      updatedCount++;
    } else {
      // Insert in memory
      newDataToAppend.push(newRowArr);
      addedCount++;
    }
  }

  // Tulis kembali sekaligus untuk optimasi kecepatan!
  if (updatedCount > 0 && existingData.length > 0) {
    sheet.getRange(2, 1, existingData.length, lastColumn).setValues(existingData);
  }
  if (newDataToAppend.length > 0) {
    sheet.getRange(lastRow + 1, 1, newDataToAppend.length, lastColumn).setValues(newDataToAppend);
  }

  // Sync packageQuestions (Bulk Upsert Join Table)
  if (sheetName === "questions" && affectedQuestions.length > 0) {
    try {
      var pqSheet = ss.getSheetByName("packageQuestions");
      if (pqSheet) {
        var pqLastRow = pqSheet.getLastRow();
        var pqLastCol = pqSheet.getLastColumn();
        if (pqLastRow > 1 || pqLastCol > 0) {
          var pqHeaders = pqSheet.getRange(1, 1, 1, Math.max(1, pqLastCol)).getValues()[0];
          var qIdIdx = pqHeaders.indexOf("questionId");
          
          if (qIdIdx >= 0) {
             var targetQIds = affectedQuestions.map(function(q) { return q.questionId.toString().trim().toLowerCase(); });
             var newData = [];
             
             if (pqLastRow > 1) {
               var pqData = pqSheet.getRange(2, 1, pqLastRow - 1, pqLastCol).getValues();
               for (var i = 0; i < pqData.length; i++) {
                  var qid = pqData[i][qIdIdx] ? pqData[i][qIdIdx].toString().trim().toLowerCase() : "";
                  if (targetQIds.indexOf(qid) === -1) {
                     newData.push(pqData[i]); // Keep if not affected
                  }
               }
             }
             
             // Add new associations
             for (var a = 0; a < affectedQuestions.length; a++) {
                var aq = affectedQuestions[a];
                for (var p = 0; p < aq.packageIds.length; p++) {
                   var newPqRow = [];
                   for (var h = 0; h < pqHeaders.length; h++) {
                      if (pqHeaders[h] === "packageId") newPqRow.push(aq.packageIds[p]);
                      else if (pqHeaders[h] === "questionId") newPqRow.push(aq.questionId);
                      else if (pqHeaders[h] === "order") newPqRow.push(aq.order || 0);
                      else newPqRow.push("");
                   }
                   newData.push(newPqRow);
                }
             }
             
             // Tulis ulang packageQuestions
             if (pqLastRow > 1) {
               pqSheet.getRange(2, 1, pqLastRow - 1, pqLastCol).clearContent();
             }
             if (newData.length > 0) {
               pqSheet.getRange(2, 1, newData.length, pqLastCol).setValues(newData);
             }
          }
        }
      }
    } catch(e) {
      // Ignored
    }
  }

  return {
    success: true,
    message:
      "Bulk upsert sukses. Added: " + addedCount + ", Updated: " + updatedCount,
  };
}
