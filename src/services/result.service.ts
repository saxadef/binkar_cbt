/**
 * RESULT.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan khusus rekapitulasi, penilaian esai, nilai akhir, dan visualisasi statistik ujian.
 */

import { sessionService } from './api';

export const ResultService = {
  /**
   * Mengambil seluruh hasil rekapitulasi sesi ujian peserta
   */
  getSessionsResults: sessionService.getSessions,

  /**
   * Memberikan penilaian kustom atau koreksi esai dari Instruktur
   */
  gradeEssaySession: sessionService.gradeSession,
};
