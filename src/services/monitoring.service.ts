/**
 * MONITORING.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan pemantauan sesi aktif secara realtime, deteksi indikator kecurangan, dan log audit sistem.
 */

import { logService, sessionService } from './api';

export const MonitoringService = {
  // Riwayat Log Aktivitas
  getLogs: logService.getLogs,
  clearLogs: logService.clearLogs,

  // Sesi Aktif
  getActiveSessions: sessionService.getSessions,
};
