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
    // Pada model mock/real, log disimpan via API POST
    await fetch('/api/logs/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, username, role, action, details, timestamp: new Date().toISOString() })
    });
  } catch (err) {
    console.error('Gagal menyimpan log aktivitas audit:', err);
  }
}
