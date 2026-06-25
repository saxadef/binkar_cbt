/**
 * COMMON.TYPES.TS - CBT LPKB BINA KARYA
 * Definisi tipe data umum seperti pengaturan global, pengumuman, dan sistem log.
 */

export interface LoginFieldOption {
  // ID unik untuk mengidentifikasi opsi kolom login
  id: string;
  // Nama label kolom yang ditampilkan ke pengguna (misal: "NIS", "NISN", "Username", "No Ujian")
  label: string;
  // Petunjuk pengisian input kolom (placeholder) yang memudahkan user memahami format isian
  placeholder: string;
  // Status penentu apakah opsi kolom ini terpilih/aktif dan tampil dalam checklist/menu login
  isActive: boolean;
}

export interface ExamToken {
  // ID unik untuk data token yang disimpan di sistem (menggunakan format timestamp atau uuid sederhana)
  id: string;
  // Kode rahasia token ujian yang harus dimasukkan user (misal: "MATDAS26", "BKCBT99")
  tokenCode: string;
  // Penjelasan/deskripsi kegunaan token ujian ini agar admin tidak lupa tujuan pembuatannya
  description: string;
  // Tanggal dan waktu pembuatan token ujian ini untuk mempermudah monitoring log admin
  createdAt: string;
  // Tanggal kedaluwarsa token untuk mengatur batas waktu pengerjaan user secara otomatis
  expiredAt: string;
  // Menunjukkan status keaktifan token di sistem, apakah dapat digunakan user atau dinonaktifkan
  isActive: boolean;
}

export interface GlobalSettings {
  websiteName: string;
  websiteLogo: string;
  tabTitle: string;
  passwordModeOff: boolean;
  nicknameModeOff?: boolean;
  appsScriptUrl: string;
  notificationEnabled: boolean;
  // Label identitas user untuk login (misal: "NISN", "NIS", "Username", "Nomor Peserta")
  studentIdentifierLabel?: string;
  // Menentukan apakah sistem menggunakan teks kustom (true) atau kembali ke default standar Username saja (false)
  useCustomLabel?: boolean;
  // Daftar opsi jenis kolom identitas login yang dikelola dengan sistem checklist & CRUD oleh Admin
  loginFields?: LoginFieldOption[];
  // Koleksi token login/ujian yang dikelola menggunakan sistem CRUD terintegrasi di control panel
  examTokens?: ExamToken[];

  // --- KUSTOMISASI MENU LOGIN USER (SISWA) ---
  // Judul form login user (default: 'Gateway Peserta Ujian / User')
  studentLoginTitle?: string;
  // Teks branding utama nama lembaga (default: 'LPKB BINA KARYA')
  brandText?: string;
  // Ukuran font teks branding (default: 'text-sm md:text-base')
  brandTextSize?: string;
  // Warna font teks branding (default: 'text-slate-800')
  brandTextColor?: string;
  // Kotak keterangan petunjuk login (default: 'Sistem masuk di-set menggunakan {label} User, nama panggilan, beserta Password pengaman.')
  studentLoginInstruction?: string;
  // Tombol tautan menuju login admin (default: '⚙ Gateway Masuk Admin / Instruktur / Guru →')
  adminGatewayButtonText?: string;
  // Petunjuk kestabilan perangkat di footer login user (default: 'Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian.')
  studentLoginFooterText?: string;
  // Teks tombol login utama user (default: 'Masuk Ruang User')
  studentLoginButtonText?: string;

  // --- KUSTOMISASI MENU LOGIN ADMIN ---
  // Judul form login admin (default: 'Gateway Admin / Instruktur')
  adminLoginTitle?: string;
  // Teks tombol login utama admin (default: 'Masuk Dashboard Admin')
  adminLoginButtonText?: string;
  // Tombol tautan menuju login user (default: '← Masuk sebagai Peserta / User Ujian')
  userGatewayButtonText?: string;
  // Keterangan di paling bawah login admin (default: 'Aplikasi Computer Based Test (CBT) LPKB Bina Karya.')
  adminLoginInstruction?: string;
}

export interface SystemLog {
  logId: string;
  userId: string;
  username: string;
  role: string;
  action: 'LOGIN' | 'EXAM_START' | 'EXAM_SUBMIT' | 'ANTI_CHEAT_WARNING' | 'FORCE_KICKED' | 'INITIALIZE' | 'UPDATE_SETTINGS' | 'CLEAR_LOGS';
  timestamp: string;
  details: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string; // HTML format string
  date: string;
  active: boolean;
}
