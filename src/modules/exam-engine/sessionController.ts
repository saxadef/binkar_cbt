/**
 * SESSIONCONTROLLER.TS - CBT LPKB BINA KARYA
 * Pengontrol keadaan sesi aktif pengerjaan ujian.
 */

import { ExamSession } from '../../types';

/**
 * Validasi keaktifan sesi pengerjaan ujian
 */
export function isSessionActive(session: ExamSession): boolean {
  if (!session) return false;
  return session.status === 'active' && session.remainingTime > 0;
}

/**
 * Hitung sisa waktu pengerjaan dari waktu mulai hingga saat ini
 */
export function calculateRemainingSeconds(startTimeIso: string, durationMinutes: number): number {
  const start = new Date(startTimeIso).getTime();
  const limit = start + durationMinutes * 60 * 1000;
  const now = new Date().getTime();
  
  return Math.max(0, Math.floor((limit - now) / 1000));
}
