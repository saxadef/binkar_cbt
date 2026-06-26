/**
 * DRIVE.GS - CBT LPKB BINA KARYA
 * Penyimpanan dan pengelolaan berkas media (Audio/Gambar) di Google Drive.
 */

function uploadMediaToDrive(base64Data, fileName, folderName) {
  try {
    // 1. Cari atau buat base folder "cbt_storage"
    var baseFolderName = "cbt_storage";
    var baseFolders = DriveApp.getFoldersByName(baseFolderName);
    var baseFolder;
    if (baseFolders.hasNext()) {
      baseFolder = baseFolders.next();
    } else {
      baseFolder = DriveApp.createFolder(baseFolderName);
    }
    
    // 2. Cari atau buat sub-folder (CBT Audio / CBT Gambar) di dalam cbt_storage
    var targetFolderName = folderName || "Uncategorized";
    var subFolders = baseFolder.getFoldersByName(targetFolderName);
    var targetFolder;
    if (subFolders.hasNext()) {
      targetFolder = subFolders.next();
    } else {
      targetFolder = baseFolder.createFolder(targetFolderName);
    }
    
    var contentType = base64Data.substring(base64Data.indexOf(":") + 1, base64Data.indexOf(";"));
    var rawData = base64Data.substring(base64Data.indexOf(",") + 1);
    var decoded = Utilities.base64Decode(rawData);
    var blob = Utilities.newBlob(decoded, contentType, fileName);
    
    var file = targetFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    var fileId = file.getId();
    var viewUrl = "https://drive.google.com/uc?export=view&id=" + fileId;
    var downloadUrl = "https://drive.google.com/uc?export=download&id=" + fileId;
    
    Logger.log("UPLOAD MEDIA - FileName: " + fileName);
    Logger.log("UPLOAD MEDIA - MimeType: " + contentType);
    Logger.log("UPLOAD MEDIA - FileId: " + fileId);
    Logger.log("UPLOAD MEDIA - GeneratedUrl: " + viewUrl);
    
    return { success: true, url: viewUrl, downloadUrl: downloadUrl };
  } catch(e) {
    Logger.log("UPLOAD MEDIA - Error: " + e.toString());
    return { success: false, message: e.toString() };
  }
}

function deleteMediaFromDrive(urls) {
  if (!urls) return { success: true };
  var urlArray = urls.toString().split(',');
  var deleted = 0;
  for (var i = 0; i < urlArray.length; i++) {
    var url = urlArray[i].trim();
    if (!url) continue;
    var match = url.match(/[-\w]{25,}/);
    if (match) {
      var fileId = match[0];
      try {
        var file = DriveApp.getFileById(fileId);
        file.setTrashed(true);
        deleted++;
      } catch (e) {
        // Abaikan jika tidak ditemukan
      }
    }
  }
  return { success: true, deleted: deleted };
}
