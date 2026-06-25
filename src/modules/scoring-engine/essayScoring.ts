/**
 * ESSAYSCORING.TS - CBT LPKB BINA KARYA
 * Korektor draf esai berbasis deteksi kata kunci relevan sebelum penelaahan manual oleh Guru.
 */

import { Question } from '../../types';

/**
 * Menghitung draf nilai esai otomatis dengan mencocokkan kata kunci dan bobotnya
 */
export function scoreEssayByKeywords(question: Question, userAnswerText: string): number {
  if (!userAnswerText || userAnswerText.trim() === '') return 0;

  const keywords = question.correctAnswers; // Menyimpan format "kata:bobot"
  let scoreAwarded = 0;
  const lowercaseAnswer = userAnswerText.toLowerCase();

  keywords.forEach((keywordPair) => {
    const parts = keywordPair.split(':');
    const word = parts[0].toLowerCase().trim();
    const weight = Number(parts[1]) || 2;

    if (lowercaseAnswer.includes(word)) {
      scoreAwarded += weight;
    }
  });

  const maxPossible = question.score || 15;
  return Math.min(maxPossible, scoreAwarded);
}
