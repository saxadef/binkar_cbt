/**
 * QUESTIONDISTRIBUTOR.TS - CBT LPKB BINA KARYA
 * Pembagi proporsi sebaran butir soal berdasarkan bobot kesulitan.
 */

import { Question } from '../../types';

/**
 * Filter sebaran proporsional butir soal berdasar tingkat kesulitan
 */
export function distributeDifficulty(questions: Question[], easyPct: number, midPct: number, hardPct: number): Question[] {
  const easyList = questions.filter(q => q.difficulty === 'easy');
  const midList = questions.filter(q => q.difficulty === 'mid');
  const hardList = questions.filter(q => q.difficulty === 'hard');

  const totalTarget = questions.length;
  const countEasy = Math.round((easyPct / 100) * totalTarget);
  const countMid = Math.round((midPct / 100) * totalTarget);
  const countHard = Math.max(0, totalTarget - (countEasy + countMid));

  const result: Question[] = [
    ...easyList.slice(0, countEasy),
    ...midList.slice(0, countMid),
    ...hardList.slice(0, countHard)
  ];

  return result.length > 0 ? result : questions;
}
