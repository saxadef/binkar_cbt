/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GlobalSettings } from '../types';

// Default logo menggunakan logo resmi "BK BINA KARYA" yang terletak di /assets/logo/BKLogo.png
export const DEFAULT_SVG_LOGO = '/assets/logo/BKLogo.png';

// Default konfigurasi awal aplikasi LPKB BINA KARYA
export const DEFAULT_SETTINGS: GlobalSettings = {
  websiteName: 'LPKB BINA KARYA',
  websiteLogo: DEFAULT_SVG_LOGO,
  tabTitle: 'LPKB BINA KARYA CBT',
  passwordModeOff: false, // Default: peserta login harus pakai password. Jika true, cukup nama panggilan
  nicknameModeOff: false, // Default: kolom nama panggilan aktif. Jika true, kolom nama panggilan dihilangkan
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbynfbdj7ygX6M8GIhnAHSRb6VnkwujOfVGQe3zpLajAz2haBgTqSmkZcY_HWQW1XO0Y-w/exec', // URL Web App Apps Script jika ingin menyambungkan database Spreadsheet asli
  notificationEnabled: true,
  studentIdentifierLabel: 'NIS', // Label identitas peserta untuk login (misal: "NISN", "NIS", "Username", "Nomor Peserta")
  useCustomLabel: true, // Menentukan apakah menggunakan label identitas kustom (true) atau default standar Username saja (false)
  // Daftar awal jenis identitas login (sebagai preset checklist yang bisa diedit/ditambah secara CRUD)
  loginFields: [
    { id: '1', label: 'NIS', placeholder: 'Contoh: NIS202611', isActive: true },
    { id: '2', label: 'NISN', placeholder: 'Contoh: 0082910392', isActive: false },
    { id: '3', label: 'Username', placeholder: 'Contoh: budi_sanjaya', isActive: false },
    { id: '4', label: 'Nomor Peserta Ujian', placeholder: 'Contoh: BK-2026-001', isActive: false }
  ],
  // Koleksi token ujian awal yang kosong (akan diisi secara dinamis menggunakan CRUD)
  examTokens: [],

  // --- DEFAULT KUSTOMISASI MENU LOGIN USER (PESERTA) ---
  studentLoginTitle: 'Gateway Peserta Ujian',
  brandText: 'LPKB BINA KARYA',
  brandTextSize: 'text-sm md:text-base',
  brandTextColor: 'text-slate-800',
  studentLoginInstruction: 'Sistem masuk di-set menggunakan {label} Peserta, nama panggilan, beserta Password pengaman.',
  adminGatewayButtonText: '⚙ Gateway Masuk Admin / Instruktur / Guru →',
  studentLoginFooterText: 'Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian.',
  studentLoginButtonText: 'Masuk Ruang Ujian',

  // --- DEFAULT KUSTOMISASI MENU LOGIN ADMIN ---
  adminLoginTitle: 'Gateway Admin / Instruktur',
  adminLoginButtonText: 'Masuk Dashboard Admin',
  userGatewayButtonText: '← Masuk sebagai Peserta Ujian',
  adminLoginInstruction: 'Aplikasi Computer Based Test (CBT) LPKB Bina Karya.'
};

/**
 * Mendapatkan pengaturan CMS dari LocalStorage atau default jika belum ada.
 * // Berfungsi untuk mengambil konfigurasi website agar tidak hardcoded
 */
export function getCmsSettings(): GlobalSettings {
  try {
    const saved = localStorage.getItem('cbt_cms_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Sinkronisasi tab title browser secara dinamis
      if (parsed.tabTitle) {
        document.title = parsed.tabTitle;
      }
      // Proteksi jika logo tersimpan di browser berupa logo SVG default yang lama
      if (parsed.websiteLogo && parsed.websiteLogo.startsWith('data:image/svg+xml')) {
        parsed.websiteLogo = DEFAULT_SVG_LOGO;
      }
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.error('Error loading CMS settings:', e);
  }
  
  // Set tab title default jika belum pernah diset
  document.title = DEFAULT_SETTINGS.tabTitle;
  return DEFAULT_SETTINGS;
}

/**
 * Menyimpan pengaturan CMS baru ke LocalStorage dan mengubah judul tab secara real-time.
 * // Berfungsi untuk merubah konfigurasi nama website, logo, dan judul tab secara fleksibel
 */
export function saveCmsSettings(settings: GlobalSettings): void {
  try {
    localStorage.setItem('cbt_cms_settings', JSON.stringify(settings));
    // Ubah title tab browser seketika tanpa reload
    document.title = settings.tabTitle;
    
    // Dispatch event agar komponen lain tahu pengaturan berubah
    window.dispatchEvent(new Event('cms_settings_updated'));
  } catch (e) {
    console.error('Error saving CMS settings:', e);
  }
}
