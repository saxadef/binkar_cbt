/**
 * EXCELPARSER.TS - CBT LPKB BINA KARYA
 * Parser data Excel (.xlsx) untuk memproses impor data massal soal atau user.
 */

import { Question } from '../../types';

/**
 * Mengonversi baris sheet Excel (Array of Array) menjadi kumpulan objek Soal
 */
export function parseExcelQuestions(rows: any[][], packageId: string): Question[] {
  const questions: Question[] = [];
  
  // Mengasumsikan indeks kolom: 0=Jenis, 1=Teks, 2=OpsiA, 3=OpsiB, 4=OpsiC, 5=OpsiD, 6=Kunci, 7=Kategori, 8=Bobot
  for (let i = 1; i < rows.length; i++) { // Lewati baris header pertama
    const row = rows[i];
    if (!row || row.length < 2 || !row[1]) continue;

    const type = (row[0] || 'MCQ').toString().toUpperCase() as any;
    const text = `<p>${row[1].toString().trim()}</p>`;
    const options: string[] = [];
    if (row[2]) options.push(row[2].toString().trim());
    if (row[3]) options.push(row[3].toString().trim());
    if (row[4]) options.push(row[4].toString().trim());
    if (row[5]) options.push(row[5].toString().trim());

    const correctAnswers = row[6] ? [row[6].toString().trim()] : [];
    const category = row[7] ? row[7].toString().trim() : 'Umum';
    const score = row[8] ? Number(row[8]) : 10;

    questions.push({
      questionId: `Q_XL_${new Date().getTime()}_${i}`,
      type,
      text,
      options,
      correctAnswers,
      difficulty: 'mid',
      score,
      category,
      materi: 'Materi Impor Excel',
      packageId,
      order: i
    });
  }

  return questions;
}
