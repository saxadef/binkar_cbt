// appscript/media.gs

function createMediaFolder() {
  var folderName = "CBT_Media";
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next().getId();
  } else {
    return DriveApp.createFolder(folderName).getId();
  }
}

function uploadImage(fileName, mimeType, base64Data) {
  return uploadMedia(fileName, mimeType, base64Data);
}

function uploadAudio(fileName, mimeType, base64Data) {
  return uploadMedia(fileName, mimeType, base64Data);
}

function uploadMedia(fileName, mimeType, base64Data) {
  var folderId = createMediaFolder();
  var folder = DriveApp.getFolderById(folderId);
  
  var cleanBase64 = base64Data;
  if (base64Data.indexOf(",") !== -1) {
    cleanBase64 = base64Data.substring(base64Data.indexOf(",") + 1);
  }
  
  var blob = Utilities.newBlob(Utilities.base64Decode(cleanBase64), mimeType, fileName);
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  var mediaId = Utilities.getUuid();
  var url = file.getUrl();
  
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Media");
  if (!sheet) {
    sheet = ss.insertSheet("Media");
    sheet.appendRow(["mediaId", "fileId", "fileName", "mimeType", "fileSize", "publicUrl", "createdAt", "createdBy"]);
  }
  
  sheet.appendRow([mediaId, file.getId(), fileName, mimeType, file.getSize(), url, new Date(), "system"]);
  
  return { success: true, mediaId: mediaId, publicUrl: url };
}

function deleteImage(mediaId) {
  return deleteMedia(mediaId);
}

function deleteAudio(mediaId) {
  return deleteMedia(mediaId);
}

function validateBeforeDeleteMedia(mediaId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var questions = getSheetDataAsJson("questions");
  var media = getMediaById(mediaId);
  if (!media) return { allowed: true }; // Media tidak ditemukan di sheet media, bisa dihapus

  // Cek apakah digunakan di soal
  var isUsed = questions.some(function(q) { 
    return q.mediaUrl === media.publicUrl; 
  });
  
  if (isUsed) {
    return { allowed: false, message: "Media masih digunakan dalam soal." };
  }
  return { allowed: true };
}

function deleteMedia(mediaId) {
  var validation = validateBeforeDeleteMedia(mediaId);
  if (!validation.allowed) {
    throw new Error(validation.message);
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Media");
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] == mediaId) {
      var fileId = data[i][1];
      try {
        DriveApp.getFileById(fileId).setTrashed(true);
      } catch (e) {}
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

function getAllMedia() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Media");
  if (!sheet) return [];
  var data = sheet.getDataRange().getValues();
  var result = [];
  for (var i = 1; i < data.length; i++) {
    result.push({
      mediaId: data[i][0],
      fileId: data[i][1],
      fileName: data[i][2],
      mimeType: data[i][3],
      fileSize: data[i][4],
      publicUrl: data[i][5],
      createdAt: data[i][6],
      createdBy: data[i][7]
    });
  }
  return result;
}

function getMediaById(mediaId) {
  var allMedia = getAllMedia();
  for (var i = 0; i < allMedia.length; i++) {
    if (allMedia[i].mediaId == mediaId) {
      return allMedia[i];
    }
  }
  return null;
}

function auditMediaIntegrity() {
  var allMedia = getAllMedia();
  var questions = getSheetDataAsJson("questions");
  var report = {
    brokenUrls: [],
    orphanMedia: []
  };
  
  // Cek orphan media (media di sheet tapi tidak dipakai di soal)
  allMedia.forEach(function(m) {
    var isUsed = questions.some(function(q) { return q.mediaUrl === m.publicUrl; });
    if (!isUsed) report.orphanMedia.push(m);
  });
  
  // Cek broken URLs (media url di soal tidak ada di sheet Media)
  questions.forEach(function(q) {
    if (q.mediaUrl) {
      var found = allMedia.some(function(m) { return m.publicUrl === q.mediaUrl; });
      if (!found) report.brokenUrls.push(q);
    }
  });
  
  return report;
}

function cleanupOrphanMedia() {
  var audit = auditMediaIntegrity();
  var count = 0;
  audit.orphanMedia.forEach(function(m) {
    deleteMedia(m.mediaId);
    count++;
  });
  return { success: true, removedCount: count };
}

function rebuildMediaSheet() {
    // Implementasi rebuild: Scan folder CBT_Media dan sinkronisasi ke sheet
    return { success: true, message: "Placeholder: Rebuild not implemented" };
}

function migrateLegacyMedia() {
    return { success: true, message: "Placeholder: Migrate not implemented" };
}
