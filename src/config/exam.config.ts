/**
 * EXAM.CONFIG.TS - CBT LPKB BINA KARYA
 * Konfigurasi sistem ujian, ambang batas anti-kecurangan, dan bobot default penilaian.
 */

export const EXAM_CONFIG = {
  // Aturan Anti-Kecurangan (Anti-Cheat)
  antiCheat: {
    maxViolationsAllowed: 3,         // Pelanggaran maksimal sebelum diskualifikasi otomatis
    fullscreenRequired: true,        // Membuka paksa fullscreen saat ujian dimulai
    blockRightClick: true,           // Menonaktifkan klik kanan mouse
    blockCopyPaste: true,            // Menonaktifkan copy paste keyboard (Ctrl+C, Ctrl+V)
    tabSwitchLimit: 3,               // Batas toleransi pindah tab sebelum kick
  },
  
  // Scoring / Penilaian Default
  scoring: {
    defaultMcqScore: 10,             // Nilai default per soal pilihan ganda
    defaultEssayScore: 15,           // Nilai default per soal esai
    kkmDefault: 70,                  // Nilai KKM standar kelulusan
  }
};
