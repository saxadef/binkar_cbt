/**
 * ADMINS.GS - CBT LPKB BINA KARYA
 * Pengelolaan administrator dan instruktur di Google Sheet.
 */

function handleCreateAdmin(adminObj) {
  var success = appendRowFromJson("admins", {
    adminId: adminObj.adminId || "A" + new Date().getTime(),
    name: adminObj.name,
    username: adminObj.username,
    role: adminObj.role || "admin"
  });
  
  if (success) {
    return { success: true, message: "Admin berhasil dibuat." };
  } else {
    return { success: false, message: "Gagal menyimpan data admin." };
  }
}
