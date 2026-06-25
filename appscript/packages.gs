/**
 * PACKAGES.GS - CBT LPKB BINA KARYA
 * Pengelolaan Paket Soal di Google Sheet.
 */

function handleCreatePackage(pkgObj) {
  var success = appendRowFromJson("packages", {
    packageId: pkgObj.packageId || "PKG" + new Date().getTime(),
    name: pkgObj.name,
    description: pkgObj.description || "",
    category: pkgObj.category || "Umum"
  });
  
  if (success) {
    return { success: true, message: "Paket soal berhasil dibuat." };
  } else {
    return { success: false, message: "Gagal menyimpan paket soal." };
  }
}
