/**
 * AUTOSCORING.TS - CBT LPKB BINA KARYA
 * Kalkulator penilai jawaban otomatis untuk soal Pilihan Ganda, Benar/Salah, dan Isian Singkat.
 */

import { Question } from '../../types';

/**
 * Menghitung nilai jawaban otomatis berdasarkan kunci jawaban soal
 */
export function scoreAutomaticQuestion(question: Question, userAnswer: string[]): number {
  if (!userAnswer || userAnswer.length === 0 || userAnswer[0] === '') return 0;
  
  const type = question.type;
  const correct = question.correctAnswers;
  const maxScore = question.score || 10;

  if (type === 'MCQ' || type === 'TF') {
    // Cocokkan single choice
    if (userAnswer[0].toLowerCase().trim() === correct[0].toLowerCase().trim()) {
      return maxScore;
    }
  } else if (type === 'MA') {
    // Cocokkan multi answer
    const sortedUser = [...userAnswer].sort();
    const sortedCorrect = [...correct].sort();
    if (JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect)) {
      return maxScore;
    }
  } else if (type === 'SA') {
    // Cocokkan isian singkat
    if (userAnswer[0].toLowerCase().trim() === correct[0].toLowerCase().trim()) {
      return maxScore;
    }
  }

  return 0;
}
