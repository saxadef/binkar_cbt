/**
 * GRADING.TS - CBT LPKB BINA KARYA
 * Penentu status predikat kelulusan (LULUS / TIDAK LULUS) berbasis ambang batas KKM.
 */

/**
 * Menentukan status kelulusan peserta berdasarkan kriteria KKM
 */
export function determineGradingStatus(score: number, kkm: number): { passed: boolean; label: string; color: string } {
  const passed = score >= kkm;
  return {
    passed,
    label: passed ? 'LULUS' : 'TIDAK LULUS (REMEDIAL)',
    color: passed ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-rose-600 bg-rose-50 border-rose-100'
  };
}

/**
 * Menghitung predikat nilai (A, B, C, D)
 */
export function getGradeLetter(score: number): string {
  if (score >= 85) return 'A (Sangat Baik)';
  if (score >= 75) return 'B (Baik)';
  if (score >= 60) return 'C (Cukup)';
  return 'D (Kurang)';
}
