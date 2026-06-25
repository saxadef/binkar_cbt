/**
 * SESSIONMONITOR.TS - CBT LPKB BINA KARYA
 * Pemantau dan pemfilter data sesi ujian aktif untuk halaman pengawasan guru.
 */

import { ExamSession } from '../../types';

/**
 * Filter daftar sesi ujian yang bermasalah (pelanggaran > 0)
 */
export function filterSuspiciousSessions(sessions: ExamSession[]): ExamSession[] {
  return sessions.filter(s => s.violations > 0);
}

/**
 * Filter daftar sesi ujian yang statusnya masih aktif pengerjaan (ongoing)
 */
export function filterOngoingSessions(sessions: ExamSession[]): ExamSession[] {
  return sessions.filter(s => s.status === 'active');
}
