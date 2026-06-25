/**
 * ANNOUNCEMENTS.GS - CBT LPKB BINA KARYA
 * Mengelola pengumuman resmi di Beranda User.
 */

function getActiveAnnouncements() {
  var announcements = getSheetDataAsJson("announcements");
  var active = [];
  for (var i = 0; i < announcements.length; i++) {
    if (announcements[i].active === true || announcements[i].active === "TRUE") {
      active.push(announcements[i]);
    }
  }
  return active;
}
