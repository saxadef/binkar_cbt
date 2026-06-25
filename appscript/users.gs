/**
 * USERS.GS - CBT LPKB BINA KARYA
 * Pengelolaan data user (peserta ujian) di Google Sheet.
 */

function handleCreateUser(userObj) {
  var success = appendRowFromJson("users", {
    userId: userObj.userId || "U" + new Date().getTime(),
    name: userObj.name,
    nickname: userObj.nickname,
    role: "user",
    status: userObj.status || "active"
  });
  
  if (success) {
    return { success: true, message: "User berhasil didaftarkan." };
  } else {
    return { success: false, message: "Gagal menyimpan data user." };
  }
}
