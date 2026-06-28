/**
 * EVENTLOGGER.TS - CBT LPKB BINA KARYA
 * Pencatat log kronologi tindakan atau pelanggaran selama pengerjaan ujian.
 */

import { logService } from '../../services/api';

/**
 * Menyimpan tindakan audit ke server database lokal atau spreadsheet
 */
export async function logSystemEvent(userId: string, username: string, role: string, action: string, details: string): Promise<void> {
  try {
    // Gunakan logService client-side murni yang mendukung Google Sheets & LocalStorage
    await logService.addLog({ userId, username, role, action, details });
  } catch (err) {
    console.error('Gagal menyimpan log aktivitas audit:', err);
  }
}
