/**
 * LOGS.GS - CBT LPKB BINA KARYA
 * Pencatatan riwayat audit keamanan dan aktivitas sistem.
 */

function handleLogAction(userId, username, role, action, details) {
  var logId = "LOG_" + new Date().getTime() + "_" + Math.floor(Math.random() * 100);
  
  var success = appendRowFromJson("logs", {
    logId: logId,
    userId: userId,
    username: username,
    role: role,
    action: action,
    timestamp: new Date().toISOString(),
    details: details
  });
  
  return { success: success, logId: logId };
}
