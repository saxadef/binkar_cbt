/**
 * EXAMGENERATOR.TS - CBT LPKB BINA KARYA
 * Mesin pembuat kustom lembar pengerjaan ujian user dari basis data paket soal.
 */

import { Question, Exam, PackageQuestion } from '../../types';
import { shuffleArray } from '../../utils/helpers';

/**
 * Membuat daftar soal final berdasarkan konfigurasi pengacakan atau kriteria filter
 */
export function generateExamSheet(allQuestions: Question[], exam: Exam, packageQuestions: PackageQuestion[]): Question[] {
  // Ambil ID soal yang cocok dengan paket ini berdasarkan tabel relasi packageQuestions
  const questionIdsInPkg = packageQuestions
    .filter(pq => pq.packageId === exam.packageId)
    .map(pq => pq.questionId);
    
  // Filter soal
  let list = allQuestions.filter(q => questionIdsInPkg.includes(q.questionId));

  // Acak urutan soal jika opsi acak diaktifkan
  if (exam.randomQuestions) {
    list = shuffleArray(list);
  }

  return list;
}
