/**
 * SCORINGENGINE.TS - CBT LPKB BINA KARYA
 * Mesin kalkulasi nilai kumulatif lembar ujian berdasarkan bobot butir soal.
 */

import { Question } from '../../types';

/**
 * Menghitung akumulasi nilai mentah maksimal dari kumpulan soal
 */
export function calculateMaxPossibleScore(questions: Question[]): number {
  return questions.reduce((sum, q) => sum + (q.score || 10), 0);
}
