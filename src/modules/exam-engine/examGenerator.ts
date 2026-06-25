/**
 * EXAMGENERATOR.TS - CBT LPKB BINA KARYA
 * Mesin pembuat kustom lembar pengerjaan ujian user dari basis data paket soal.
 */

import { Question, Exam } from '../../types';
import { shuffleArray } from '../../utils/helpers';

/**
 * Membuat daftar soal final berdasarkan konfigurasi pengacakan atau kriteria filter
 */
export function generateExamSheet(allQuestions: Question[], exam: Exam): Question[] {
  // Ambil hanya soal yang cocok dengan paket ini
  let list = allQuestions.filter(q => q.packageId === exam.packageId);

  // Acak urutan soal jika opsi acak diaktifkan
  if (exam.randomQuestions) {
    list = shuffleArray(list);
  }

  return list;
}
