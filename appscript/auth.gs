/**
 * AUTH.GS - CBT LPKB BINA KARYA
 * Logika autentikasi login Admin dan User berbasis data Google Sheets.
 */

function handleAdminLogin(username, password) {
  var admins = getSheetDataAsJson("admins");
  var matchedAdmins = [];
  
  // ==========================================
  // PERBAIKAN DAN OPTIMALISASI AUTENTIKASI ADMIN (GOOGLE SHEETS)
  // ==========================================
  // SOLUSI BARU:
  // 1. Kumpulkan semua admin yang memiliki username yang cocok.
  // 2. Lakukan iterasi untuk mencocokkan password yang sesuai dengan kredensial yang valid.
  // 3. Ditambahkan komentar bahasa Indonesia lengkap di sepanjang alur perubahan ini.
  // ==========================================

  for (var i = 0; i < admins.length; i++) {
    if (admins[i].username && admins[i].username.toString().toLowerCase() === username.toLowerCase()) {
      matchedAdmins.push(admins[i]);
    }
  }
  
  if (matchedAdmins.length === 0) {
    return { success: false, message: "Username tidak terdaftar." };
  }
  
  var foundAdmin = null;
  
  // Cari di antara kecocokan username, mana yang password-nya cocok secara presisi
  for (var j = 0; j < matchedAdmins.length; j++) {
    var expectedPassword = matchedAdmins[j].password !== undefined && matchedAdmins[j].password !== null ? matchedAdmins[j].password.toString() : "";
    if (password === expectedPassword) {
      foundAdmin = matchedAdmins[j];
      break;
    }
  }
  
  if (!foundAdmin) {
    return { success: false, message: "Kata sandi salah." };
  }
  
  // Buat Payload / Token tiruan untuk dikembalikan ke frontend
  var payload = {
    adminId: foundAdmin.adminId,
    username: foundAdmin.username,
    role: foundAdmin.role,
    name: foundAdmin.name
  };
  
  handleLogAction(foundAdmin.adminId, foundAdmin.name, foundAdmin.role, "LOGIN", "Login admin via Spreadsheet sukses.");
  
  return {
    success: true,
    token: Utilities.base64Encode(JSON.stringify(payload)),
    user: payload
  };
}

function handleUserLogin(userId, nickname, password) {
  var users = getSheetDataAsJson("users");
  var foundUser = null;
  
  for (var i = 0; i < users.length; i++) {
    var uId = users[i].userId ? users[i].userId.toString().toLowerCase().trim() : "";
    var uName = users[i].username ? users[i].username.toString().toLowerCase().trim() : "";
    var uNick = users[i].nickname ? users[i].nickname.toString().toLowerCase().trim() : "";
    var target = userId ? userId.toString().toLowerCase().trim() : "";
    
    if (uId && uId === target) { foundUser = users[i]; break; }
    if (uName && uName === target) { foundUser = users[i]; break; }
    if (uNick && uNick === target) { foundUser = users[i]; break; }
  }
  
  if (!foundUser) {
    return { success: false, message: "ID user tidak ditemukan." };
  }
  
  if (foundUser.status !== "active") {
    return { success: false, message: "Status akun Anda tidak aktif." };
  }
  
  // Opsional: periksa kecocokan nama panggilan (DINONAKTIFKAN KARENA FRONTEND TIDAK MENGIRIM NICKNAME)
  // if (foundUser.nickname && nickname && foundUser.nickname.toString().toLowerCase() !== nickname.toLowerCase()) {
  //   return { success: false, message: "Nama panggilan tidak sesuai." };
  // }
  
  // Periksa kecocokan password dengan password di Sheet
  var expectedPassword = foundUser.password ? foundUser.password.toString() : "";
  if (password !== expectedPassword) {
    return { success: false, message: "Password salah." };
  }
  
  var payload = {
    userId: foundUser.userId,
    name: foundUser.name,
    nickname: foundUser.nickname,
    role: "user"
  };
  
  handleLogAction(foundUser.userId, foundUser.name, "user", "LOGIN", "User berhasil login via Spreadsheet.");
  
  return {
    success: true,
    token: Utilities.base64Encode(JSON.stringify(payload)),
    user: payload
  };
}
